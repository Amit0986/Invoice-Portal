import React, { useState, useEffect } from 'react';
import AddItemsForm from './AddItemsForm';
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

const ItemList = () => {
    const [items, setItems] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const response = await fetch('http://localhost:5000/api/items', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setItems(data);
            }
        } catch (error) {
            console.error('Error fetching items:', error);
            toast.error('Failed to load item list.');
        }
    };

    // Handler to update local state after item is added or edited
    const handleItemAction = (updatedItem) => {
        if (editingItem) {
            // Update mode: Replace the old item with the new one
            setItems(prevItems => prevItems.map(item => item.id === updatedItem.id ? updatedItem : item));
            // toast.success('Item updated successfully');
        } else {
            // Create mode: Add the new item to the list
            setItems(prevItems => [updatedItem, ...prevItems]);
            // toast.success('Item added successfully');
        }
        setShowModal(false);
        setEditingItem(null);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingItem(null);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setShowModal(true);
    };

    const handleDeleteClick = (itemId) => {
        setDeleteId(itemId);
        setShowConfirmModal(true);
    };

    const handleConfirmDelete = async () => {
        setShowConfirmModal(false);
        const itemId = deleteId;
        setDeleteId(null);

        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please login first');
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/items/${itemId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                setItems(items.filter(item => item.id !== itemId));
                toast.success('Item deleted successfully');
            } else {
                const errData = await response.json().catch(() => ({ message: 'Failed to delete item.' }));
                toast.error(`Failed to delete item: ${errData.message || response.statusText}`);
            }
        } catch (error) {
            console.error('Error deleting item:', error);
            toast.error('Error deleting item');
        }
    };


    return (
        <Box sx={{ padding: 3, maxWidth: '100%', margin: '0 auto', backgroundColor: '#f9fafb', borderRadius: 3, boxShadow: 2, minHeight: '100vh' }}>
            <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ fontWeight: 700, color: '#333', letterSpacing: 1 }}>
                Item List
            </Typography>

            <Button
                variant="contained"
                color="primary"
                onClick={() => { setEditingItem(null); setShowModal(true); }}
                sx={{ mb: 3, fontSize: '1.1rem', fontWeight: 600 }}
            >
                Add New Item
            </Button>

            <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: '#c9c9c994' }}>
                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Service Type</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Duration</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>HSN/SAC</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Price</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>GST Rate</TableCell>

                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Discount</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Final Price</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Action</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9} align="center" sx={{ py: 4, color: '#666', border: '1px solid #ddd' }}>
                                    No items found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((item) => (
                                <TableRow key={item.id} hover>
                                    <TableCell sx={{ fontWeight: 600, color: '#222', border: '1px solid #ddd' }}>{item.service_name || 'N/A'}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>{item.duration || 'N/A'}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>{item.sac_code || '-'}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>₹{parseFloat(item.price || 0).toFixed(2)}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>{parseFloat(item.gst_rate || 0)}%</TableCell>

                                    <TableCell sx={{ border: '1px solid #ddd' }}>{item.discount || '0'}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>₹{item.final_price_with_gst}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>
                                        <IconButton
                                            onClick={() => handleEdit(item)}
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
                                            onClick={() => handleDeleteClick(item.id)}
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

            {showModal && (
                <AddItemsForm
                    onClose={handleCloseModal}
                    onItemAction={handleItemAction}
                    itemToEdit={editingItem}
                />
            )}
            {showConfirmModal && (
                <ConfirmationModal
                    message="Are you sure you want to delete this item?"
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setShowConfirmModal(false)}
                />
            )}
        </Box>
    );
};

export default ItemList;