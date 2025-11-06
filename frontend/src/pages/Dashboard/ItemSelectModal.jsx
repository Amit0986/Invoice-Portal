import React, { useState } from 'react';
import { toast } from 'react-toastify';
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
  TextField,
} from '@mui/material';
import { Close, Add } from '@mui/icons-material';

const ItemSelectModal = ({ onClose, onSelect, onCreateNew, availableItems }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleItemSelect = (item) => {
        // Calculate discountDisplayString for consistency with edited items
        const baseP = parseFloat(item.base_price) || 0;
        const discountStr = item.discount || '';
        let discountValue = 0;
        let discountDisplayString = '0.00%';

        if (discountStr.endsWith('%')) {
            const percent = parseFloat(discountStr) || 0;
            discountValue = (baseP * percent) / 100;
            discountDisplayString = `${percent.toFixed(2)}%`;
        } else {
            discountValue = parseFloat(discountStr) || 0;
            const percent = baseP > 0 ? (discountValue / baseP) * 100 : 0;
            discountDisplayString = `${percent.toFixed(2)}%`;
        }

        const itemForInvoice = {
            id: item.id || item._id,
            serviceType: item.service_name,
            duration: item.duration,
            basePrice: item.base_price,
            gstRate: item.gst_rate,
            discountDisplay: discountDisplayString,
            priceAfterDiscount: item.price_after_discount,
            gstAmount: item.gst_amount,
            finalPriceWithGst: item.final_price_with_gst,
            sac_code: item.sac_code,
            description: item.description,
            // Include other necessary fields
        };
        onSelect(itemForInvoice);
        onClose();
        toast.success(`Item '${item.service_name}' added to invoice.`);
    };

    const filteredItems = availableItems.filter(item =>
        item.service_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: { xs: '95%', sm: '90%', md: '85%', lg: 900 },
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
            aria-labelledby="item-select-modal-title"
            aria-describedby="item-select-modal-description"
        >
            <Box sx={style}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography sx={{color: '#007bff',fontSize: '1.7rem'}} id="item-select-modal-title" variant="h6" component="h2">
                        Select Existing Item
                    </Typography>
                    <IconButton onClick={onClose}>
                        <Close />
                    </IconButton>
                </Box>
                <Box display="flex" gap={2} mb={2}>
                    <TextField
                        fullWidth
                        label="Search items by service type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        variant="outlined"
                    />
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={onCreateNew}
                        sx={{ bgcolor: '#db631a', '&:hover': { bgcolor: '#b85115' } }}
                    >
                        Create New Item
                    </Button>
                </Box>
                <TableContainer component={Paper} sx={{ maxHeight: 400, overflow: 'auto' }}>
                    <Table>
                        <TableHead>
                                       <TableRow sx={{ backgroundColor: '#c9c9c994' }}>

                                <TableCell>Service Type</TableCell>
                                <TableCell>Duration</TableCell>
                                <TableCell>HSN/SAC</TableCell>
                                <TableCell>Base Price</TableCell>
                                <TableCell>GST Rate</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredItems && filteredItems.length > 0 ? (
                                filteredItems.map((item) => (
                                    <TableRow
                                        key={item.id || item._id}
                                        onClick={() => handleItemSelect(item)}
                                        sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                                    >
                                        <TableCell sx={{  color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{item.service_name}</TableCell>
                                        <TableCell sx={{ fontWeight: 'normal', color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{item.duration}</TableCell>
                                        <TableCell sx={{ fontWeight: 'normal', color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{item.sac_code || '-'}</TableCell>
                                        <TableCell sx={{ fontWeight: 'normal', color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>₹{parseFloat(item.base_price || item.price).toFixed(2)}</TableCell>
                                        <TableCell sx={{ fontWeight: 'normal', color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{parseFloat(item.gst_rate) || '0'}%</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">
                                        No saved items match your search.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Modal>
    );
};

export default ItemSelectModal;