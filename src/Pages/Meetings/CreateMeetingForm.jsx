import React from "react";
import { addDoc } from "firebase/firestore";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { CallArt } from "../../Components/Artwork/Artwork";
import MeetingForm from "../../Components/MeetingForm/MeetingForm";
import { meetingsRef } from "../../Utils/firebaseConfig";
import { generateMeetingID } from "../../Utils/generateMeetingID";
import "./createMeeting.scss";

const CreateMeetingForm = ({ kind, title, surface, people }) => {
  const userId = useSelector((state) => state.auth.userInfo.userId);
  const navigate = useNavigate();

  const create = async (fields) => {
    await addDoc(meetingsRef, {
      ...fields,
      createdBy: userId,
      meetingId: generateMeetingID(),
    });
    toast.success("Meeting created");
    navigate("/dashboard/my-meetings");
  };

  return (
    <>
      <div className="page-head">
        <h1>{title}</h1>
      </div>
      <div className="create-form">
        <MeetingForm
          kind={kind}
          submitLabel="Create meeting"
          onSubmit={create}
          onCancel={() => navigate("/dashboard/create-meeting")}
        />
        <div className={`card card--${surface}`}>
          <CallArt people={people} />
        </div>
      </div>
    </>
  );
};

export default CreateMeetingForm;
