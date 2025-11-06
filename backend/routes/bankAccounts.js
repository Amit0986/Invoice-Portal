// routes for bank accounts

const express = require('express');

const router = express.Router();
const bankAccountController = require('../controllers/bankAccountController');
const authenticateToken = require('../middleware/authenticateToken');

// Bank Account routes
router.post('/', authenticateToken, bankAccountController.createBankAccount);
router.get('/', authenticateToken, bankAccountController.getBankAccounts);
router.get('/:id', authenticateToken, bankAccountController.getBankAccountById);
router.put('/:id', authenticateToken, bankAccountController.updateBankAccount);
router.delete('/:id', authenticateToken, bankAccountController.deleteBankAccount);

module.exports = router;
