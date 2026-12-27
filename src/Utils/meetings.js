// Meeting dates are stored in Firestore as "MM/DD/YYYY" strings.
const pad = (n) => String(n).padStart(2, "0");

export const parseMeetingDate = (stored) => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(stored ?? "");
  if (!match) return null;
  return new Date(Number(match[3]), Number(match[1]) - 1, Number(match[2]));
};

// "YYYY-MM-DD" (date input) -> "MM/DD/YYYY" (stored)
export const toStoredDate = (inputDate) => {
  const [year, month, day] = inputDate.split("-");
  return `${month}/${day}/${year}`;
};

// Date -> "YYYY-MM-DD" (date input), in local time
export const toInputDate = (date) =>
  date
    ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    : "";

export const todayInput = () => toInputDate(new Date());

export const formatMeetingDate = (stored) => {
  const date = parseMeetingDate(stored);
  if (!date) return "No date set";
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// "today" | "upcoming" | "undated" | "ended" | "cancelled"
export const getMeetingStatus = ({ status, meetingDate }) => {
  if (!status) return "cancelled";
  const date = parseMeetingDate(meetingDate);
  if (!date) return "undated";
  const day = toInputDate(date);
  const today = todayInput();
  if (day === today) return "today";
  return day < today ? "ended" : "upcoming";
};

export const STATUS_LABELS = {
  today: "Today",
  upcoming: "Upcoming",
  undated: "No date",
  ended: "Ended",
  cancelled: "Cancelled",
};

export const TYPE_LABELS = {
  "one-on-one": "One-on-one",
  "video-conference": "Video conference",
  "anyone-can-join": "Open to anyone",
};

const STATUS_ORDER = Object.keys(STATUS_LABELS);

// Today first, then the nearest upcoming, then the most recent past ones.
export const sortMeetings = (meetings) =>
  [...meetings].sort((a, b) => {
    const statusA = getMeetingStatus(a);
    const statusB = getMeetingStatus(b);
    if (statusA !== statusB) {
      return STATUS_ORDER.indexOf(statusA) - STATUS_ORDER.indexOf(statusB);
    }
    const diff =
      (parseMeetingDate(a.meetingDate)?.getTime() ?? 0) -
      (parseMeetingDate(b.meetingDate)?.getTime() ?? 0);
    return statusA === "upcoming" ? diff : -diff;
  });

export const MIN_PEOPLE = 2;
export const MAX_PEOPLE = 50;

export const getRoomSize = ({ meetingType, maxUsers }) => {
  if (meetingType === "one-on-one") return 2;
  const size = Number(maxUsers) || MAX_PEOPLE;
  return Math.min(MAX_PEOPLE, Math.max(MIN_PEOPLE, size));
};

export const getMeetingLink = (meetingId) => {
  const host = import.meta.env.VITE_REACT_APP_HOST || window.location.origin;
  return `${host.replace(/\/$/, "")}/join/${meetingId}`;
};
