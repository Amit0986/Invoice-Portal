const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer();
const authController = require('../controllers/authController');
const { verifyRegisterOTP } = authController;
const clientController = require('../controllers/clientController');
const authenticateToken = require('../middleware/authenticateToken');
const { getUserDetails, updateUserDetails, uploadLogo, upload: userUpload } = require('../controllers/userController');

// OTP authentication routes
router.post('/login', authController.login);
router.post('/verify-otp', authController.verifyOTP);
router.post('/register', upload.none(), authController.register);
router.post('/verify-register-otp', verifyRegisterOTP);

router.get('/profile', authenticateToken, authController.getProfile);

// Party routes
router.post('/client', authenticateToken, clientController.addParty);
router.get('/client', authenticateToken, clientController.getParties);
router.put('/client/:id', authenticateToken, clientController.updateParty);
router.delete('/client/:id', authenticateToken, clientController.deleteParty);
router.get('/user/details', authenticateToken, getUserDetails);
router.put('/user/details', authenticateToken, updateUserDetails);
router.post('/user/logo', authenticateToken, userUpload.single('logo'), uploadLogo);

// Invoice settings routes
router.get('/user/invoice-settings', authenticateToken, async (req, res) => {
  try {
    const { getInvoiceSettings } = require('../models/userModel');
    const settings = await getInvoiceSettings(req.user.id);
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching invoice settings', error: error.message });
  }
});

router.put('/user/invoice-settings', authenticateToken, async (req, res) => {
  try {
    const { updateInvoiceSettings } = require('../models/userModel');
    const settings = req.body;
    const updatedUser = await updateInvoiceSettings(req.user.id, settings);
    res.json({ message: 'Invoice settings updated successfully', settings: updatedUser.invoice_settings });
  } catch (error) {
    res.status(500).json({ message: 'Error updating invoice settings', error: error.message });
  }
});

// Theme settings routes
router.put('/user/theme', authenticateToken, async (req, res) => {
  try {
    const { updateThemeSettings } = require('../models/userModel');
    const { selectedTheme, customColors, customFont } = req.body;
    const themeSettings = { selectedTheme, customColors, customFont };
    const updatedUser = await updateThemeSettings(req.user.id, themeSettings);
    res.json({ message: 'Theme settings updated successfully', themeSettings: updatedUser.theme_settings });
  } catch (error) {
    res.status(500).json({ message: 'Error updating theme settings', error: error.message });
  }
});

router.get('/user/theme', authenticateToken, async (req, res) => {
  try {
    const { getThemeSettings } = require('../models/userModel');
    const themeSettings = await getThemeSettings(req.user.id);
    res.json(themeSettings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching theme settings', error: error.message });
  }
});

// Color customization routes
router.put('/user/colors', authenticateToken, async (req, res) => {
  try {
    const { updateCustomColors } = require('../models/userModel');
    const { customColors } = req.body;
    const updatedUser = await updateCustomColors(req.user.id, customColors);
    res.json({ message: 'Colors updated successfully', customColors: updatedUser.custom_colors });
  } catch (error) {
    res.status(500).json({ message: 'Error updating colors', error: error.message });
  }
});

router.get('/user/colors', authenticateToken, async (req, res) => {
  try {
    const { getCustomColors } = require('../models/userModel');
    const colors = await getCustomColors(req.user.id);
    res.json({ customColors: colors });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching colors', error: error.message });
  }
});

module.exports = router;




