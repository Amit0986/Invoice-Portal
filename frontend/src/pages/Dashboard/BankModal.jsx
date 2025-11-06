import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import BankAccountModal from './BankAccountForm';
import {
  Modal,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Typography,
} from '@mui/material';
import { Close, Edit, Delete, Add } from '@mui/icons-material';

const BankModal = ({ onClose, onSelect }) => {
  const [bankAccount, setBankAccount] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);

  useEffect(() => {
    const fetchBankAccounts = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const response = await fetch('http://localhost:5000/api/bank-accounts', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setBankAccount(data);
        }
      } catch (error) {
        console.error('Error fetching bank accounts:', error);
      }
    };
    fetchBankAccounts();
  }, []);

  const handleAddClose = (newBankAccount) => {
    setShowAddForm(false);
    setEditingAccount(null);
    if (newBankAccount) {
      // New bank account added, select it and close modal
      onSelect(newBankAccount);
    } else {
      // Refresh the list after editing or canceling
      const fetchBankAccounts = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
          const response = await fetch('http://localhost:5000/api/bank-accounts', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.ok) {
            const data = await response.json();
            setBankAccount(data);
          }
        } catch (error) {
          console.error('Error fetching bank accounts:', error);
        }
      };
      fetchBankAccounts();
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setShowAddForm(true);
  };

  const handleDelete = async (accountId) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`http://localhost:5000/api/bank-accounts/${accountId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        toast.success('Bank account deleted successfully!');
        setBankAccount(prev => prev.filter(account => account.id !== accountId));
      } else {
        toast.error('Failed to delete bank account.');
      }
    } catch (error) {
      console.error('Error deleting bank account:', error);
      toast.error('Network error while deleting bank account.');
    }
  };






  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: { xs: '95%', sm: '90%', md: '80%', lg: 800 },
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: { xs: 2, sm: 3, md: 4 },
    borderRadius: 2,
    maxHeight: '90vh',
    overflow: 'auto',
  };

  return (
    <>
      <Modal
        open={true}
        onClose={onClose}
        aria-labelledby="bank-modal-title"
        aria-describedby="bank-modal-description"
      >
        <Box sx={style}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography sx={{color: '#007bff',fontSize: '1.7rem'}} id="bank-modal-title" variant="h6" component="h2">
              Account List
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowAddForm(true)}
              >
                Add Bank Account
              </Button>
              <IconButton onClick={onClose}>
                <Close />
              </IconButton>
            </Box>
          </Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                       <TableRow sx={{ backgroundColor: '#c9c9c994' }}>
                
                  <TableCell>Name</TableCell>
                  <TableCell>Account Number</TableCell>
                  <TableCell>Bank Name</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bankAccount.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No Accounts found.
                    </TableCell>
                  </TableRow>
                ) : (
                  bankAccount.map((account) => (
                    <TableRow
                      key={account.id}
                      onClick={() => { onSelect(account); onClose(); }}
                      sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{account.account_name}</TableCell>
                      <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{account.account_number}</TableCell>
                      <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{account.bank_branch_name}</TableCell>
                      <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>
                        <IconButton
                          onClick={(e) => { e.stopPropagation(); handleEdit(account); }}
                          color="primary"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          onClick={(e) => { e.stopPropagation(); handleDelete(account.id); }}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Modal>
      {showAddForm && <BankAccountModal onClose={() => setShowAddForm(false)} onSave={handleAddClose} editingAccount={editingAccount} />}
    </>
  );
};

export default BankModal;

