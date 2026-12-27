import React, { useState } from "react";
import Select from "react-select";
import useFetchUsers from "../../Hooks/useFetchUsers";
import {
  MAX_PEOPLE,
  MIN_PEOPLE,
  getRoomSize,
  parseMeetingDate,
  toInputDate,
  todayInput,
  toStoredDate,
} from "../../Utils/meetings";
import "./meetingForm.scss";

// Used to create and to edit. `kind` is "one-on-one" or "conference".
// onSubmit gets the Firestore fields and should reject if saving fails.
const MeetingForm = ({ kind, meeting, submitLabel, onSubmit, onCancel }) => {
  const isOneOnOne = kind === "one-on-one";
  const { users, isLoading: usersLoading, error: usersError } = useFetchUsers();

  const [name, setName] = useState(meeting?.meetingName ?? "");
  const [isOpen, setIsOpen] = useState(
    meeting?.meetingType === "anyone-can-join"
  );
  const [invitedIds, setInvitedIds] = useState(meeting?.invitedUsers ?? []);
  const [maxUsers, setMaxUsers] = useState(
    meeting ? getRoomSize(meeting) : 10
  );
  const [date, setDate] = useState(
    toInputDate(parseMeetingDate(meeting?.meetingDate))
  );
  const [isCancelled, setIsCancelled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Keep invitees we can't look up, so saving never drops them silently.
  const selected = invitedIds.map(
    (id) =>
      users.find((user) => user.value === id) ?? {
        value: id,
        label: usersLoading ? "Loading…" : "Unknown user",
      }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give the meeting a name.");
      return;
    }
    if (!isOpen && invitedIds.length === 0) {
      setError(
        isOneOnOne
          ? "Choose the person you want to meet."
          : "Invite at least one person, or let anyone with the link join."
      );
      return;
    }

    setError("");
    setSaving(true);
    try {
      let meetingType = "video-conference";
      if (isOneOnOne) meetingType = "one-on-one";
      else if (isOpen) meetingType = "anyone-can-join";

      await onSubmit({
        meetingName: name.trim(),
        meetingType,
        invitedUsers: isOpen ? [] : invitedIds,
        meetingDate: toStoredDate(date),
        maxUsers: getRoomSize({
          meetingType,
          maxUsers: isOpen ? maxUsers : MAX_PEOPLE,
        }),
        status: !isCancelled,
      });
    } catch (err) {
      console.error("Could not save meeting", err);
      setError("The meeting wasn't saved. Check your connection and try again.");
      setSaving(false);
    }
  };

  return (
    <form className="meeting-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="meeting-name">Meeting name</label>
        <input
          id="meeting-name"
          className="input"
          type="text"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      {!isOneOnOne && (
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={isOpen}
            onChange={(e) => setIsOpen(e.target.checked)}
          />
          <span>
            Anyone with the link can join
            <small>Guests don't need an account.</small>
          </span>
        </label>
      )}

      {isOpen ? (
        <div className="field">
          <label htmlFor="meeting-max">Maximum people</label>
          <input
            id="meeting-max"
            className="input"
            type="number"
            required
            min={MIN_PEOPLE}
            max={MAX_PEOPLE}
            value={maxUsers}
            onChange={(e) => setMaxUsers(e.target.value)}
          />
          <small>
            From {MIN_PEOPLE} to {MAX_PEOPLE}, including you.
          </small>
        </div>
      ) : (
        <div className="field">
          <label htmlFor="meeting-invite">
            {isOneOnOne ? "Person to meet" : "Invite people"}
          </label>
          <Select
            inputId="meeting-invite"
            className="select"
            classNamePrefix="select"
            unstyled
            isMulti={!isOneOnOne}
            isLoading={usersLoading}
            options={users}
            value={isOneOnOne ? selected[0] ?? null : selected}
            onChange={(value) =>
              setInvitedIds([value ?? []].flat().map((user) => user.value))
            }
            placeholder="Search by name"
            maxMenuHeight={200}
            noOptionsMessage={() =>
              usersError ? "Couldn't load people" : "No people found"
            }
            formatOptionLabel={(user, { context }) =>
              context === "menu" && user.email ? (
                <>
                  {user.label} <small>{user.email}</small>
                </>
              ) : (
                user.label
              )
            }
          />
          {usersError && (
            <small className="form-error">
              Couldn't load people. Refresh the page to try again.
            </small>
          )}
        </div>
      )}

      <div className="field">
        <label htmlFor="meeting-date">Date</label>
        <input
          id="meeting-date"
          className="input"
          type="date"
          required
          min={todayInput()}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {meeting && (
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={isCancelled}
            onChange={(e) => setIsCancelled(e.target.checked)}
          />
          <span>
            Cancel this meeting
            <small>Nobody can join it, and this can't be undone.</small>
          </span>
        </label>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="meeting-form__actions">
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          {meeting ? "Close" : "Back"}
        </button>
      </div>
    </form>
  );
};

export default MeetingForm;
