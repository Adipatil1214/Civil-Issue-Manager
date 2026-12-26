import Notification from "../models/Notification.js";

export const getMyNotification = async (req, res) => {
  try {
    const MyNoti = await Notification.find({ user_id: req.user.id }).sort({
      createdAt: -1,
    });

    return res.json(MyNoti);
  } catch (error) {
    res.status(400).json({msg:"Failed to get Notifications"})
  }
};
export const MarkasRead = async (req, res) => {
  try {
    const noti = await Notification.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      { sent_at: new Date() },
      { returnDocument: "after" }
    );
    if (!noti) return res.status(404).json({ msg: "Notification not found" });
    return res.json(noti);
  } catch (error) {
    return res.status(500).json({ msg: "Failed to mark as read" });
  }
};
