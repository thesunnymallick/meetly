import React from "react";
import { MdCallEnd, MdMic, MdVideocam } from "react-icons/md";
import Person from "./Person";
import "./artwork.scss";

// A small drawing of a call: one coloured tile per person.
export const CallArt = ({ people = 4 }) => (
  <div className={`call-art call-art--${people}`} aria-hidden="true">
    <div className="call-art__grid">
      {Array.from({ length: people }, (_, i) => (
        <span key={i}>
          <Person />
        </span>
      ))}
    </div>
    <div className="call-art__bar">
      <i>
        <MdMic />
      </i>
      <i>
        <MdVideocam />
      </i>
      <i className="is-end">
        <MdCallEnd />
      </i>
    </div>
  </div>
);

// A small drawing of a meeting list.
export const ListArt = () => (
  <div className="list-art" aria-hidden="true">
    {[62, 44, 54].map((width) => (
      <span key={width}>
        <i />
        <b style={{ width: `${width}%` }} />
      </span>
    ))}
  </div>
);
