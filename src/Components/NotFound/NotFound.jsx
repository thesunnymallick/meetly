import React from "react";
import { Link } from "react-router-dom";

const NotFound = ({
  title = "This page doesn't exist",
  message = "The link may be old or mistyped.",
  to = "/dashboard",
  action = "Go to home",
}) => (
  <div className="notice notice--page">
    <h1>{title}</h1>
    <p>{message}</p>
    <Link className="btn btn--primary" to={to}>
      {action}
    </Link>
  </div>
);

export default NotFound;
