import { useEffect, useState } from "react";
import { getDocs, query, where } from "firebase/firestore";
import { useSelector } from "react-redux";
import { usersRef } from "../Utils/firebaseConfig";

// Everyone except the signed-in user, shaped as react-select options.
const useFetchUsers = () => {
  const userId = useSelector((state) => state.auth.userInfo.userId);
  const [state, setState] = useState({
    users: [],
    isLoading: true,
    error: false,
  });

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;

    getDocs(query(usersRef, where("userId", "!=", userId)))
      .then((snapshot) => {
        if (!active) return;
        const users = snapshot.docs.map((doc) => {
          const { userId: id, name, email } = doc.data();
          return { value: id, label: name || email || "Unnamed user", email };
        });
        setState({ users, isLoading: false, error: false });
      })
      .catch((error) => {
        console.error("Could not load users", error);
        if (active) setState({ users: [], isLoading: false, error: true });
      });

    return () => {
      active = false;
    };
  }, [userId]);

  return state;
};

export default useFetchUsers;
