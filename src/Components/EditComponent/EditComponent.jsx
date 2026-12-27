import React, { useEffect, useRef } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { MdClose } from "react-icons/md";
import { toast } from "react-toastify";
import MeetingForm from "../MeetingForm/MeetingForm";
import { db } from "../../Utils/firebaseConfig";
import "./editMeetings.scss";

const EditComponent = ({ meeting, onClose }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  const save = async (changes) => {
    await updateDoc(doc(db, "meetings", meeting.docId), changes);
    toast.success(changes.status ? "Meeting updated" : "Meeting cancelled");
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="edit-drawer"
      aria-labelledby="edit-title"
      onClose={onClose}
      onMouseDown={(e) => e.target === dialogRef.current && onClose()}
    >
      <div className="edit-drawer__body">
        <div className="edit-drawer__head">
          <h2 id="edit-title">Edit meeting</h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close"
            onClick={onClose}
          >
            <MdClose />
          </button>
        </div>
        <MeetingForm
          kind={
            meeting.meetingType === "one-on-one" ? "one-on-one" : "conference"
          }
          meeting={meeting}
          submitLabel="Save changes"
          onSubmit={save}
          onCancel={onClose}
        />
      </div>
    </dialog>
  );
};

export default EditComponent;
