import Campaign from "../models/Campaign.js";

// Create Campaign (Admin)
export const createCampaign = async (req, res) => {
  try {
    const { title, description, goalAmount, category } = req.body;
    const campaign = await Campaign.create({
      title,
      description,
      goalAmount,
      category,
      createdBy: req.user._id,
    });
    res.status(201).json(campaign);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Campaigns (Filter by Category)
export const getCampaigns = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    const campaigns = await Campaign.find(filter).populate("category", "name");
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
