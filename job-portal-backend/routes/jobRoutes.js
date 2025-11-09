const express = require("express");
const router = express.Router();
const { postJob, getJobs, applyForJob } = require("../controllers/jobController");
const db = require("../firebase-config");
const verifyToken = require("../middleware/authMiddleware");
// Route for posting a job
router.post("/jobs", postJob);

// Route for fetching all jobs
router.get("/jobs", getJobs);

router.post("/jobs/:jobId/apply", applyForJob);  // Ensure jobId is included


// Get applications by user email
router.get("/:email", async (req, res) => {
    try {
        const email = req.params.email;
        const snapshot = await db.collection("applications").where("applicantEmail", "==", email).get();
        const applications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.json(applications);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch applications" });
    }
});

module.exports = router;

