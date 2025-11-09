const { db } = require("../firebase-config");

// Apply for a job
const applyForJob = async (req, res) => {
    try {
        const { userId, jobId, resumeUrl, status } = req.body;

        if (!userId || !jobId || !resumeUrl) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const applicationData = {
            userId,
            jobId,
            resumeUrl,
            status: status || "Pending", // Default status
            appliedAt: new Date(),
        };

        await db.collection("applications").add(applicationData);

        res.status(201).json({ message: "Application submitted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error applying for job", error });
    }
};

// Get all applications (for HR)
const getApplications = async (req, res) => {
    try {
        const snapshot = await db.collection("applications").get();
        const applications = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));

        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({ message: "Error fetching applications", error });
    }
};

// Export functions correctly
module.exports = { applyForJob, getApplications };
