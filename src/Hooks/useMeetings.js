import { useCallback, useEffect, useState } from "react";
import { onSnapshot, query, where } from "firebase/firestore";
import { useSelector } from "react-redux";
import { meetingsRef } from "../Utils/firebaseConfig";
import { sortMeetings } from "../Utils/meetings";

const created = (userId) => query(meetingsRef, where("createdBy", "==", userId));
const invited = (userId) =>
  query(meetingsRef, where("invitedUsers", "array-contains", userId));
const open = () =>
  query(meetingsRef, where("meetingType", "==", "anyone-can-join"));

// scope "mine": meetings the user created or is invited to.
// scope "all": those, plus everyone's open meetings.
// The list is live: new invitations and edits appear without a refresh.
const useMeetings = (scope) => {
  const userId = useSelector((state) => state.auth.userInfo.userId);
  const [meetings, setMeetings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return undefined;
    setIsLoading(true);
    setError(false);

    const queries =
      scope === "mine"
        ? [created(userId), invited(userId)]
        : [created(userId), invited(userId), open()];
    const results = queries.map(() => null);

    const unsubscribes = queries.map((q, index) =>
      onSnapshot(
        q,
        (snapshot) => {
          results[index] = snapshot.docs;
          if (results.includes(null)) return; // wait for every query
          // A meeting can match more than one query, so key by document ID.
          const byId = new Map(
            results.flat().map((doc) => [doc.id, { ...doc.data(), docId: doc.id }])
          );
          setMeetings(sortMeetings([...byId.values()]));
          setIsLoading(false);
        },
        (err) => {
          console.error("Could not load meetings", err);
          setError(true);
          setIsLoading(false);
        }
      )
    );

    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }, [userId, scope, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { meetings, isLoading, error, retry };
};

export default useMeetings;
