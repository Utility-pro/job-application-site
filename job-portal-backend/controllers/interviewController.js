const { db } = require("../firebase-config");

// Schedule an interview
const scheduleInterview = async (req, res) => {
    try {
        const { applicantId, jobId, interviewDate, interviewTime, status } = req.body;

        if (!applicantId || !jobId || !interviewDate || !interviewTime) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const interviewData = {
            applicantId,
            jobId,
            interviewDate,
            interviewTime,
            status: status || "Scheduled",
        };

        await db.collection("interviews").add(interviewData);

        res.status(201).json({ message: "Interview scheduled successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error scheduling interview", error });
    }
};

// Get all scheduled interviews
const getInterviews = async (req, res) => {
    try {
        const snapshot = await db.collection("interviews").get();
        const interviews = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));

        res.status(200).json(interviews);
    } catch (error) {
        res.status(500).json({ message: "Error fetching interviews", error });
    }
};

// Export functions correctly
module.exports = { scheduleInterview, getInterviews };
