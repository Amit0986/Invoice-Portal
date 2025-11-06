import React, { useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  Box,
} from '@mui/material';

const AddPartyForm = ({ onClose, client }) => {
  const [partyName, setPartyName] = useState(client ? client.party_name : '');
  const [partyEmail, setPartyEmail] = useState(client ? client.party_email : '');
  const [phone, setPhone] = useState(client ? client.phone : '');
  const [address, setAddress] = useState(client ? client.address : '');
  const [gst, setGst] = useState(client ? client.gst : '');
  const [pan, setPan] = useState(client ? client.pan : '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login first');
        return;
      }
      const url = client ? `http://localhost:5000/api/auth/client/${client.id}` : 'http://localhost:5000/api/auth/client';
      const method = client ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          partyName,
          partyEmail,
          phone,
          address,
          gst,
          pan,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        toast.success(`Party ${client ? 'updated' : 'added'} successfully`);
        onClose(client ? null : data.party);
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to save party');
      }
    } catch (error) {
      console.error('Error saving party:', error);
      toast.error('Error saving party');
    }
  };

  return (
    <Dialog open={true} onClose={onClose} maxWidth="sm" fullWidth sx={{ '& .MuiDialog-paper': { width: '95%', maxWidth: '500px' } }}>
      <DialogTitle>
        <Typography variant="h5" component="div" sx={{
          fontWeight: 'bold', textAlign: 'center',
          color: '#007bff',
          fontSize: '1.7rem'
        }}>
          {client ? 'Edit Party' : 'Add Party'}
        </Typography>
      </DialogTitle>
      <DialogContent>
        
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex',  marginTop: '24px', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Party Name"
            type="text"
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            required
            fullWidth
            variant="outlined"
            size="small"
          />
          <TextField
            label="Party Email"
            type="email"
            value={partyEmail}
            onChange={(e) => setPartyEmail(e.target.value)}
            required
            fullWidth
            variant="outlined"
            size="small"
          />
          <TextField
            label="Phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            fullWidth
            variant="outlined"
            size="small"
          />
          <TextField
            label="Address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            fullWidth
            variant="outlined"
            // helperText="(optional)"
            size="small"
          />
          <TextField
            label="GST"
            type="text"
            value={gst}
            onChange={(e) => setGst(e.target.value)}
            fullWidth
            variant="outlined"
            // helperText="(optional)"
            size="small"
          />
          <TextField
            label="PAN"
            type="text"
            value={pan}
            onChange={(e) => setPan(e.target.value)}
            fullWidth
            variant="outlined"
            // helperText="(optional)"
            size="small"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          {client ? 'Update' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddPartyForm;




