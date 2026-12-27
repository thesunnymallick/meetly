import React from "react";
import CreateMeetingForm from "./CreateMeetingForm";

const VideoConference = () => (
  <CreateMeetingForm
    kind="conference"
    title="New video conference"
    surface="forest"
    people={4}
  />
);

export default VideoConference;
