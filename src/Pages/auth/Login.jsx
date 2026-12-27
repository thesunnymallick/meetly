import React, { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { addDoc, getDocs, query, where } from "firebase/firestore";
import { CallArt } from "../../Components/Artwork/Artwork";
import Footer from "../../Components/Footer/Footer";
import Loader from "../../Components/Loader/Loader";
import Logo from "../../Components/Logo/Logo";
import { firebaseAuth, usersRef } from "../../Utils/firebaseConfig";
import "./login.scss";

// Other people can only invite someone who has a record in "users".
const ensureUserRecord = async ({ uid, displayName, email, photoURL }) => {
  const existing = await getDocs(query(usersRef, where("userId", "==", uid)));
  if (!existing.empty) return;
  await addDoc(usersRef, {
    userId: uid,
    name: displayName,
    email,
    userImg: photoURL,
  });
};

const Login = () => {
  const { authReady, userInfo } = useSelector((state) => state.auth);
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!authReady) return <Loader fullPage />;
  if (userInfo.userId && !busy) {
    return <Navigate to={state?.from ?? "/dashboard"} replace />;
  }

  const login = async () => {
    setError("");
    setBusy(true);
    try {
      const { user } = await signInWithPopup(
        firebaseAuth,
        new GoogleAuthProvider()
      );
      await ensureUserRecord(user).catch((err) =>
        console.error("Could not save the user record", err)
      );
    } catch (err) {
      const dismissed = [
        "auth/popup-closed-by-user",
        "auth/cancelled-popup-request",
      ].includes(err.code);
      if (!dismissed) {
        console.error("Login failed", err);
        setError(
          err.code === "auth/popup-blocked"
            ? "Your browser blocked the Google window. Allow pop-ups and try again."
            : "Couldn't log you in. Try again."
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <main className="login">
        <div className="login__intro">
          <p className="login__brand">
            <Logo large />
          </p>
          <h1>One platform to connect</h1>
          <p className="login__lead">
            Create a video meeting, send the link, and talk in your browser.
          </p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={login}
            disabled={busy}
          >
            <FcGoogle aria-hidden="true" />
            {busy ? "Logging in…" : "Log in with Google"}
          </button>
          {error && (
            <p className="login__error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="login__art">
          <CallArt people={4} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Login;
