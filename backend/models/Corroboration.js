import mongoose from "mongoose";

const corroborationSchema = new mongoose.Schema(
  {
    issue_id: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    weight: { type: Number, default: 1 }, // can scale with the corroborator's trust_score
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// A user can only corroborate a given issue once
corroborationSchema.index({ issue_id: 1, user_id: 1 }, { unique: true });

export default mongoose.model("Corroboration", corroborationSchema);