const pool = require('../db');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for logo upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = file.originalname ? path.extname(file.originalname) : '';
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage: storage });

const getUserDetails = async (req, res) => {
  try {
    console.log('getUserDetails called with req.user:', req.user);
    if (!req.user || !req.user.id) {
      console.error('User ID missing in token payload');
      return res.status(401).json({ message: 'Unauthorized: User ID missing' });
    }
    const userId = req.user.id;

    const query = 'SELECT business_name AS "businessName", business_email AS "businessEmail", phone, gst, pan, address, logo, website FROM users WHERE id = $1';
    const { rows } = await pool.query(query, [userId]);

    if (rows.length === 0) {
      console.error(`User not found for ID: ${userId}`);
      return res.status(404).json({ message: 'User not found' });
    }

    const user = rows[0];
    // Ensure logo is null if it's 'undefined', null, or the string 'undefined'
    user.logo = (user.logo === 'undefined' || user.logo === null || user.logo === 'undefined') ? null : user.logo;

    res.json(user);
  } catch (error) {
    console.error('Error fetching user details:', error.stack || error);
    res.status(500).json({ message: 'Internal server error', error: error.message || error.toString() });
  }
};

const updateUserDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const { businessName, businessEmail, phone, gst, pan, address, website } = req.body;

    const query = `
      UPDATE users
      SET business_name = $1,
          business_email = $2,
          phone = $3,
          gst = $4,
          pan = $5,
          address = $6,
          website = $7
      WHERE id = $8
      RETURNING business_name AS "businessName", business_email AS "businessEmail", phone, gst, pan, address, website
    `;

    const values = [businessName, businessEmail, phone, gst, pan, address, website, userId];
    const { rows } = await pool.query(query, values);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error updating user details:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};



const uploadLogo = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!req.file || !req.file.filename || req.file.filename === 'undefined') {
      return res.status(400).json({ message: 'Invalid file uploaded' });
    }

    const logoPath = `/uploads/${req.file.filename}`;

    const query = 'UPDATE users SET logo = $1 WHERE id = $2 RETURNING logo';
    const { rows } = await pool.query(query, [logoPath, userId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ logo: rows[0].logo });
  } catch (error) {
    console.error('Error uploading logo:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getUserDetails,
  updateUserDetails,
  uploadLogo,
  upload, // Export upload for use in routes
};
