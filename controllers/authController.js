import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendEmail } from "../utils/email.js";
import CryptoJS from "crypto-js";

// Generate JWT
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

/**
 * Register User
 */
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // check if user exists
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: "Email already registered" });

    // hash password
    const hashed = await bcrypt.hash(password, 10);

    // create email verification token
    const token = CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);

    await User.create({
      name,
      email,
      password: hashed,
      emailVerifyToken: token,
    });

    // send email verification link
    const verifyUrl = `${process.env.FRONTEND_URL}api/auth/verify-email?token=${token}&email=${email}`;
    await sendEmail({
      to: email,
      subject: "Verify Your Email",
      html: `<p>Please click the link below to verify your email:</p>
             <a href="${verifyUrl}">${verifyUrl}</a>`,
    });

    res.status(201).json({
      message: "Registered successfully. Please check your email to verify account.",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Verify Email
 */
export const verifyEmail = async (req, res) => {
  try {
    const { token, email } = req.query;
    const user = await User.findOne({ email, emailVerifyToken: token });
    if (!user) return res.status(400).json({ message: "Invalid token or email" });

    user.isVerified = true;
    user.emailVerifyToken = undefined;
    await user.save();

    res.json({ message: "Email verified successfully. You can now login." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Login
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    if (!user.isVerified) {
      return res.status(400).json({ message: "Please verify your email first" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

    const token = signToken(user._id);

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Forgot Password
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // create reset token
    const token = CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);
    user.passwordResetToken = token;
    user.passwordResetExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}&email=${email}`;
    await sendEmail({
      to: email,
      subject: "Password Reset",
      html: `<p>Please click the link below to reset your password:</p>
             <a href="${resetUrl}">${resetUrl}</a>`,
    });

    res.json({ message: "Password reset link sent to email" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Reset Password
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, token, password } = req.body;
    const user = await User.findOne({
      email,
      passwordResetToken: token,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: "Invalid or expired token" });

    const hashed = await bcrypt.hash(password, 10);
    user.password = hashed;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful. You can now login." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
