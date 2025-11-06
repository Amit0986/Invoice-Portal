import React, { useEffect, useState, useContext } from 'react';
import { toast } from 'react-toastify';
import PartyModal from './PartyModal.jsx';
import AddItemsForm from './AddItemsForm.jsx';
import ItemSelectModal from './ItemSelectModal.jsx';
import BankModal from './BankModal.jsx';
import SignatureModal from './SignatureModal.jsx';
import { UserProfileContext } from '../../context/UserProfileContext';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableFooter,
    Paper,
    Avatar,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Divider,
    IconButton,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';


// styles for the table
const tableHeaderStyle = { padding: '12px', borderBottom: '2px solid #dee2e6', textAlign: 'left', fontSize: '14px' };
const tableCellStyle = { padding: '8px 12px', borderBottom: '1px solid #dee2e6', fontSize: '14px' };
const tableFooterStyle = { padding: '12px', borderTop: '2px solid #dee2e6' };

const CreateInvoice = () => {
    const { userProfile } = useContext(UserProfileContext);
    const navigate = useNavigate();
    const [showPartyModal, setShowPartyModal] = useState(false);
    const [showBankModal, setShowBankModal] = useState(false);
    const [showSignatureModal, setShowSignatureModal] = useState(false);

    const [showItemSelectModal, setShowItemSelectModal] = useState(false);
    const [showAddItemsForm, setShowAddItemsForm] = useState(false);
    const [showBankAccountModal, setShowBankAccountModal] = useState(false);

    const [selectedParty, setSelectedParty] = useState(null);
    const [selectedBankAccount, setSelectedBankAccount] = useState(null);
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);

    // State to hold the item master list
    const [itemToEditInDB, setItemToEditInDB] = useState(null);

    // State for terms and conditions
    const [showTermsTextarea, setShowTermsTextarea] = useState(false);
    const [termsText, setTermsText] = useState('');

    // State for bank account
    const [bankAccount, setBankAccount] = useState({
        accountName: '',
        accountNumber: '',
        reEnterAccountNumber: '',
        ifscCode: '',
        bankBranchName: ''
    });

    // State for amount received
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [amountReceived, setAmountReceived] = useState('');

    // State for signature
    const [signature, setSignature] = useState(null);
    const [showSignatureOverlay, setShowSignatureOverlay] = useState(false);

    // State for invoice details
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [invoiceDate, setInvoiceDate] = useState('');
    const [paymentTerms, setPaymentTerms] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [isAutoCalculating, setIsAutoCalculating] = useState(false);
    const [nextInvoiceNumber, setNextInvoiceNumber] = useState(1);

    // State for theme settings
    const [selectedTheme, setSelectedTheme] = useState('simple-elegant-bw');
    const [customColors, setCustomColors] = useState({ primary: 'rgba(0, 123, 255, 1)' });
    const [customFont, setCustomFont] = useState('Arial, sans-serif');

    // Fetch theme settings and next invoice number on component mount
    useEffect(() => {
        const fetchThemeSettings = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await fetch('http://localhost:5000/api/auth/user/theme', {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    if (response.ok) {
                        const data = await response.json();
                        setSelectedTheme(data.selectedTheme || 'simple-elegant-bw');
                        setCustomColors(data.customColors || { primary: 'rgba(0, 123, 255, 1)' });
                        setCustomFont(data.customFont || 'Arial, sans-serif');
                    }
                } catch (error) {
                    console.error('Error fetching theme settings:', error);
                }
            }
        };

        const fetchNextInvoiceNumber = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await fetch('http://localhost:5000/api/invoices/next-number', {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    if (response.ok) {
                        const data = await response.json();
                        setNextInvoiceNumber(data.nextInvoiceNumber);
                        if (!invoiceNumber) {
                            setInvoiceNumber(data.nextInvoiceNumber.toString());
                        }
                    }
                } catch (error) {
                    console.error('Error fetching next invoice number:', error);
                }
            }
        };

        fetchThemeSettings();
        fetchNextInvoiceNumber();
    }, []);

    // Function to calculate due date
    const calculateDueDate = (invoiceDate, days) => {
        if (!invoiceDate || !days || isNaN(days)) return '';
        const date = new Date(invoiceDate);
        date.setDate(date.getDate() + parseInt(days));
        return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    };

    // Function to calculate payment terms from due date
    const calculatePaymentTerms = (invoiceDate, dueDate) => {
        if (!invoiceDate || !dueDate) return '';
        const start = new Date(invoiceDate);
        const end = new Date(dueDate);
        const diffTime = end - start;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays.toString() : '';
    };

    // Effect to auto-calculate due date when invoice date changes (if payment terms exist)
    useEffect(() => {
        if (invoiceDate && paymentTerms && !isAutoCalculating) {
            const newDueDate = calculateDueDate(invoiceDate, paymentTerms);
            setDueDate(newDueDate);
            setIsAutoCalculating(true);
        }
    }, [invoiceDate, paymentTerms, isAutoCalculating]);

    const fetchAvailableItems = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication failed. Please log in.');
            return;
        }
        try {
            const response = await fetch('http://localhost:5000/api/items', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setAvailableItems(data.items || data);
            } else {
                toast.error('Failed to load available items.');
            }
        } catch (error) {
            console.error('Error fetching items:', error);
            toast.error('Network error while fetching items.');
        }
    };


    useEffect(() => {
        fetchAvailableItems();
    }, []);

    if (!userProfile) {
        return <div>Loading user details...</div>;
    }


    const handleAddItem = (newItem) => {


        const standardizeItemForInvoice = (item) => {


            const getNumericValue = (key) => parseFloat(item[key]) || 0;


            const serviceType = item.service_name || item.serviceType || item.service_type || 'N/A';
            const duration = item.duration || '-';


            const basePrice = parseFloat(item.basePrice || item.base_price) || 0;
            const priceAfterDiscount = parseFloat(item.priceAfterDiscount || item.price_after_discount) || 0;
            const gstAmount = parseFloat(item.gstAmount || item.gst_amount) || 0;
            const finalPriceWithGst = parseFloat(item.finalPriceWithGst || item.final_price_with_gst) || 0;
            const gstRate = parseFloat(item.gstRate || item.gst_rate || 0);
            const discountDisplay = item.discountDisplay || item.discount || '0%';

            return {

                _id: item._id || item.id,
                id: item.id || item._id,


                serviceType: serviceType,
                service_name: serviceType,
                duration: duration,
                sac_code: item.sacCode || item.sac_code || '',
                description: item.description || '',

                basePrice: basePrice.toFixed(2),
                discountDisplay: discountDisplay,
                priceAfterDiscount: priceAfterDiscount.toFixed(2),
                gstAmount: gstAmount.toFixed(2),
                gstRate: gstRate,
                finalPriceWithGst: finalPriceWithGst.toFixed(2),

                ...item
            };
        };

        if (itemToEditInDB) {

            const updatedInvoiceItem = standardizeItemForInvoice(newItem);

            const editedId = updatedInvoiceItem._id || updatedInvoiceItem.id;

            setInvoiceItems(prevItems => prevItems.map(invoiceItem => {
                const invoiceItemId = invoiceItem._id || invoiceItem.id;

                if (invoiceItemId === editedId) {

                    return updatedInvoiceItem;
                }
                return invoiceItem;
            }));

            setItemToEditInDB(null); // Clear the edit state

        } else {

            const newInvoiceItem = standardizeItemForInvoice(newItem);
            setInvoiceItems(prevItems => [...prevItems, newInvoiceItem]);
        }

        setShowAddItemsForm(false);
        setShowItemSelectModal(false);
        fetchAvailableItems();
    };

    const handleRemoveItem = (indexToRemove) => {
        setInvoiceItems(prevItems => prevItems.filter((_, index) => index !== indexToRemove));
        toast.info('Item removed from invoice.');
    };



    const calculateTotal = (items) => {
        return items.reduce((total, item) => total + parseFloat(item.finalPriceWithGst), 0).toFixed(2);
    };

    const calculateSubtotal = (items) => {
        return items.reduce((total, item) => total + parseFloat(item.basePrice), 0).toFixed(2);
    };

    const calculateTotalGST = (items) => {
        return items.reduce((total, item) => total + parseFloat(item.gstAmount), 0).toFixed(2);
    };

    const calculateTotalDiscount = (items) => {
        return items.reduce((total, item) => {
            const base = parseFloat(item.basePrice);
            const afterDiscount = parseFloat(item.priceAfterDiscount);
            return total + (base - afterDiscount);
        }, 0).toFixed(2);
    };

    // Function to convert number to words (Indian format)
    const numberToWords = (num) => {
        const a = [
            '', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ',
            'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '
        ];
        const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

        const regex = /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/;
        const getLT20 = (n) => a[Number(n)];
        const get20plus = (n) => b[n[0]] + ' ' + a[n[1]];

        if ((num = num.toString()).length > 12) return 'overflow';
        num = ('000000000000' + num).substr(-12);
        let n = num.match(regex);
        if (!n) return;
        let str = '';
        str += (n[1] != 0) ? (getLT20(n[1]) || get20plus(n[1])) + 'arab ' : '';
        str += (n[2] != 0) ? (getLT20(n[2]) || get20plus(n[2])) + 'crore ' : '';
        str += (n[3] != 0) ? (getLT20(n[3]) || get20plus(n[3])) + 'lakh ' : '';
        str += (n[4] != 0) ? (getLT20(n[4]) || get20plus(n[4])) + 'thousand ' : '';
        str += (n[5] != 0) ? getLT20(n[5]) + 'hundred ' : '';
        str += (n[6] != 0) ? ((str != '') ? 'and ' : '') + (getLT20(n[6]) || get20plus(n[6])) : '';
        return str.trim() + ' only';
    };


    const handleAddItemsClick = () => {
        setItemToEditInDB(null);
        setShowItemSelectModal(true);
    };

    const handleOpenAddItemsForm = () => {
        setShowItemSelectModal(false);
        setShowAddItemsForm(true);
        setItemToEditInDB(null);
    };

    const handleEditItem = (itemToEdit) => {

        const masterItem = availableItems.find(item =>
            (item.id || item._id) === (itemToEdit.id || itemToEdit._id)
        );

        if (masterItem) {

            setItemToEditInDB(masterItem);
            setShowAddItemsForm(true);
        } else {

            toast.error("Master item details not found for editing.");
        }
    };

    const handleSaveInvoice = async () => {
        // Validation
        if (!selectedParty) {
            toast.error('Please select a party.');
            return;
        }
        if (invoiceItems.length === 0) {
            toast.error('Please add at least one item.');
            return;
        }
        if (!invoiceNumber.trim()) {
            toast.error('Please enter an invoice number.');
            return;
        }
        if (!invoiceDate) {
            toast.error('Please select an invoice date.');
            return;
        }
        if (!selectedBankAccount) {
            toast.error('Please select a bank account.');
            return;
        }
        // Check if all items have valid HSN/SAC Code
        const hasInvalidItems = invoiceItems.some(item => !item.sac_code || item.sac_code.trim() === '');
        if (hasInvalidItems) {
            toast.error('All items must have a valid HSN/SAC Code. Please edit items without HSN/SAC Code.');
            return;
        }
        // if (!amountReceived || isNaN(amountReceived) || parseFloat(amountReceived) < 0) {
        //     toast.error('Please enter a valid amount received.');
        //     return;
        // }
        if (!signature) {
            toast.error('Please add a signature.');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication failed. Please log in.');
            return;
        }

        const totalAmount = parseFloat(calculateTotal(invoiceItems));
        const invoiceData = {
            invoiceNumber: invoiceNumber.trim(),
            invoiceDate,
            dueDate,
            paymentTerms: parseInt(paymentTerms) || 0,
            clientId: selectedParty.id,
            bankAccountId: selectedBankAccount?.id || null,
            invoiceItems: invoiceItems,
            terms: termsText,
            amountReceived: parseFloat(amountReceived) || 0,
            balanceAmount: parseFloat(calculateTotal(invoiceItems)) - (parseFloat(amountReceived) || 0),
            signature: signature || null,
            totalAmount: totalAmount,
            amountInWords: numberToWords(Math.floor(totalAmount)),
            subtotal: parseFloat(calculateSubtotal(invoiceItems)),
            totalGst: parseFloat(calculateTotalGST(invoiceItems)),
            totalDiscount: parseFloat(calculateTotalDiscount(invoiceItems)),
            paymentMethod: paymentMethod,
            selectedTheme,
            customColors,
            customFont
        };

        try {
            const response = await fetch('http://localhost:5000/api/invoices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(invoiceData),
            });

            if (response.ok) {
                const result = await response.json();
                toast.success('Invoice saved successfully!');
                navigate(`/dashboard/invoice-preview/${result.invoice.id}`); // Navigate to invoice preview after saving
            } else {
                const errorData = await response.json();
                toast.error(errorData.message || 'Failed to save invoice.');
            }
        } catch (error) {
            console.error('Error saving invoice:', error);
            toast.error('Network error while saving invoice.');
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderBottom: 2, borderColor: 'divider', padding: '6px 16px', fontSize: '1rem !important' }}>
                <Typography variant="h6" component="h6">
                    Create New Invoice
                </Typography>
                <Button variant="contained" color="primary" onClick={handleSaveInvoice}>
                    Save Invoice
                </Button>
            </Box>
            {/* --- BUSINESS DETAILS --- */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {userProfile.logo ? (
                                    <Avatar
                                        key={userProfile.logo}
                                        src={userProfile.logo.startsWith('/uploads') ? `http://localhost:5000${userProfile.logo}` : userProfile.logo}
                                        alt="Logo"
                                        sx={{ width: 100, height: 100 }}
                                    />
                                ) : (
                                    <Typography variant="body2" color="textSecondary">
                                        No logo uploaded
                                    </Typography>
                                )}
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <Typography variant="h6" gutterBottom>
                                <strong>Business Name :</strong> {userProfile.businessName}
                            </Typography>
                            <Grid container spacing={0.5}>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="body2">
                                        <strong>Email :</strong> {userProfile.businessEmail}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="body2">
                                        <strong>Phone :</strong> {userProfile.phone}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="body2">
                                        <strong>GST :</strong> {userProfile.gst || '-'}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="body2">
                                        <strong>PAN :</strong> {userProfile.pan || '-'}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="body2">
                                        <strong>Address :</strong> {userProfile.address}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="body2">
                                        <strong>Website :</strong> {userProfile.website || '-'}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>




            {/* --- BILL TO SECTION --- */}


            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderBottom: 2, borderColor: 'divider', padding: '6px 16px', fontSize: '1rem !important' }}>
                <Typography variant="h6" component="h2">
                    Bill To
                </Typography>
                {selectedParty && (
                    <Button variant="outlined" onClick={() => setShowPartyModal(true)}>
                        Change Party
                    </Button>
                )}
            </Box>


            <Card sx={{ mb: 3 }}>
                <CardContent>
                    {/* <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>

                    </Box> */}
                    {/* <Divider sx={{ my: 2 }} /> */}
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            {selectedParty ? (
                                <Box>
                                    <Typography variant="h6" gutterBottom>
                                        <strong>Party Name :</strong> {selectedParty.party_name}
                                    </Typography>
                                    <Grid container spacing={0.5}>
                                        <Grid size={{ xs: 6 }}>
                                            <Typography variant="body2">
                                                <strong>Email :</strong> {selectedParty.party_email}
                                            </Typography>
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Typography variant="body2">
                                                <strong>Phone :</strong> {selectedParty.phone}
                                            </Typography>
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Typography variant="body2">
                                                <strong>GST :</strong> {selectedParty.gst || '-'}
                                            </Typography>
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Typography variant="body2">
                                                <strong>PAN :</strong> {selectedParty.pan || '-'}
                                            </Typography>
                                        </Grid>
                                        <Grid size={{ xs: 12 }}>
                                            <Typography variant="body2">
                                                <strong>Address :</strong> {selectedParty.address}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </Box>
                            ) : (
                                <Box
                                    sx={{
                                        border: '2px dashed #1976d2',
                                        borderRadius: 2,
                                        p: 3,
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        '&:hover': { borderColor: 'primary.main' }
                                    }}
                                    onClick={() => setShowPartyModal(true)}
                                >
                                    <Typography variant="h6" color="textSecondary">
                                        + Add Party
                                    </Typography>
                                </Box>
                            )}




                        </Grid>
                        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />
                        <Grid size={{ xs: 12, md: 5 }}>
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        size="small"
                                        label="Invoice Number"
                                        type="text"
                                        value={invoiceNumber}
                                        onChange={(e) => setInvoiceNumber(e.target.value)}
                                        placeholder="Enter invoice number"
                                        fullWidth
                                        sx={{ backgroundColor: '#f5f5f5' }}
                                    />
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        size="small"
                                        label="Bill Invoice Date"
                                        type="date"
                                        value={invoiceDate}
                                        onChange={(e) => setInvoiceDate(e.target.value)}
                                        fullWidth
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                                        <TextField
                                            size="small"
                                            label="Payment Terms"
                                            type="number"
                                            value={paymentTerms}
                                            onChange={(e) => {
                                                setPaymentTerms(e.target.value);
                                                if (invoiceDate && e.target.value) {
                                                    const newDueDate = calculateDueDate(invoiceDate, e.target.value);
                                                    setDueDate(newDueDate);
                                                }
                                            }}
                                            placeholder="0"
                                            min="0"
                                            sx={{ flex: 2, '& .MuiOutlinedInput-root': { '& fieldset': { borderRadius: '4px 0 0 4px', borderRight: 'none' } } }}
                                        />

                                        <TextField
                                            size="small"
                                            placeholder="Days"
                                            disabled
                                            sx={{ flex: 1, backgroundColor: '#f5f5f5', '& .MuiOutlinedInput-root': { '& fieldset': { borderRadius: '0 4px 4px 0', borderLeft: 'none' } } }}
                                        />
                                    </Box>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        size="small"
                                        label="Due Date"
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => {
                                            setDueDate(e.target.value);
                                            if (invoiceDate && e.target.value) {
                                                const newPaymentTerms = calculatePaymentTerms(invoiceDate, e.target.value);
                                                setPaymentTerms(newPaymentTerms);
                                            }
                                        }}
                                        fullWidth
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            {showPartyModal && <PartyModal onClose={() => setShowPartyModal(false)} onSelect={(party) => { setSelectedParty(party); toast.success('Party selected!'); setShowPartyModal(false); }} />}


            {/* --- ADD ITEMS SECTION --- */}


            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderBottom: 2, borderColor: 'divider', padding: '6px 16px', fontSize: '1rem !important' }}>
                <Typography variant="h6" component="h2">
                    Add Items
                </Typography>
            </Box>

            <Card sx={{ mb: 3 }}>
                <CardContent>

                    {/* CONDITIONAL TABLE RENDERING */}
                    {invoiceItems.length > 0 && (
                        <Box sx={{ overflowX: 'auto', mb: 2 }}>
                            <TableContainer component={Paper}>
                                <Table sx={{ minWidth: 600 }}>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                            <TableCell sx={tableHeaderStyle}>S.No.</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Service</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Duration</TableCell>
                                            <TableCell sx={tableHeaderStyle}>HSN/SAC</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Price</TableCell>
                                            <TableCell sx={tableHeaderStyle}>GST Rate</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Discount</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Final Price</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {invoiceItems.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell sx={tableCellStyle}>{index + 1}</TableCell>
                                                <TableCell sx={tableCellStyle}>{item.serviceType}</TableCell>
                                                <TableCell sx={tableCellStyle}>{item.duration}</TableCell>
                                                <TableCell sx={tableCellStyle}>{item.sac_code || 'N/A'}</TableCell>
                                                <TableCell sx={tableCellStyle}>₹ {item.basePrice}</TableCell>
                                                <TableCell sx={tableCellStyle}>{item.gstRate}%</TableCell>
                                                <TableCell sx={tableCellStyle}>{item.discountDisplay}</TableCell>
                                                <TableCell sx={tableCellStyle}>₹ {item.finalPriceWithGst}</TableCell>
                                                <TableCell sx={tableCellStyle}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleEditItem(item)}
                                                        sx={{ mr: 1, color: '#1976d2' }}
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleRemoveItem(index)}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                    <TableFooter>
                                        <TableRow>
                                            <TableCell colSpan={4} sx={tableFooterStyle}></TableCell>
                                            <TableCell sx={tableFooterStyle}><strong>₹ {calculateSubtotal(invoiceItems)}</strong></TableCell>
                                            <TableCell sx={tableFooterStyle}><strong>₹ {calculateTotalGST(invoiceItems)}</strong></TableCell>
                                            <TableCell sx={tableFooterStyle}><strong>₹ {calculateTotalDiscount(invoiceItems)}</strong></TableCell>
                                            <TableCell sx={tableFooterStyle}><strong>₹ {calculateTotal(invoiceItems)}</strong></TableCell>
                                            <TableCell sx={tableFooterStyle}></TableCell>
                                        </TableRow>
                                    </TableFooter>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    {/* Button now opens the Selection Modal */}
                    <Box
                        sx={{
                            border: '2px dashed #1976d2',
                            borderRadius: 2,
                            p: 2,
                            textAlign: 'center',
                            cursor: 'pointer',
                            '&:hover': { borderColor: 'primary.main' }
                        }}
                        onClick={handleAddItemsClick}
                    >
                        <Typography variant="h6" color="textSecondary">
                            + Add Items
                        </Typography>
                    </Box>
                </CardContent>
            </Card>


            {/* NEW Item Selection Modal */}
            {showItemSelectModal && (
                <ItemSelectModal
                    onClose={() => setShowItemSelectModal(false)}
                    onSelect={handleAddItem}
                    onCreateNew={handleOpenAddItemsForm}
                    availableItems={availableItems}
                />
            )}

            {/* Add Items Form (only appears if user chooses to create a NEW item OR if editing) */}
            {showAddItemsForm && (
                <AddItemsForm
                    onClose={() => { setShowAddItemsForm(false); setItemToEditInDB(null); }}
                    onItemAction={handleAddItem}
                    itemToEdit={itemToEditInDB}
                />
            )}

            {/* --- TERMS AND BANK ACCOUNT SECTION --- */}


            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderBottom: 2, borderColor: 'divider', padding: '6px 16px', fontSize: '1rem !important' }}>
                <Typography variant="h6" component="h2">
                    Terms and Bank Account
                </Typography>
            </Box>

            <Card sx={{ mb: 3 }}>
                <CardContent>



                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box sx={{ mb: 2 }}>
                                <Button
                                    variant="outlined"
                                    onClick={() => setShowTermsTextarea(!showTermsTextarea)}
                                    sx={{ mb: 1 }}
                                >
                                    {showTermsTextarea ? 'Hide Terms' : '+ Add Terms and Conditions'}
                                </Button>
                                {showTermsTextarea && (
                                    <TextField
                                        multiline
                                        rows={4}
                                        value={termsText}
                                        onChange={(e) => setTermsText(e.target.value)}
                                        placeholder="1. Goods once sold will not be taken back or exchanged.                                  2. All disputes are subject to jurisdiction only."
                                        fullWidth
                                        variant="outlined"
                                        sx={{ mt: 1 }}
                                    />
                                )}
                            </Box>
                            <Divider sx={{ my: 2 }} />
                            {selectedBankAccount ? (
                                <Box>
                                    <Typography variant="h6" gutterBottom>
                                        Bank Details
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                        <Button variant="outlined" onClick={() => setShowBankModal(true)}>
                                            Change Account
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            onClick={() => { setSelectedBankAccount(null); toast.success('Bank account Removed!'); }}
                                        >
                                            Remove Account
                                        </Button>
                                    </Box>
                                    <Typography variant="body2"><strong>Account Number:</strong> {selectedBankAccount.account_number}</Typography>
                                    <Typography variant="body2"><strong>IFSC Code:</strong> {selectedBankAccount.ifsc_code}</Typography>
                                    <Typography variant="body2"><strong>Bank & Branch Name:</strong> {selectedBankAccount.bank_branch_name}</Typography>
                                    <Typography variant="body2"><strong>Account Holder Name:</strong> {selectedBankAccount.account_name}</Typography>
                                </Box>
                            ) : (
                                <Button variant="outlined" onClick={() => setShowBankModal(true)}>
                                    + Add Bank Account
                                </Button>
                            )}
                        </Grid>


                        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />


                        <Grid size={{ xs: 12, md: 5 }}>
                            <Typography variant="h6" gutterBottom>
                                Bill Details
                            </Typography>



                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="body2"><strong>Base Price :</strong></Typography>
                                <Typography variant="body2">₹ {calculateSubtotal(invoiceItems)}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="body2"><strong>GST :</strong></Typography>
                                <Typography variant="body2">₹ {calculateTotalGST(invoiceItems)}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="body2"><strong>Discount Price :</strong></Typography>
                                <Typography variant="body2">₹ {calculateTotalDiscount(invoiceItems)}</Typography>
                            </Box>
                            <Divider sx={{ my: 1 }} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Total Amount :</Typography>
                                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>₹ {calculateTotal(invoiceItems)}</Typography>
                            </Box>
                            <Divider sx={{ my: 2 }} />
                            <Typography variant="h6" gutterBottom>
                                Payment Section
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 2 }}>
                                <Typography variant="body2" sx={{ mb: { xs: 1, sm: 0 } }}><strong>Amount Received :</strong></Typography>
                                <Box sx={{ display: 'flex', width: { xs: '100%', sm: 'auto' }, justifyContent: 'space-between', alignItems: 'center' }}>
                                    <TextField
                                        type="number"
                                        value={amountReceived}
                                        onChange={(e) => setAmountReceived(e.target.value)}
                                        placeholder="Enter amount ₹"
                                        size="small"
                                        sx={{ width: 180, '& .MuiOutlinedInput-root': { '& fieldset': { borderRadius: '4px 0 0 4px', borderRight: 'none' } } }}
                                    />
                                    <FormControl size="small" sx={{ minWidth: { xs: 120, sm: 80 }, '& .MuiOutlinedInput-root': { backgroundColor: '#f5f5f5', '& fieldset': { borderRadius: '0 4px 4px 0', borderLeft: 'none' } } }}>
                                        <Select
                                            value={paymentMethod}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        >
                                            <MenuItem value="cash">Cash</MenuItem>
                                            <MenuItem value="gpay">GPay</MenuItem>
                                            <MenuItem value="upi">UPI</MenuItem>
                                            <MenuItem value="card">Card</MenuItem>
                                            <MenuItem value="net_banking">Net Banking</MenuItem>
                                            <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                                            <MenuItem value="cheque">Cheque</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                            </Box>
                            <Divider sx={{ my: 1 }} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 'bold' }}>Balance Amount :</Typography>
                                <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 'bold' }}>
                                    ₹ {(parseFloat(calculateTotal(invoiceItems)) - parseFloat(amountReceived || 0)).toFixed(2)}
                                </Typography>
                            </Box>
                            <Divider sx={{ my: 2 }} />
                            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                                {/* {userProfile ? (
                                    <Typography variant="body2" sx={{ mb: 1 }}>
                                        Authorized signatory for <strong>{userProfile.businessName || 'Company Name'}</strong>
                                    </Typography>
                                ) : (
                                    <Typography variant="body2">Business Owner</Typography>
                                )} */}
                                <Box
                                    sx={{
                                        border: '2px dashed #1976d2',
                                        borderRadius: 2,
                                        p: 1,
                                        height: 100,
                                        width: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        overflow:'hidden',
                                        position: 'relative',
                                        '&:hover': { borderColor: 'primary.main' }
                                    }}
                                    onClick={() => setShowSignatureModal(true)}
                                >
                                    {signature && signature !== 'empty' ? (
                                        <img src={signature} alt="Signature" style={{ maxWidth: '100%', maxHeight: 100 }} />
                                    ) : signature === 'empty' ? (
                                        <Box sx={{ width: '100%', height: '100%', backgroundColor: '#f5f5f5', border: '1px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Typography variant="body2" color="textSecondary">{/*Empty Signature Box*/}</Typography>
                                        </Box>
                                    ) : (
                                        <Typography variant="body2">+ Add Signature</Typography>
                                    )}
                                    {signature && (
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                bottom: 0,
                                                backgroundColor: showSignatureOverlay ? 'rgba(0, 0, 0, 0.5)' : 'transparent',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'white',
                                                fontSize: '14px',
                                                fontWeight: 'bold',
                                                cursor: 'pointer',
                                                transition: 'background-color 0.3s'
                                            }}
                                            onMouseEnter={() => setShowSignatureOverlay(true)}
                                            onMouseLeave={() => setShowSignatureOverlay(false)}
                                        >
                                            {showSignatureOverlay && 'Change signature'}
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Bank Modal */}
            {
                showBankModal && (
                    <BankModal
                        onClose={() => setShowBankModal(false)}
                        onSelect={(bankAccount) => {
                            setSelectedBankAccount(bankAccount);
                            toast.success('Bank account selected!');
                            setShowBankModal(false);
                        }}
                    />
                )
            }

            {/* Signature Modal */}
            {
                showSignatureModal && (
                    <SignatureModal
                        onClose={() => setShowSignatureModal(false)}
                        onSave={(signatureData) => {
                            setSignature(signatureData);
                            toast.success('Signature added!');
                            setShowSignatureModal(false);
                        }}
                    />
                )
            }



        </Box >
    );
};
export default CreateInvoice;



