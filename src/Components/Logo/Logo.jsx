import React from "react";
import "./logo.scss";

// An "m" made of two people side by side.
// The browser tab version is public/meetly.svg; keep the shapes in step.
const Logo = ({ large = false }) => (
  <span className={`logo ${large ? "logo--large" : ""}`}>
    <svg viewBox="3 2 42 44" aria-hidden="true">
      <g className="logo__guest">
        <path d="M24 42V30a8.5 8.5 0 0 1 17 0v12" />
        <circle cx="32.5" cy="8" r="5.5" />
      </g>
      <g className="logo__host">
        <path d="M7 42V30a8.5 8.5 0 0 1 17 0v12" />
        <circle cx="15.5" cy="8" r="5.5" />
      </g>
    </svg>
    Meetly
  </span>
);

export default Logo;
