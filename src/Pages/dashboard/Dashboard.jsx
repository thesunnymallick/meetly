import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { CallArt, ListArt } from "../../Components/Artwork/Artwork";
import "./dashboard.scss";

const Dashboard = () => {
  const name = useSelector((state) => state.auth.userInfo.name);
  const firstName = name?.split(" ")[0];

  return (
    <>
      <div className="page-head">
        <h1>{firstName ? `Hi, ${firstName}` : "Welcome to Meetly"}</h1>
        <p>Start something new, or pick up a meeting you already have.</p>
      </div>
      <div className="dashboard">
        <Link
          className="card card--coral dashboard__create"
          to="/dashboard/create-meeting"
        >
          <div>
            <h2>Create meeting</h2>
            <p>Set up a call and invite people.</p>
          </div>
          <CallArt people={4} />
        </Link>
        <Link className="card card--mint" to="/dashboard/my-meetings">
          <h2>My meetings</h2>
          <p>Meetings you created or were invited to.</p>
          <ListArt />
        </Link>
        <Link className="card card--forest" to="/dashboard/meetings">
          <h2>All meetings</h2>
          <p>Your meetings, plus open ones anyone can join.</p>
        </Link>
      </div>
    </>
  );
};

export default Dashboard;
