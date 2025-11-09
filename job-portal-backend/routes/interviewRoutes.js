const express = require("express");
const { scheduleInterview, getInterviews } = require("../controllers/interviewController");

const router = express.Router();

router.post("/schedule", scheduleInterview);
router.get("/", getInterviews);
const db = require("../firebase-config");
// Get interviews by user email
router.get("/:email", async (req, res) => {
    try {
        const email = req.params.email;
        const snapshot = await db.collection("interviews").where("applicantEmail", "==", email).get();
        const interviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.json(interviews);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch interviews" });
    }
});


module.exports = router;
