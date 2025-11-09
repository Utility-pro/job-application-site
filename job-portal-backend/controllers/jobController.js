const { db } = require("../firebase-config");

// Post a new job
const postJob = async (req, res) => {
    try {
        const { title, company, type, visibility, description, location, postedBy } = req.body;

        if (!title || !company || !type || !visibility || !description || !location || !postedBy) {
            return res.status(400).json({ error: "All fields are required." });
        }

        const jobRef = db.collection("jobs").doc();
        const newJob = {
            id: jobRef.id,
            title,
            company,
            type,
            visibility,
            description,
            location,
            postedBy,
            createdAt: new Date(),
        };

        await jobRef.set(newJob);

        res.status(201).json({ message: "Job posted successfully", job: newJob });
    } catch (error) {
        console.error("Error posting job:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// Get all jobs
const getJobs = async (req, res) => {
    try {
        const snapshot = await db.collection("jobs").orderBy("createdAt", "desc").get();
        const jobs = snapshot.docs.map((doc) => doc.data());

        res.status(200).json(jobs);
    } catch (error) {
        console.error("Error fetching jobs:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

const getmyJobs = async (req, res) => {
    try {
        const { userRole } = req.user; // Assume role is extracted from authenticated user

        if (!userRole) {
            return res.status(400).json({ error: "User role is required" });
        }

        let queryRef = db.collection("jobs").orderBy("createdAt", "desc");

        if (userRole === "internal") {
            queryRef = queryRef.where("visibility", "in", ["Internal Employees Only", "Both Internal and External"]);
        } else if (userRole === "external") {
            queryRef = queryRef.where("visibility", "in", ["External Candidates Only", "Both Internal and External"]);
        }

        const snapshot = await queryRef.get();
        const jobs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

        res.status(200).json(jobs);
    } catch (error) {
        console.error("Error fetching jobs:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};




// Apply for a job
const applyForJob = async (req, res) => {
    try {
        const { applicantName, applicantEmail, resumeUrl } = req.body;
        const { jobId } = req.params;

        if (!applicantName || !applicantEmail || !resumeUrl) {
            return res.status(400).json({ error: "All fields are required." });
        }

        const jobRef = db.collection("jobs").doc(jobId);
        const jobDoc = await jobRef.get();

        if (!jobDoc.exists) {
            return res.status(404).json({ error: "Job not found" });
        }

        const applicationRef = db.collection("applications").doc();
        const newApplication = {
            id: applicationRef.id,
            jobId,
            applicantName,
            applicantEmail,
            resumeUrl,
            appliedAt: new Date(),
        };

        await applicationRef.set(newApplication);

        res.status(201).json({ message: "Application submitted successfully", application: newApplication });
    } catch (error) {
        console.error("Error applying for job:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};


module.exports = { postJob, getJobs, applyForJob };
