const jwt = require('jsonwebtoken');
const pool = require('../db');
const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');

// SMTP transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

let otpStore = {}; // In memory for demo, use DB in production

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
};

const sendOTP = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: '🔒 Invoice Portal - Your Secure Access Code',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invoice Portal OTP</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Arial', sans-serif; background-color: #f4f4f4;">
        <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; margin-top: 20px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden;">

          <!-- Header -->
          <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 30px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600;">Invoice Portal</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">Secure Verification</p>
          </div>

          <!-- Content -->
          <div style="padding: 30px 20px; text-align: center;">

            <div style="margin-bottom: 20px;">
              <span style="font-size: 48px;">🔐</span>
            </div>

            <h2 style="color: #333; margin: 0 0 15px 0; font-size: 20px; font-weight: 500;">Your Access Code</h2>

            <p style="color: #666; margin: 0 0 25px 0; font-size: 14px; line-height: 1.5;">
              Use this code to securely access your Invoice Portal account.
            </p>

            <!-- OTP Display -->
            <div style="background-color: #f8f9fa; border: 2px dashed #4f46e5; padding: 20px; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 6px; margin: 25px 0; color: #4f46e5;">
              ${otp}
            </div>

            <!-- Instructions -->
            <div style="background-color: #f0f8ff; padding: 15px; border-radius: 6px; margin: 25px 0; border-left: 3px solid #4f46e5;">
              <p style="margin: 0; color: #333; font-size: 13px; line-height: 1.4;">
                <strong>⏰ Expires in:</strong> 5 minutes<br>
                <strong>🔒 Keep it secure:</strong> Do not share this code<br>
                <strong>📧 For your account:</strong> ${email}
              </p>
            </div>

            <p style="color: #888; margin: 25px 0 0 0; font-size: 12px; border-top: 1px solid #eee; padding-top: 15px;">
              If you didn't request this code, please ignore this email. Your account remains safe.
            </p>
          </div>

          <!-- Footer -->
          <div style="background-color: #f8f9fa; padding: 15px 20px; text-align: center; border-top: 1px solid #eee;">
            <p style="margin: 0; color: #666; font-size: 11px;">
              © 2024 Invoice Portal. All rights reserved.<br>
              <span style="color: #999;">Secure • Professional • Reliable</span>
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const login = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  try {
    // Check if user exists
    const user = await userModel.findByEmail(email);
    if (!user) {
      return res.status(400).json({ error: 'Email not registered. Please register first.' });
    }

    // Generate and send OTP
    const otp = generateOTP();
    otpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 }; // 5 minutes

    await sendOTP(email, otp);

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

  try {
    const storedOTP = otpStore[email];
    if (!storedOTP || storedOTP.otp !== otp || Date.now() > storedOTP.expiresAt) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Clear OTP after use
    delete otpStore[email];

    const user = await userModel.findByEmail(email);
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ token, user });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ error: 'OTP verification failed' });
  }
};

const register = async (req, res) => {
  const { businessName, businessEmail, phone, gst, pan, address, logo } = req.body;
  if (!businessName || !businessEmail || !phone) {
    return res.status(400).json({ error: 'All mandatory fields required' });
  }

  try {
    // Check if user already exists
    const existingUser = await userModel.findByEmail(businessEmail);
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Generate and send OTP
    const otp = generateOTP();
    otpStore[businessEmail] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
      formData: { businessName, businessEmail, phone, gst, pan, address, logo }
    };

    await sendOTP(businessEmail, otp);

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

const verifyRegisterOTP = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

  try {
    const storedData = otpStore[email];
    if (!storedData || storedData.otp !== otp || Date.now() > storedData.expiresAt) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Clear OTP after use
    delete otpStore[email];

    // Generate a random password for registration
    const randomPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    const user = await userModel.create({
      ...storedData.formData,
      password: hashedPassword,
    });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ token, user });
  } catch (error) {
    console.error('OTP verification error:', error);
    if (error.code === '23505') { // Unique violation
      res.status(400).json({ error: 'User with this email or phone already exists' });
    } else {
      res.status(500).json({ error: 'Registration failed' });
    }
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

module.exports = { login, register, getProfile, verifyOTP, verifyRegisterOTP }
