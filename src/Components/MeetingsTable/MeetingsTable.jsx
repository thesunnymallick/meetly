import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { MdContentCopy, MdOutlineEdit } from "react-icons/md";
import useUserNames from "../../Hooks/useUserNames";
import Loader from "../Loader/Loader";
import Pagination from "../Pagination/Pagination";
import {
  STATUS_LABELS,
  TYPE_LABELS,
  formatMeetingDate,
  getMeetingStatus,
} from "../../Utils/meetings";
import { copyMeetingLink } from "../../Utils/copyMeetingLink";
import "./meetingsTable.scss";

const PER_PAGE = 8;

// Who the meeting is with, from the signed-in user's point of view.
const describePeople = (meeting, userId, names) => {
  const { createdBy, invitedUsers = [], meetingType } = meeting;
  const nameOf = (id) => names[id] ?? "…";

  if (createdBy !== userId) {
    return invitedUsers.includes(userId)
      ? `${nameOf(createdBy)} invited you`
      : `Hosted by ${nameOf(createdBy)}`;
  }
  if (meetingType === "anyone-can-join") return "You, and anyone with the link";
  if (invitedUsers.length === 0) return "Nobody invited";
  const shown = invitedUsers.slice(0, 2).map(nameOf).join(", ");
  const more = invitedUsers.length - 2;
  return `You invited ${shown}${more > 0 ? ` and ${more} more` : ""}`;
};

const MeetingsTable = ({
  meetings,
  isLoading,
  error,
  onRetry,
  onEdit,
  emptyMessage,
}) => {
  const userId = useSelector((state) => state.auth.userInfo.userId);
  const [page, setPage] = useState(1);
  const lastPage = Math.max(1, Math.ceil(meetings.length / PER_PAGE));
  const current = Math.min(page, lastPage); // the live list can get shorter
  const visible = meetings.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const names = useUserNames(
    visible.flatMap((m) => [m.createdBy, ...(m.invitedUsers ?? []).slice(0, 2)])
  );

  if (isLoading) return <Loader label="Loading meetings" />;

  if (error) {
    return (
      <div className="notice" role="alert">
        <h2>Couldn't load your meetings</h2>
        <p>Check your connection and try again.</p>
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (meetings.length === 0) {
    return (
      <div className="notice">
        <h2>No meetings yet</h2>
        <p>{emptyMessage}</p>
        <Link className="btn btn--primary" to="/dashboard/create-meeting">
          Create meeting
        </Link>
      </div>
    );
  }

  return (
    <>
      <table className="meetings">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">People</th>
            <th scope="col">Type</th>
            <th scope="col">Date</th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map((meeting) => {
            const { docId, meetingId, meetingName, meetingType, meetingDate } =
              meeting;
            const status = getMeetingStatus(meeting);
            const isOver = status === "ended" || status === "cancelled";
            return (
              <tr key={docId} className={isOver ? "is-over" : undefined}>
                <td className="meetings__name">{meetingName}</td>
                <td className="meetings__people">
                  {describePeople(meeting, userId, names)}
                </td>
                <td className="meetings__type">{TYPE_LABELS[meetingType] ?? meetingType}</td>
                <td className="meetings__date">{formatMeetingDate(meetingDate)}</td>
                <td className="meetings__status">
                  <span className={`status status--${status}`}>
                    {STATUS_LABELS[status]}
                  </span>
                </td>
                <td className="meetings__buttons">
                  {!isOver && (
                    <div className="meetings__actions">
                      {status === "today" && (
                        <Link
                          className="btn btn--primary btn--small"
                          to={`/join/${meetingId}`}
                          aria-label={`Join ${meetingName}`}
                        >
                          Join
                        </Link>
                      )}
                      {onEdit && meeting.createdBy === userId && (
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit"
                          aria-label={`Edit ${meetingName}`}
                          onClick={() => onEdit(meeting)}
                        >
                          <MdOutlineEdit />
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-btn"
                        title="Copy link"
                        aria-label={`Copy link to ${meetingName}`}
                        onClick={() => copyMeetingLink(meetingId)}
                      >
                        <MdContentCopy />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Pagination
        page={current}
        perPage={PER_PAGE}
        total={meetings.length}
        onChange={setPage}
      />
    </>
  );
};

export default MeetingsTable;
