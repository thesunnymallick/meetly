// Decides who may enter a meeting and signs their LiveKit pass.
// The LiveKit secret stays here, on the server.
import { randomUUID } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";
import {
  AccessToken,
  RoomConfiguration,
  RoomServiceClient,
} from "livekit-server-sdk";
import { getRoomSize, parseMeetingDate } from "../src/Utils/meetings.js";

const PROJECT_ID = "meet-now-8e61e";
const HOUR = 60 * 60 * 1000;

const googleKeys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const verifyUser = async (idToken) => {
  if (!idToken) return null;
  try {
    const { payload } = await jwtVerify(idToken, googleKeys, {
      issuer: `https://securetoken.google.com/${PROJECT_ID}`,
      audience: PROJECT_ID,
      algorithms: ["RS256"],
    });
    return { id: payload.sub, name: payload.name || payload.email };
  } catch {
    throw new HttpError(401, "Your login has expired. Log in again.");
  }
};

const readValue = (value) => {
  if (!value) return undefined;
  if ("arrayValue" in value) {
    return (value.arrayValue.values ?? []).map(readValue);
  }
  if ("integerValue" in value) return Number(value.integerValue);
  return Object.values(value)[0];
};

// Reads as the visitor, so Firestore's own security rules still apply.
export const findMeeting = async (meetingId, idToken) => {
  const response = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(idToken && { Authorization: `Bearer ${idToken}` }),
      },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "meetings" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "meetingId" },
              op: "EQUAL",
              value: { stringValue: meetingId },
            },
          },
          limit: 1,
        },
      }),
      signal: AbortSignal.timeout(10_000),
    }
  );
  if (response.status === 401 || response.status === 403) {
    throw new HttpError(403, "You don't have access to this meeting.");
  }
  if (!response.ok) throw new Error(`Firestore replied ${response.status}`);

  const [first] = await response.json();
  if (!first?.document) return null;
  return Object.fromEntries(
    Object.entries(first.document.fields).map(([k, v]) => [k, readValue(v)])
  );
};

// Meetings have a date but no time zone. Accept the date while it is "today"
// anywhere on Earth (UTC-12 to UTC+14); the page does the exact local check.
export const isTodaySomewhere = (meetingDate, now = Date.now()) => {
  const date = parseMeetingDate(meetingDate);
  if (!date) return false;
  const start = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return now >= start - 14 * HOUR && now < start + 36 * HOUR;
};

export const checkMeeting = (meeting, user, now) => {
  if (!meeting) throw new HttpError(404, "Meeting not found.");
  const allowed =
    meeting.meetingType === "anyone-can-join" ||
    (user &&
      (meeting.createdBy === user.id ||
        meeting.invitedUsers?.includes(user.id)));
  if (!allowed) {
    throw new HttpError(403, "You're not invited to this meeting.");
  }
  if (!meeting.status) throw new HttpError(403, "This meeting was cancelled.");
  if (!isTodaySomewhere(meeting.meetingDate, now)) {
    throw new HttpError(403, "This meeting isn't on today.");
  }
};

// LiveKit enforces the limit too, but the browser can't tell why it was refused.
const isFull = async (env, meetingId, size, userId) => {
  try {
    const rooms = new RoomServiceClient(
      env.LIVEKIT_URL.replace(/^ws/, "http"),
      env.LIVEKIT_API_KEY,
      env.LIVEKIT_API_SECRET
    );
    const [room] = await rooms.listRooms([meetingId]);
    if (!room) return false;
    const people = await rooms.listParticipants(meetingId);
    return people.filter((p) => p.identity !== userId).length >= size;
  } catch (error) {
    console.error("Could not check the room size", error);
    return false;
  }
};

const readBody = async (req) => {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 2000) throw new HttpError(413, "Request too large.");
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new HttpError(400, "Bad request.");
  }
};

export const createTokenHandler = (env, deps = {}) => {
  const verify = deps.verifyUser ?? verifyUser;
  const find = deps.findMeeting ?? findMeeting;

  const createPass = async (req) => {
    if (req.method !== "POST") throw new HttpError(405, "Use POST.");
    const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = env;
    if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
      console.error("LIVEKIT_URL, LIVEKIT_API_KEY or LIVEKIT_API_SECRET is missing");
      throw new HttpError(503, "Video calls aren't set up yet.");
    }

    const { meetingId, guestName } = (await readBody(req)) ?? {};
    if (typeof meetingId !== "string" || !/^[\w-]{1,64}$/.test(meetingId)) {
      throw new HttpError(400, "That meeting link isn't valid.");
    }

    const idToken = /^Bearer (.+)$/.exec(req.headers.authorization ?? "")?.[1];
    const user = await verify(idToken);
    const meeting = await find(meetingId, idToken);
    checkMeeting(meeting, user);
    const size = getRoomSize(meeting);
    if (await isFull(env, meetingId, size, user?.id)) {
      throw new HttpError(409, "This meeting is full.");
    }

    const guest = String(guestName ?? "").trim().slice(0, 50) || "Guest";
    const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: user?.id ?? `guest-${randomUUID()}`,
      name: user ? user.name || "Member" : `${guest} (guest)`,
      ttl: "10m", // time allowed to connect, not the length of the call
    });
    token.addGrant({ roomJoin: true, room: meetingId });
    token.roomConfig = new RoomConfiguration({
      maxParticipants: size,
    });
    return { token: await token.toJwt(), serverUrl: LIVEKIT_URL };
  };

  return async (req, res) => {
    let status = 200;
    let body;
    try {
      body = await createPass(req);
    } catch (error) {
      status = error.status ?? 500;
      if (status === 500) console.error("Token request failed", error);
      body = {
        error: error.status ? error.message : "Something went wrong. Try again.",
      };
    }
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(body));
  };
};
