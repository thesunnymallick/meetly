import React from "react";
import "./footer.scss";

const Footer = () => (
  <footer className="footer">
    <div className="footer__inner">
      <span>© {new Date().getFullYear()} Meetly</span>
      <span>Video meetings in your browser</span>
    </div>
  </footer>
);

export default Footer;
