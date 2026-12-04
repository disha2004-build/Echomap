
import Notification from "../models/notification.js";

export const createNotification = async ({
  recipient,
  sender,
  type,
  story = null,
  message
}) => {
  if (recipient.toString() === sender.toString()) {
    return null;
  }

  return Notification.create({
    recipient,
    sender,
    type,
    story,
    message
  });
};
