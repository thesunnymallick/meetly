import React, { lazy, Suspense, useEffect, useState } from "react";
import { getDocs, query, where } from "firebase/firestore";
import { useSelector } from "react-redux";
import { Navigate, useParams } from "react-router-dom";
import Loader from "../../Components/Loader/Loader";
import NotFound from "../../Components/NotFound/NotFound";
import { meetingsRef } from "../../Utils/firebaseConfig";
import { formatMeetingDate, getMeetingStatus } from "../../Utils/meetings";

// The video code is large, so only load it once someone may join.
const CallRoom = lazy(() => import("./CallRoom"));

// Returns "join", "login", or a message explaining why they can't join.
const checkAccess = (meeting, userId) => {
  const isOpen = meeting.meetingType === "anyone-can-join";
  if (!isOpen && !userId) return "login";

  const isAllowed =
    isOpen ||
    meeting.createdBy === userId ||
    meeting.invitedUsers?.includes(userId);
  if (!isAllowed) {
    return {
      title: "You're not invited to this meeting",
      message: "Ask the organiser to add you, or log in with another account.",
    };
  }

  switch (getMeetingStatus(meeting)) {
    case "today":
      return "join";
    case "cancelled":
      return {
        title: "This meeting was cancelled",
        message: "Ask the organiser if there's a new date.",
      };
    case "ended":
      return {
        title: "This meeting has ended",
        message: `It was on ${formatMeetingDate(meeting.meetingDate)}.`,
      };
    case "upcoming":
      return {
        title: "This meeting hasn't started",
        message: `You can join on ${formatMeetingDate(meeting.meetingDate)}.`,
      };
    default:
      return {
        title: "This meeting has no date",
        message: "Ask the organiser to set one.",
      };
  }
};

const JoinMeetings = () => {
  const { id } = useParams();
  const { authReady, userInfo } = useSelector((state) => state.auth);
  const { userId } = userInfo;
  const [result, setResult] = useState({ access: "loading" });

  useEffect(() => {
    if (!authReady) return undefined;
    let active = true;
    setResult({ access: "loading" });

    getDocs(query(meetingsRef, where("meetingId", "==", id)))
      .then((snapshot) => {
        if (!active) return;
        if (snapshot.empty) {
          setResult({
            access: {
              title: "Meeting not found",
              message: "Check the link, or ask the organiser for a new one.",
            },
          });
          return;
        }
        const meeting = snapshot.docs[0].data();
        setResult({ access: checkAccess(meeting, userId), meeting });
      })
      .catch((error) => {
        console.error("Could not load the meeting", error);
        if (!active) return;
        setResult({
          access: {
            title: "Couldn't open this meeting",
            message: "Check your connection and refresh the page.",
          },
        });
      });

    return () => {
      active = false;
    };
  }, [id, authReady, userId]);

  const { access, meeting } = result;

  if (access === "loading") return <Loader fullPage label="Opening meeting" />;
  if (access === "login") {
    return <Navigate to="/login" replace state={{ from: `/join/${id}` }} />;
  }
  if (access === "join") {
    return (
      <Suspense fallback={<Loader fullPage label="Opening meeting" />}>
        <CallRoom meeting={meeting} isGuest={!userId} />
      </Suspense>
    );
  }
  return <NotFound title={access.title} message={access.message} />;
};

export default JoinMeetings;
