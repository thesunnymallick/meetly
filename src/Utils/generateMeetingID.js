const CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

// The ID is what protects a meeting link, so use a secure random source.
export const generateMeetingID = (length = 10) =>
  Array.from(
    crypto.getRandomValues(new Uint32Array(length)),
    (n) => CHARS[n % CHARS.length]
  ).join("");
