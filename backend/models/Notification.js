import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    issue_id: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true },
    channel: { type: String, enum: ["email", "sms", "push", "in_app"], default: "in_app" },
    payload: { type: String, required: true }, // the message text/body
    sent_at: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);