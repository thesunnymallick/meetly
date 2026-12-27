import { toast } from "react-toastify";
import { getMeetingLink } from "./meetings";

export const copyMeetingLink = async (meetingId) => {
  const link = getMeetingLink(meetingId);
  try {
    await navigator.clipboard.writeText(link);
    toast.success("Link copied");
  } catch {
    toast.error(`Couldn't copy. The link is ${link}`);
  }
};
