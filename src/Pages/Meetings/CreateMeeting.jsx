import React from "react";
import { Link } from "react-router-dom";
import { CallArt } from "../../Components/Artwork/Artwork";
import "./createMeeting.scss";

const CreateMeeting = () => (
  <>
    <div className="page-head">
      <h1>What kind of meeting?</h1>
    </div>
    <div className="create-meeting">
      <Link
        className="card card--cream"
        to="/dashboard/create-meeting/one-on-one-meeting"
      >
        <h2>One-on-one</h2>
        <p>A private call with one person.</p>
        <CallArt people={2} />
      </Link>
      <Link
        className="card card--forest"
        to="/dashboard/create-meeting/video-conference"
      >
        <h2>Video conference</h2>
        <p>Invite a group, or let anyone with the link join.</p>
        <CallArt people={4} />
      </Link>
    </div>
  </>
);

export default CreateMeeting;
