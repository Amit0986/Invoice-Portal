import React, { useState, useEffect } from 'react';
import AddPartyForm from './AddPartyForm';
import ConfirmationModal from './ConfirmationModal';
import { toast } from 'react-toastify';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const ClientList = () => {
  const [clients, setClients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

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
        } else {
            // Error handling during fetch
            toast.error('Failed to load client data.');
        }
      } catch (error) {
        console.error('Error fetching clients:', error);
        toast.error('Network error while fetching clients.');
      }
    };
    fetchClients();
  }, []);

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingClient(null);
    
    // Refresh the list after adding or editing a client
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
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setShowModal(true);
  };

  const handleDeleteClick = (clientId) => {
    setDeleteId(clientId);
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    setShowConfirmModal(false);
    const clientId = deleteId;
    setDeleteId(null);

    const token = localStorage.getItem('token');
    if (!token) {
      // 2. Toastify call
      toast.error('Please login first');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/auth/client/${clientId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setClients(clients.filter(client => client.id !== clientId));
        // 2. Toastify call for success
        toast.success('Party deleted successfully');
      } else {
        // 2. Toastify call for API failure
        toast.error('Failed to delete client');
      }
    } catch (error) {
      console.error('Error deleting client:', error);
      // 2. Toastify call for network failure
      toast.error('Error deleting client');
    }
  };

  return (
    <Box sx={{ padding: 3, maxWidth: '100%', margin: '0 auto', backgroundColor: '#f9fafb', borderRadius: 3, boxShadow: 2, minHeight: '100vh' }}>
      <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ fontWeight: 700, color: '#333', letterSpacing: 1 }}>
        Client List
      </Typography>

      <Button
        variant="contained"
        color="primary"
        onClick={() => { setEditingClient(null); setShowModal(true); }}
        sx={{ mb: 3, fontSize: '1.1rem', fontWeight: 600 }}
      >
        Add New Client
      </Button>

      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#c9c9c994' }}>
              <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Party Name</TableCell>
              <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Email</TableCell>
              <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Phone</TableCell>
              <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Address</TableCell>
              <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>PAN</TableCell>
              <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>GST</TableCell>
              <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4, color: '#666', border: '1px solid #ddd' }}>
                  No clients found.
                </TableCell>
              </TableRow>
            ) : (
              clients.map((client) => (
                <TableRow key={client.id} hover>
                  <TableCell sx={{ fontWeight: 600, color: '#222', border: '1px solid #ddd' }}>{client.party_name}</TableCell>
                  <TableCell sx={{ border: '1px solid #ddd' }}>{client.party_email}</TableCell>
                  <TableCell sx={{ border: '1px solid #ddd' }}>{client.phone}</TableCell>
                  <TableCell sx={{ border: '1px solid #ddd' }}>{client.address}</TableCell>
                  <TableCell sx={{ border: '1px solid #ddd' }}>{client.pan}</TableCell>
                  <TableCell sx={{ border: '1px solid #ddd' }}>{client.gst}</TableCell>
                  <TableCell sx={{ border: '1px solid #ddd' }}>
                    <IconButton
                      onClick={() => handleEdit(client)}
                      sx={{
                        mr: 1,
                        color: '#3498db',
                        '&:hover': {
                          backgroundColor: 'rgba(52, 152, 219, 0.1)',
                          transform: 'scale(1.1)',
                        },
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDeleteClick(client.id)}
                      sx={{
                        color: '#e74c3c',
                        '&:hover': {
                          backgroundColor: 'rgba(231, 76, 60, 0.1)',
                          transform: 'scale(1.1)',
                        },
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {showModal && <AddPartyForm onClose={handleCloseModal} client={editingClient} />}
      {showConfirmModal && (
        <ConfirmationModal
          message="Are you sure you want to delete this client?"
          onConfirm={handleConfirmDelete}
          onCancel={() => setShowConfirmModal(false)}
        />
      )}
    </Box>
  );
};

export default ClientList;