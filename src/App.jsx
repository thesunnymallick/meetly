import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Style/app.scss";
import AppLayout from "./Components/AppLayout/AppLayout";
import Loader from "./Components/Loader/Loader";
import useAuth from "./Hooks/useAuth";

const Login = lazy(() => import("./Pages/auth/Login"));
const Dashboard = lazy(() => import("./Pages/dashboard/Dashboard"));
const CreateMeeting = lazy(() => import("./Pages/Meetings/CreateMeeting"));
const OneOnOneMeeting = lazy(() => import("./Pages/Meetings/OneOnOneMeeting"));
const VideoConference = lazy(() => import("./Pages/Meetings/VideoConference"));
const Mymeetings = lazy(() => import("./Pages/MyMeetings/Mymeetings"));
const Meetings = lazy(() => import("./Pages/MyMeetings/Meetings"));
const JoinMeetings = lazy(() => import("./Pages/MyMeetings/JoinMeetings"));
const NotFound = lazy(() => import("./Components/NotFound/NotFound"));

function App() {
  useAuth();
  const theme = useSelector((state) => state.auth.theme);

  return (
    <BrowserRouter>
      <ToastContainer
        position="bottom-right"
        autoClose={4000}
        hideProgressBar
        theme={theme === "dark-theme" ? "dark" : "light"}
      />
      <Suspense fallback={<Loader fullPage />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/join/:id" element={<JoinMeetings />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="create-meeting" element={<CreateMeeting />} />
            <Route
              path="create-meeting/one-on-one-meeting"
              element={<OneOnOneMeeting />}
            />
            <Route
              path="create-meeting/video-conference"
              element={<VideoConference />}
            />
            <Route path="my-meetings" element={<Mymeetings />} />
            <Route path="meetings" element={<Meetings />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
