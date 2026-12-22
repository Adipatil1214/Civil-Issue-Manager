import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    categories_handled: [{ type: String }], // e.g. ["pothole", "streetlight"]
    contact_email: { type: String, required: true },
    avg_resolution_time: { type: Number, default: 0 }, // hours, updated as issues resolve
  },
  { timestamps: true }
);

export default mongoose.model("Department", departmentSchema);