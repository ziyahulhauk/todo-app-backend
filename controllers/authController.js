const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

/* ================= GENERATE TOKEN ================= */

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || "secret123",
    {
      expiresIn: "30d",
    }
  );
};

/* ================= EMAIL TRANSPORT ================= */

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* ================= SEND OTP ================= */

const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email required",
      });
    }

    const existingUser = await User.findOne({
      email,
    });

    if (
      existingUser &&
      existingUser.name !== "temp"
    ) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // GENERATE OTP

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    let user = existingUser;

    if (!user) {
      user = new User({
        name: "temp",
        email,
        password: "temp123",
      });
    }

    user.otp = otp;

    user.otpExpire =
      Date.now() + 5 * 60 * 1000;

    await user.save();

    // SEND EMAIL

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your OTP Code",
      html: `
        <h2>Todo App OTP Verification</h2>

        <p>Your OTP Code:</p>

        <h1>${otp}</h1>

        <p>Valid for 5 minutes</p>
      `,
    });

    res.json({
      success: true,
      message: "OTP sent to email",
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

/* ================= REGISTER ================= */

const registerUser = async (
  req,
  res
) => {
  try {

    const {
      name,
      email,
      password,
      otp,
    } = req.body;

    // VALIDATION

    if (
      !name ||
      !email ||
      !password ||
      !otp
    ) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(400).json({
        message: "Send OTP first",
      });
    }

    // OTP CHECK

    if (user.otp !== otp) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    // OTP EXPIRE

    if (user.otpExpire < Date.now()) {
      return res.status(400).json({
        message: "OTP expired",
      });
    }

    // UPDATE REAL DATA

    user.name = name;
    user.password = password;

    // CLEAR OTP

    user.otp = undefined;
    user.otpExpire = undefined;

    await user.save();

    res.status(201).json({
      success: true,

      token: generateToken(
        user._id
      ),

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

/* ================= LOGIN ================= */

const loginUser = async (req, res) => {
  try {

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please fill all fields",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    res.status(200).json({
      success: true,

      token: generateToken(user._id),

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

/* ================= GET ME ================= */

const getMe = async (
  req,
  res
) => {
  try {

    const user =
      await User.findById(
        req.user.id
      ).select("-password");

    res.json({
      success: true,
      user,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

/* ================= UPDATE USER ================= */

const updateUser = async (
  req,
  res
) => {
  try {

    const user =
      await User.findById(
        req.user.id
      );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.name =
      req.body.name || user.name;

    user.email =
      req.body.email || user.email;

    if (req.body.password) {
      user.password =
        req.body.password;
    }

    const updatedUser =
      await user.save();

    res.json({
      success: true,

      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
      },
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

/* ================= FORGOT PASSWORD ================= */

const forgotPassword = async (
  req,
  res
) => {
  try {

    const { email } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // TOKEN

    const resetToken =
      crypto
        .randomBytes(32)
        .toString("hex");

    user.resetPasswordToken =
      resetToken;

    user.resetPasswordExpire =
      Date.now() +
      10 * 60 * 1000;

    await user.save();

    const resetUrl =
      `http://localhost:5173/reset-password/${resetToken}`;

    // SEND MAIL

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset",
      html: `
        <h2>Password Reset</h2>

        <p>Click below link:</p>

        <a href="${resetUrl}">
          Reset Password
        </a>
      `,
    });

    res.json({
      success: true,
      message:
        "Reset link sent to email",
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

/* ================= EXPORT ================= */

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateUser,
  forgotPassword,
  sendOtp,
};