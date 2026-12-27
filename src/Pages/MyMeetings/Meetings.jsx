import React from "react";
import MeetingsTable from "../../Components/MeetingsTable/MeetingsTable";
import useMeetings from "../../Hooks/useMeetings";

const Meetings = () => {
  const { meetings, isLoading, error, retry } = useMeetings("all");

  return (
    <>
      <div className="page-head">
        <h1>All meetings</h1>
        <p>Your meetings, plus open ones anyone can join.</p>
      </div>
      <MeetingsTable
        meetings={meetings}
        isLoading={isLoading}
        error={error}
        onRetry={retry}
        emptyMessage="Your meetings and open ones show up here."
      />
    </>
  );
};

export default Meetings;
