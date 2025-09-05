import mongoose from "mongoose";

const donationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  campaign: { type: mongoose.Schema.Types.ObjectId, ref: "Campaign" },
  amount: { type: Number, required: true },
  paymentId: String,
  status: { type: String, enum: ["success", "failed"], default: "success" },
}, { timestamps: true });

export default mongoose.model("Donation", donationSchema);
