const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
  getMe,
  updateUser,
  forgotPassword,
  sendOtp,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

/* ================= ROUTES ================= */

router.post(
  "/register",
  registerUser
);

router.post(
  "/login",
  loginUser
);
router.post(
  "/forgot-password",
  forgotPassword
);

router.get(
  "/me",
  authMiddleware,
  getMe
);

router.put(
  "/update",
  authMiddleware,
  updateUser
);
router.post(
  "/send-otp",
  sendOtp
);

module.exports = router;