import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { onAuthStateChanged } from "firebase/auth";
import { firebaseAuth } from "../Utils/firebaseConfig";

// Keeps Redux in step with Firebase. Call it once, at the top of the app.
const useAuth = () => {
  const dispatch = useDispatch();

  useEffect(
    () =>
      onAuthStateChanged(firebaseAuth, (currentUser) => {
        if (!currentUser) {
          dispatch({ type: "LOGOUT_USER" });
          return;
        }
        dispatch({
          type: "LOGIN_USER",
          payload: {
            userId: currentUser.uid,
            name: currentUser.displayName,
            email: currentUser.email,
            userImg: currentUser.photoURL,
          },
        });
      }),
    [dispatch]
  );
};

export default useAuth;
