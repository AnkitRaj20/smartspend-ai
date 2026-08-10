const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth");
const { getAIInsights } = require("../controllers/aiInsightsController");

router.get("/insights", authenticate, getAIInsights);

module.exports = router;
