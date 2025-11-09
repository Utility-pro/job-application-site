const { auth, db } = require("../firebase-config");
const { generateResetToken, sendEmail } = require("../utils/emailUtils.js");

const bcrypt = require("bcrypt");
// Signup (User Registration)
const signup = async (req, res) => {
    try {
        const { email, password, name, role } = req.body;

        if (!email || !password || !name || !role) {
            return res.status(400).json({ error: "All fields are required." });
        }

        const userRecord = await auth.createUser({
            email,
            password,
            displayName: name,
        });

        // Store user info in Firestore
        await db.collection("users").doc(userRecord.uid).set({
            name,
            email,
            role, // HR or Applicant
            createdAt: new Date(),
        });

        res.status(201).json({ message: "User registered successfully", userId: userRecord.uid });
    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({ error: error.message });
    }
};

// Login (Authentication)
const login = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: "Email is required for login." });
        }

        // Retrieve user role from Firestore
        const userDoc = await db.collection("users").where("email", "==", email).get();
        if (userDoc.empty) {
            return res.status(404).json({ error: "User not found." });
        }

        const userData = userDoc.docs[0].data();

        res.status(200).json({ message: "Login successful", user: userData });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// Get Current User Data
const getUser = async (req, res) => {
    try {
        const { uid } = req.params;

        const userDoc = await db.collection("users").doc(uid).get();

        if (!userDoc.exists) {
            return res.status(404).json({ error: "User not found." });
        }

        res.status(200).json(userDoc.data());
    } catch (error) {
        console.error("Get user error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};



const sendPasswordResetEmail = async (req, res) => {
    const { email } = req.body;

    try {
        // Check if user exists
        const userQuery = db.collection("users").where("email", "==", email);
        const userSnapshot = await userQuery.get();

        if (userSnapshot.empty) {
            return res.status(404).json({ message: "Email not found" });
        }

        // Generate reset token and expiration
        const resetToken = generateResetToken();
        const expiresAt = Date.now() + 3600000; // 1 hour validity

        // Store token in Firestore
        await db.collection("password_resets").doc(resetToken).set({
            email,
            expiresAt
        });

        // Send email with reset link
        const resetLink = `http://localhost:3000/reset-password.html?token=${resetToken}`;
        await sendEmail(email, "Password Reset Request", `Click the link to reset your password: ${resetLink}`);

        res.status(200).json({ message: "Password reset link sent to email." });
    } catch (error) {
        console.error("Error in forgot password:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const resetPassword = async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    try {
        // Retrieve the stored token from Firestore
        const tokenDoc = await db.collection("password_resets").doc(token).get();

        if (!tokenDoc.exists) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        const { email, expiresAt } = tokenDoc.data();

        // Check if token is expired
        if (Date.now() > expiresAt) {
            return res.status(400).json({ message: "Token expired" });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update user password in Firestore
        const userQuery = db.collection("users").where("email", "==", email);
        const userSnapshot = await userQuery.get();

        if (!userSnapshot.empty) {
            const userDoc = userSnapshot.docs[0];
            await db.collection("users").doc(userDoc.id).update({ password: hashedPassword });

            // Delete reset token after successful password update
            await db.collection("password_resets").doc(token).delete();
        }

        res.status(200).json({ message: "Password successfully reset. You can now login with your new password." });
    } catch (error) {
        console.error("Error resetting password:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};



module.exports = { signup, login, getUser, sendPasswordResetEmail, resetPassword };
