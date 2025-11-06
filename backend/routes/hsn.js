// Routes for HSN/SAC

const express = require('express');
const router = express.Router();
const hsnController = require('../controllers/hsnController');

// HSN routes
router.get('/get-hsn-list', hsnController.getHsnList);

module.exports = router;
