const express = require("express");
const { applyForJob, getApplications } = require("../controllers/applicationController");

const router = express.Router();

router.post("/apply", applyForJob);
router.get("/", getApplications);

module.exports = router;
