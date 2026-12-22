import mongoose from "mongoose";

const issueClusterSchema = new mongoose.Schema(
  {
    centroid: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    adaptive_radius_m: { type: Number, required: true },
    member_count: { type: Number, default: 1 },
    dominant_type: { type: String, required: true },
    primary_issue_id: { type: mongoose.Schema.Types.ObjectId, ref: "Issue" },
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
    },
  },
  { timestamps: true }
);

issueClusterSchema.index({ centroid: "2dsphere" });

export default mongoose.model("IssueCluster", issueClusterSchema);