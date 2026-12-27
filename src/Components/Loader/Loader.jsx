import React from "react";

const Loader = ({ fullPage = false, label = "Loading" }) => (
  <div className={`loader ${fullPage ? "loader--page" : ""}`} role="status">
    <span className="loader__tiles" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
    <span className="sr-only">{label}</span>
  </div>
);

export default Loader;
