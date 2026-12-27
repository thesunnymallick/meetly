import { firebaseAuth } from "./firebaseConfig";

// Asks our server for permission to enter. Throws an Error with a message
// that can be shown to the user.
export const getCallPass = async (meetingId, guestName) => {
  const idToken = await firebaseAuth.currentUser?.getIdToken();
  let response;
  try {
    response = await fetch("/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(idToken && { Authorization: `Bearer ${idToken}` }),
      },
      body: JSON.stringify({ meetingId, guestName }),
    });
  } catch {
    throw new Error("Can't reach Meetly. Check your connection and try again.");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.token) {
    throw new Error(body.error || "Couldn't start the call. Try again.");
  }
  return body;
};
