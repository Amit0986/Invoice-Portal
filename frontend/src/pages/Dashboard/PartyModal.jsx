import React, { useState, useEffect } from 'react';
import AddPartyForm from './AddPartyForm';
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
import { Close, Add } from '@mui/icons-material';
const PartyModal = ({ onClose, onSelect = () => {} }) => {
  const [clients, setClients] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    const fetchClients = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const response = await fetch('http://localhost:5000/api/auth/client', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setClients(data.parties);
        }
      } catch (error) {
        console.error('Error fetching clients:', error);
      }
    };
    fetchClients();
  }, []);

  const handleAddClose = (newParty) => {
    setShowAddForm(false);
    if (newParty) {
      // New party added, select it and close modal
      onSelect(newParty);
    } else {
      // Refresh the list after editing or canceling
      const fetchClients = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
          const response = await fetch('http://localhost:5000/api/auth/client', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.ok) {
            const data = await response.json();
            setClients(data.parties);
          }
        } catch (error) {
          console.error('Error fetching clients:', error);
        }
      };
      fetchClients();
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
        aria-labelledby="party-modal-title"
        aria-describedby="party-modal-description"
      >
        <Box sx={style}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography sx={{color: '#007bff',fontSize: '1.7rem'}} id="party-modal-title" variant="h6" component="h2">
              Client List
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowAddForm(true)}
              >
                Add Party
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
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      No clients found.
                    </TableCell>
                  </TableRow>
                ) : (
                  clients.map((client) => (
                    <TableRow
                      key={client.id}
                      onClick={() => { onSelect(client); onClose(); }}
                      sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{client.party_name}</TableCell>
                      <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{client.party_email}</TableCell>
                      <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{client.phone}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Modal>
      {showAddForm && <AddPartyForm onClose={handleAddClose} />}
    </>
  );
};

export default PartyModal;
