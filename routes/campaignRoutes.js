import express from "express";
import { createCampaign, getCampaigns } from "../controllers/campaignController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, authorize("admin"), createCampaign);
router.get("/", getCampaigns);

export default router;
