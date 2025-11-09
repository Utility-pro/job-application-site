const express = require("express");
const { signup, login, getUser, sendPasswordResetEmail, resetPassword } = require("../controllers/authController");
const router = express.Router();

// Define routes
router.post("/signup", signup);
router.post("/login", login);
router.get("/user/:uid", getUser);
router.post("/forgot-password", sendPasswordResetEmail);
router.post("/reset-password/:token", resetPassword);
module.exports = router;

