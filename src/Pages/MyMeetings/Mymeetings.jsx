import React, { useState } from "react";
import EditComponent from "../../Components/EditComponent/EditComponent";
import MeetingsTable from "../../Components/MeetingsTable/MeetingsTable";
import useMeetings from "../../Hooks/useMeetings";

const Mymeetings = () => {
  const { meetings, isLoading, error, retry } = useMeetings("mine");
  const [editing, setEditing] = useState(null);

  return (
    <>
      <div className="page-head">
        <h1>My meetings</h1>
        <p>Meetings you created or were invited to.</p>
      </div>
      <MeetingsTable
        meetings={meetings}
        isLoading={isLoading}
        error={error}
        onRetry={retry}
        onEdit={setEditing}
        emptyMessage="Meetings you create or get invited to show up here."
      />
      {editing && (
        <EditComponent
          meeting={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
};

export default Mymeetings;
