import mongoose from "mongoose";

const issueSchema = new mongoose.Schema(
  {
    submitter_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: {
      type: String,
      required: true, // e.g. "pothole", "streetlight", "garbage", "water_leak"
    },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [lng, lat] — GeoJSON order
    },
    address_text: { type: String },

    severity_reported: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    priority_score: { type: Number, default: 0 }, // computed by the AHP engine

    status: {
      type: String,
      enum: [
        "submitted",
        "auto_screened",
        "verified",
        "merged",
        "assigned",
        "in_progress",
        "resolved",
        "reopened",
        "closed",
        "rejected",
      ],
      default: "submitted",
    },
 
    assigned_department_id: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    cluster_id: { type: mongoose.Schema.Types.ObjectId, ref: "IssueCluster" },
    corroboration_count: { type: Number, default: 0 },

    est_resolution_time: { type: Number }, // hours
    sla_due_at: { type: Date },
    resolved_at: { type: Date },
  },
  { timestamps: true }
);

// Powers the "find nearby issues" query the dedup algorithm depends on
issueSchema.index({ location: "2dsphere" });
// Speeds up "nearby issues of the same type" — the actual dedup query shape
issueSchema.index({ type: 1, location: "2dsphere" });

export default mongoose.model("Issue", issueSchema);