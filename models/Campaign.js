import mongoose from "mongoose";

const campaignSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  goalAmount: { type: Number, required: true },
  collectedAmount: { type: Number, default: 0 },
  status: { type: String, enum: ["active", "closed"], default: "active" },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.model("Campaign", campaignSchema);
