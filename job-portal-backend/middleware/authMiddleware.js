const admin = require("firebase-admin");

const verifyToken = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split("Bearer ")[1]; // Extract token

        if (!token) {
            return res.status(401).json({ error: "Unauthorized - No token provided" });
        }

        const decodedToken = await admin.auth().verifyIdToken(token);

        if (!decodedToken) {
            return res.status(401).json({ error: "Unauthorized - Invalid token" });
        }

        req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            Role: decodedToken.role || "external", // Default to "external" if no role is set
        };

        next();
    } catch (error) {
        console.error("Token verification failed:", error);
        res.status(403).json({ error: "Forbidden - Invalid or expired token" });
    }
};

module.exports = verifyToken;
