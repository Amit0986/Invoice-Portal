const bankAccountModel = require('../models/bankAccountModel');
const asyncHandler = require('express-async-handler');

/**
 * @desc Create a new bank account
 * @route POST /api/bank-accounts
 * @access Private
 */
const createBankAccount = asyncHandler(async (req, res) => {
    const {
        accountName,
        accountNumber,
        reEnterAccountNumber,
        ifscCode,
        bankBranchName
    } = req.body;

    const userId = req.user.id;

    if (
        !accountName || accountName.trim() === '' ||
        !accountNumber || accountNumber.trim() === '' ||
        !reEnterAccountNumber || reEnterAccountNumber.trim() === '' ||
        !ifscCode || ifscCode.trim() === '' ||
        !bankBranchName || bankBranchName.trim() === ''
    ) {
        res.status(400);
        throw new Error('Please provide all required fields: accountName, accountNumber, reEnterAccountNumber, ifscCode, bankBranchName.');
    }

    if (accountNumber !== reEnterAccountNumber) {
        res.status(400);
        throw new Error('Account number and re-entered account number do not match.');
    }

    try {
        const newBankAccount = await bankAccountModel.create({
            userId,
            accountName,
            accountNumber,
            reEnterAccountNumber,
            ifscCode,
            bankBranchName
        });

        res.status(201).json(newBankAccount);
    } catch (error) {
        if (error.message === 'Bank account with this account number already exists.') {
            res.status(409);
            throw new Error('Bank account with this account number already exists.');
        }
        throw error;
    }
});

/**
 * @desc Get all bank accounts for the authenticated user
 * @route GET /api/bank-accounts
 * @access Private
 */
const getBankAccounts = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }

    const userId = req.user.id;
    const bankAccounts = await bankAccountModel.findByUserId(userId);

    res.json(bankAccounts);
});

/**
 * @desc Get a single bank account by ID
 * @route GET /api/bank-accounts/:id
 * @access Private
 */
const getBankAccountById = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }

    const userId = req.user.id;
    const bankAccountId = parseInt(req.params.id);

    const bankAccount = await bankAccountModel.findById(bankAccountId);

    if (!bankAccount) {
        res.status(404);
        throw new Error('Bank account not found');
    }

    if (bankAccount.user_id !== userId) {
        res.status(403);
        throw new Error('Not authorized to view this bank account.');
    }

    res.json(bankAccount);
});

/**
 * @desc Update an existing bank account
 * @route PUT /api/bank-accounts/:id
 * @access Private
 */
const updateBankAccount = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }
    const userId = req.user.id;
    const bankAccountId = parseInt(req.params.id);

    const {
        accountName,
        accountNumber,
        reEnterAccountNumber,
        ifscCode,
        bankBranchName
    } = req.body;

    const bankAccount = await bankAccountModel.findById(bankAccountId);

    if (!bankAccount) {
        res.status(404);
        throw new Error('Bank account not found');
    }

    if (bankAccount.user_id !== userId) {
        res.status(403);
        throw new Error('Not authorized to update this bank account.');
    }

    if (accountNumber !== reEnterAccountNumber) {
        res.status(400);
        throw new Error('Account number and re-entered account number do not match.');
    }

    const updatedBankAccount = await bankAccountModel.updateById(bankAccountId, {
        accountName,
        accountNumber,
        reEnterAccountNumber,
        ifscCode,
        bankBranchName
    });

    res.json(updatedBankAccount);
});

/**
 * @desc Delete a bank account
 * @route DELETE /api/bank-accounts/:id
 * @access Private
 */
const deleteBankAccount = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }
    const userId = req.user.id;
    const bankAccountId = parseInt(req.params.id);

    const bankAccount = await bankAccountModel.findById(bankAccountId);

    if (!bankAccount) {
        res.status(404);
        throw new Error('Bank account not found');
    }

    if (bankAccount.user_id !== userId) {
        res.status(403);
        throw new Error('Not authorized to delete this bank account.');
    }

    await bankAccountModel.deleteById(bankAccountId);
    res.json({ id: bankAccountId, message: 'Bank account deleted successfully' });
});

module.exports = { createBankAccount, getBankAccounts, getBankAccountById, updateBankAccount, deleteBankAccount };
