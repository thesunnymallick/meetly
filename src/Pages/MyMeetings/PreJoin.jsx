import React, { useEffect, useRef, useState } from "react";
import { createLocalVideoTrack } from "livekit-client";
import { MdMic, MdMicOff, MdVideocam, MdVideocamOff } from "react-icons/md";
import Person from "../../Components/Artwork/Person";
import "../../Components/MeetingForm/meetingForm.scss";

const PreJoin = ({ meetingName, isGuest, error, isJoining, onJoin }) => {
  const videoRef = useRef(null);
  const [camera, setCamera] = useState(true);
  const [mic, setMic] = useState(true);
  const [guestName, setGuestName] = useState("");
  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    if (!camera) return undefined;
    let track;
    let active = true;

    createLocalVideoTrack()
      .then((created) => {
        // The page may have been left while the browser asked for permission.
        if (!active) {
          created.stop();
          return;
        }
        track = created;
        track.attach(videoRef.current);
        setCameraError("");
      })
      .catch((err) => {
        console.error("Camera preview failed", err);
        if (!active) return;
        setCamera(false);
        setCameraError(
          err.name === "NotAllowedError"
            ? "Camera is blocked. Allow it in your browser to be seen."
            : "No camera available. You can still join."
        );
      });

    return () => {
      active = false;
      track?.detach();
      track?.stop();
    };
  }, [camera]);

  const submit = (e) => {
    e.preventDefault();
    onJoin({ camera, mic, guestName: guestName.trim() });
  };

  return (
    <main className="prejoin">
      <div className="prejoin__preview">
        {camera ? (
          <video ref={videoRef} autoPlay muted playsInline />
        ) : (
          <Person />
        )}
        <div className="prejoin__toggles">
          <button
            type="button"
            className={`call-btn ${mic ? "" : "is-off"}`}
            aria-pressed={mic}
            aria-label="Microphone"
            title={mic ? "Turn microphone off" : "Turn microphone on"}
            onClick={() => setMic((on) => !on)}
          >
            {mic ? <MdMic /> : <MdMicOff />}
          </button>
          <button
            type="button"
            className={`call-btn ${camera ? "" : "is-off"}`}
            aria-pressed={camera}
            aria-label="Camera"
            title={camera ? "Turn camera off" : "Turn camera on"}
            onClick={() => setCamera((on) => !on)}
          >
            {camera ? <MdVideocam /> : <MdVideocamOff />}
          </button>
        </div>
      </div>

      <form className="prejoin__form" onSubmit={submit}>
        <h1>{meetingName}</h1>
        {isGuest && (
          <div className="field">
            <label htmlFor="guest-name">Your name</label>
            <input
              id="guest-name"
              className="input"
              required
              maxLength={50}
              autoComplete="name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
          </div>
        )}
        {cameraError && <p>{cameraError}</p>}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn--primary" disabled={isJoining}>
          {isJoining ? "Joining…" : "Join meeting"}
        </button>
      </form>
    </main>
  );
};

export default PreJoin;
