import mongoose from "mongoose";

const issueUpdateSchema = new mongoose.Schema(
  {
    issue_id: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true },
    actor_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    from_status: { type: String },
    to_status: { type: String, required: true },
    note: { type: String },
    attachment_url: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model("IssueUpdate", issueUpdateSchema);