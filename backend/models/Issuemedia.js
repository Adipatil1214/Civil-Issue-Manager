 import mongoose from "mongoose";

const issueMediaSchema = new mongoose.Schema(
  {
    issue_id: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true },
    url: { type: String, required: true },
    exif_lat: { type: Number }, // from photo metadata — cross-checks the reported location
    exif_lng: { type: Number },
  }, 
  { timestamps: true }
);

export default mongoose.model("IssueMedia", issueMediaSchema);