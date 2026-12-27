import React, { useState } from "react";
import { LiveKitRoom } from "@livekit/components-react";
import { DisconnectReason } from "livekit-client";
import { Link } from "react-router-dom";
import { getCallPass } from "../../Utils/callPass";
import CallStage from "./CallStage";
import PreJoin from "./PreJoin";
import "./call.scss";

const ROOM_OPTIONS = { adaptiveStream: true, dynacast: true };

const LEFT_MESSAGES = {
  [DisconnectReason.CLIENT_INITIATED]: "You left the meeting",
  [DisconnectReason.DUPLICATE_IDENTITY]: "You joined from another tab or device",
  [DisconnectReason.PARTICIPANT_REMOVED]: "You were removed from the meeting",
  [DisconnectReason.ROOM_DELETED]: "The meeting was closed",
};

const CallRoom = ({ meeting, isGuest }) => {
  const { meetingId, meetingName } = meeting;
  const [stage, setStage] = useState("prejoin"); // prejoin | call | left
  const [call, setCall] = useState(null);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState("");
  const [leftMessage, setLeftMessage] = useState("");

  const join = async ({ camera, mic, guestName }) => {
    setIsJoining(true);
    setError("");
    try {
      const pass = await getCallPass(meetingId, guestName);
      setCall({ ...pass, camera, mic });
      setStage("call");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsJoining(false);
    }
  };

  if (stage === "left") {
    return (
      <div className="notice notice--page">
        <h1>{leftMessage}</h1>
        <p>{meetingName}</p>
        <div className="call-left">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setStage("prejoin")}
          >
            Join again
          </button>
          <Link className="btn btn--secondary" to="/dashboard">
            Go to home
          </Link>
        </div>
      </div>
    );
  }

  if (stage === "call") {
    return (
      <LiveKitRoom
        serverUrl={call.serverUrl}
        token={call.token}
        options={ROOM_OPTIONS}
        audio={call.mic}
        video={call.camera}
        onDisconnected={(reason) => {
          // A failed connection is handled by onError.
          if (reason === DisconnectReason.JOIN_FAILURE) return;
          setLeftMessage(LEFT_MESSAGES[reason] ?? "You lost the connection");
          setStage((now) => (now === "call" ? "left" : now));
        }}
        onError={(err) => {
          console.error("Call failed", err);
          // Camera and microphone problems shouldn't end the call.
          if (err.name !== "ConnectionError") return;
          setError("Couldn't connect to the call. Try again.");
          setStage("prejoin");
        }}
      >
        <CallStage meetingName={meetingName} meetingId={meetingId} />
      </LiveKitRoom>
    );
  }

  return (
    <PreJoin
      meetingName={meetingName}
      isGuest={isGuest}
      error={error}
      isJoining={isJoining}
      onJoin={join}
    />
  );
};

export default CallRoom;
