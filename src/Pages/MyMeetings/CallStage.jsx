import React from "react";
import {
  RoomAudioRenderer,
  StartAudio,
  TrackToggle,
  VideoTrack,
  isTrackReference,
  useConnectionState,
  useIsMuted,
  useIsSpeaking,
  useRoomContext,
  useTracks,
} from "@livekit/components-react";
import { ConnectionState, Track } from "livekit-client";
import {
  MdCallEnd,
  MdContentCopy,
  MdMic,
  MdMicOff,
  MdOutlineScreenShare,
  MdStopScreenShare,
  MdVideocam,
  MdVideocamOff,
} from "react-icons/md";
import { toast } from "react-toastify";
import Person from "../../Components/Artwork/Person";
import { copyMeetingLink } from "../../Utils/copyMeetingLink";

const COLOURS = ["peach", "mint", "yellow", "cream"];

// Same person, same colour, on everybody's screen.
const colourFor = (identity) => {
  let sum = 0;
  for (const char of identity) sum += char.charCodeAt(0);
  return COLOURS[sum % COLOURS.length];
};

const Tile = ({ trackRef }) => {
  const { participant, source } = trackRef;
  const isScreen = source === Track.Source.ScreenShare;
  const isSpeaking = useIsSpeaking(participant);
  const micMuted = useIsMuted({ participant, source: Track.Source.Microphone });
  const showVideo =
    isTrackReference(trackRef) && !trackRef.publication.isMuted;
  const name = participant.isLocal ? "You" : participant.name || "Guest";

  const classes = ["tile", `tile--${colourFor(participant.identity)}`];
  if (isScreen) classes.push("tile--screen");
  if (isSpeaking && !isScreen) classes.push("is-speaking");
  if (participant.isLocal && !isScreen) classes.push("is-mirrored");

  return (
    <div className={classes.join(" ")}>
      {showVideo ? <VideoTrack trackRef={trackRef} /> : <Person />}
      <span className="tile__name">
        {micMuted && !isScreen && <MdMicOff aria-label="Muted" />}
        {isScreen ? `${name === "You" ? "Your" : `${name}'s`} screen` : name}
      </span>
    </div>
  );
};

const DEVICE_NAMES = {
  [Track.Source.Microphone]: "microphone",
  [Track.Source.Camera]: "camera",
  [Track.Source.ScreenShare]: "screen",
};

const Toggle = ({ source, on, off, label, isHighlighted }) => {
  const [enabled, setEnabled] = React.useState(false);
  return (
    <TrackToggle
      source={source}
      showIcon={false}
      className={`call-btn ${enabled === isHighlighted ? "is-off" : ""}`}
      aria-label={label}
      title={label}
      onChange={setEnabled}
      onDeviceError={(error) => {
        // Closing the browser's screen picker is not an error.
        if (source === Track.Source.ScreenShare) return;
        console.error("Device failed", error);
        toast.error(
          `Couldn't use your ${DEVICE_NAMES[source]}. Check browser permissions.`
        );
      }}
    >
      {enabled ? on : off}
    </TrackToggle>
  );
};

const CallStage = ({ meetingName, meetingId }) => {
  const room = useRoomContext();
  const connection = useConnectionState();
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);
  const screens = tracks.filter((t) => t.source === Track.Source.ScreenShare);
  const people = tracks.filter((t) => t.source === Track.Source.Camera);
  const canShareScreen = Boolean(navigator.mediaDevices?.getDisplayMedia);

  return (
    <div className="call">
      <header className="call__head">
        <h1>{meetingName}</h1>
        <span role="status">
          {connection === ConnectionState.Connected &&
            `${people.length} ${people.length === 1 ? "person" : "people"}`}
          {connection === ConnectionState.Connecting && "Connecting…"}
          {(connection === ConnectionState.Reconnecting ||
            connection === ConnectionState.SignalReconnecting) &&
            "Reconnecting…"}
        </span>
      </header>

      <div className={`call__stage ${screens.length ? "has-screen" : ""}`}>
        {screens.length > 0 && (
          <div className="call__screens">
            {screens.map((t) => (
              <Tile key={t.publication.trackSid} trackRef={t} />
            ))}
          </div>
        )}
        <div
          className="call__people"
          style={{
            "--columns": Math.ceil(Math.sqrt(people.length || 1)),
            "--phone-columns": people.length <= 2 ? 1 : 2,
          }}
        >
          {people.map((t) => (
            <Tile key={t.participant.identity} trackRef={t} />
          ))}
        </div>
      </div>

      <div className="call__bar">
        <Toggle
          source={Track.Source.Microphone}
          label="Microphone"
          on={<MdMic />}
          off={<MdMicOff />}
          isHighlighted={false}
        />
        <Toggle
          source={Track.Source.Camera}
          label="Camera"
          on={<MdVideocam />}
          off={<MdVideocamOff />}
          isHighlighted={false}
        />
        {canShareScreen && (
          <Toggle
            source={Track.Source.ScreenShare}
            label="Share screen"
            on={<MdStopScreenShare />}
            off={<MdOutlineScreenShare />}
            isHighlighted
          />
        )}
        <button
          type="button"
          className="call-btn"
          aria-label="Copy meeting link"
          title="Copy meeting link"
          onClick={() => copyMeetingLink(meetingId)}
        >
          <MdContentCopy />
        </button>
        <button
          type="button"
          className="call-btn call-btn--leave"
          aria-label="Leave meeting"
          title="Leave meeting"
          onClick={() => room.disconnect()}
        >
          <MdCallEnd />
        </button>
      </div>

      <RoomAudioRenderer />
      <StartAudio className="btn btn--primary call__sound" label="Turn on sound" />
    </div>
  );
};

export default CallStage;
