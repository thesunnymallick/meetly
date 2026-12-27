import React from "react";
import CreateMeetingForm from "./CreateMeetingForm";

const OneOnOneMeeting = () => (
  <CreateMeetingForm
    kind="one-on-one"
    title="New one-on-one"
    surface="cream"
    people={2}
  />
);

export default OneOnOneMeeting;
