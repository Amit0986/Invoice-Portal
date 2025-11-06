
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import {
  Modal,
  Box,
  TextField,
  Button,
  Typography,
  IconButton,
} from '@mui/material';
import { Close } from '@mui/icons-material';

const BankAccountModal = ({ onClose, onSave, editingAccount }) => {
    const [bankAccount, setBankAccount] = useState({
        accountName: editingAccount ? editingAccount.account_name : '',
        accountNumber: editingAccount ? editingAccount.account_number : '',
        reEnterAccountNumber: editingAccount ? editingAccount.account_number : '',
        ifscCode: editingAccount ? editingAccount.ifsc_code : '',
        reEnterIfscCode: editingAccount ? editingAccount.ifsc_code : '',
        bankBranchName: editingAccount ? editingAccount.bank_branch_name : ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setBankAccount({ ...bankAccount, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Basic validation
        if (!bankAccount.accountName || !bankAccount.accountNumber || !bankAccount.reEnterAccountNumber || !bankAccount.ifscCode || !bankAccount.reEnterIfscCode || !bankAccount.bankBranchName) {
            toast.error('Please fill in all required fields.');
            return;
        }
        const accountNumberDigits = bankAccount.accountNumber.replace(/\D/g, '');
        const reEnterDigits = bankAccount.reEnterAccountNumber.replace(/\D/g, '');
        if (accountNumberDigits !== reEnterDigits) {
            toast.error('Account numbers do not match.');
            return;
        }
        if (bankAccount.ifscCode !== bankAccount.reEnterIfscCode) {
            toast.error('IFSC codes do not match.');
            return;
        }

        // Send data to backend
        const token = localStorage.getItem('token');
        const method = editingAccount ? 'PUT' : 'POST';
        const url = editingAccount ? `http://localhost:5000/api/bank-accounts/${editingAccount.id}` : 'http://localhost:5000/api/bank-accounts';
        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(bankAccount),
            });

            if (response.ok) {
                const updatedBankAccount = await response.json();
                onSave(updatedBankAccount);
                toast.success(`Bank account ${editingAccount ? 'updated' : 'added'} successfully!`);
            } else {
                const errorData = await response.json();
                toast.error(`Error: ${errorData.message || `Failed to ${editingAccount ? 'update' : 'add'} bank account`}`);
            }
        } catch (error) { 
            console.error(`Error ${editingAccount ? 'updating' : 'adding'} bank account:`, error);
            toast.error(`Network error while ${editingAccount ? 'updating' : 'adding'} bank account.`);
        }
    };

    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: { xs: '95%', sm: '80%', md: '70%', lg: 600 },
        bgcolor: 'background.paper',
        boxShadow: 24,
        p: { xs: 2, sm: 3, md: 4 },
        borderRadius: 2,
        maxHeight: '90vh',
        overflow: 'auto',
    };

    return (
        <Modal
            open={true}
            onClose={onClose}
            aria-labelledby="bank-account-modal-title"
            aria-describedby="bank-account-modal-description"
        >
            <Box sx={style}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography id="bank-account-modal-title" variant="h6" component="h2">
                        {editingAccount ? 'Edit Bank Account' : 'Add Bank Account'}
                    </Typography>
                    <IconButton onClick={onClose}>
                        <Close />
                    </IconButton>
                </Box>
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                    <TextField
                        fullWidth
                        label="Account Name"
                        name="accountName"
                        value={bankAccount.accountName}
                        onChange={handleChange}
                        placeholder="Enter account name"
                        required
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Bank Account Number"
                        name="accountNumber"
                        value={bankAccount.accountNumber}
                        onChange={handleChange}
                        placeholder="Enter bank account number"
                        required
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Re-Enter Bank Account Number"
                        name="reEnterAccountNumber"
                        value={bankAccount.reEnterAccountNumber}
                        onChange={handleChange}
                        placeholder="Re-enter bank account number"
                        required
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="IFSC Code"
                        name="ifscCode"
                        value={bankAccount.ifscCode}
                        onChange={handleChange}
                        placeholder="Enter IFSC code"
                        required
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Re-Enter IFSC Code"
                        name="reEnterIfscCode"
                        value={bankAccount.reEnterIfscCode}
                        onChange={handleChange}
                        placeholder="Re-enter IFSC code"
                        required
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Bank & Branch Name"
                        name="bankBranchName"
                        value={bankAccount.bankBranchName}
                        onChange={handleChange}
                        placeholder="Enter bank and branch name"
                        required
                        margin="normal"
                    />
                    <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
                        <Button type="button" onClick={onClose} variant="outlined">
                            Cancel
                        </Button>
                        <Button type="submit" variant="contained">
                            Save
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
};

export default BankAccountModal;
