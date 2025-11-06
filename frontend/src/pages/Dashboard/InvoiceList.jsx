import React, { useState, useEffect, useRef, useContext } from 'react';
import ReactDOM from 'react-dom/client';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import chroma from 'chroma-js';
import { UserProfileContext } from '../../context/UserProfileContext';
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
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import ClassicTheme from './themes/ClassicTheme';
import DetailedTheme from './themes/DetailedTheme';
import StylishTheme from './themes/StylishTheme';
import LuxuryTheme from './themes/LuxuryTheme';
import AdvancedGSTTheme from './themes/AdvancedGSTTheme';
import BillbookTheme from './themes/BillbookTheme';
import ModernTheme from './themes/ModernTheme';
import SimpleElegantBWTheme from './themes/SimpleElegantBWTheme';
import ElegantBlackBeigeTheme from './themes/ElegantBlackBeigeTheme';
const InvoiceList = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [invoiceData, setInvoiceData] = useState(null);
    const [client, setClient] = useState(null);
    const [bankAccount, setBankAccount] = useState(null);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();
    const previewRef = useRef(null);
    const { themeSettings } = useContext(UserProfileContext);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication failed. Please log in.');
            return;
        }
        try {
            const response = await fetch('http://localhost:5000/api/invoices', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setInvoices(data.invoices || data);
            } else {
                toast.error('Failed to load invoices.');
            }
        } catch (error) {
            console.error('Error fetching invoices:', error);
            toast.error('Network error while fetching invoices.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClick = (invoiceId) => {
        setDeleteId(invoiceId);
        setShowConfirmModal(true);
    };

    const handleConfirmDelete = async () => {
        setShowConfirmModal(false);
        const invoiceId = deleteId;
        setDeleteId(null);

        if (!invoiceId) {
            toast.error('Invalid invoice ID.');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication failed. Please log in.');
            return;
        }
        try {
            const response = await fetch(`http://localhost:5000/api/invoices/${invoiceId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                toast.success('Invoice deleted successfully!');
                fetchInvoices(); // Refresh the list
            } else {
                const errorData = await response.json();
                toast.error(errorData.message || 'Failed to delete invoice.');
            }
        } catch (error) {
            console.error('Error deleting invoice:', error);
            toast.error('Network error while deleting invoice.');
        }
    };

    const handleDownload = async (invoiceId) => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication failed. Please log in.');
            return;
        }

        try {
            // Fetch invoice data
            const response = await fetch(`http://localhost:5000/api/invoices/${invoiceId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!response.ok) {
                toast.error('Failed to load invoice data.');
                return;
            }

            const { invoice, client, bankAccount, user } = await response.json();
            setInvoiceData(invoice);
            setClient(client);
            setBankAccount(bankAccount);
            setUser(user);

                try {
                    // Get the selected theme component
                    const getSelectedThemeComponent = () => {
                        const themes = {
                            luxury: LuxuryTheme,
                            stylish: StylishTheme,
                            'advanced-gst': AdvancedGSTTheme,
                            billbook: BillbookTheme,
                            modern: ModernTheme,
                            'simple-elegant-bw': SimpleElegantBWTheme,
                            'elegant-black-beige': ElegantBlackBeigeTheme,
                            classic: ClassicTheme,
                            detailed: DetailedTheme,
                        };
                        return themes[themeSettings.selectedTheme] || SimpleElegantBWTheme;
                    };

                    const SelectedThemeComponent = getSelectedThemeComponent();

                    // Prepare invoice data for rendering
                    const sampleInvoice = {
                        invoiceNumber: invoice.invoice_number,
                        invoiceDate: new Date(invoice.invoice_date).toLocaleDateString(),
                        dueDate: new Date(invoice.due_date).toLocaleDateString(),
                        businessName: user.business_name,
                        businessEmail: user.business_email,
                        businessPhone: user.phone,
                        businessGST: user.gst,
                        businessPAN: user.pan,
                        businessAddress: user.address,
                        businessWebsite: user.website || '',
                        partyName: client ? client.party_name : '',
                        partyEmail: client ? client.party_email : '',
                        partyPhone: client ? client.phone : '',
                        partyGST: client ? client.gst : '',
                        partyAddress: client ? client.address : '',
                        partyPAN: client ? (client.pan || '') : '',
                        items: invoice.invoice_items.map((item, index) => ({
                            serviceType: item.service_name || item.serviceType || item.service_type,
                            service_name: item.service_name || item.serviceType || item.service_type,
                            duration: item.duration || '',
                            sac_code: item.sac_code || item.sacCode || '',
                            basePrice: item.price || item.finalPriceWithGst,
                            gstRate: item.gstRate || 0,
                            discountDisplay: item.discountDisplay || '',
                            finalPriceWithGst: item.finalPriceWithGst || item.price,
                        })),
                        subtotal: invoice.subtotal,
                        totalGST: invoice.total_gst,
                        totalDiscount: invoice.total_discount,
                        totalAmount: invoice.total_amount,
                        amountInWords: invoice.amount_in_words || '',
                        amountReceived: invoice.amount_received,
                        balanceAmount: invoice.balance_amount,
                        paymentMethod: invoice.payment_method || '',
                        terms: invoice.terms,
                        signature: invoice.signature,
                        logo: user.logo ? (user.logo.startsWith('data:') ? user.logo : `http://localhost:5000${user.logo}`) : null,
                        bankAccountNumber: bankAccount ? bankAccount.account_number : '',
                        bankIFSC: bankAccount ? bankAccount.ifsc_code : '',
                        bankName: bankAccount ? bankAccount.bank_branch_name : '',
                        accountHolderName: bankAccount ? bankAccount.account_name : '',
                    };

                    // Convert customColors to hex to ensure compatibility with html2canvas
                    const convertedColors = {
                        ...themeSettings.customColors,
                        primary: chroma(themeSettings.customColors.primary).hex(),
                        accent: chroma(themeSettings.customColors.accent || '#28a745').hex(),
                        text: chroma(themeSettings.customColors.text || '#333333').hex(),
                    };

                    // Create a temporary div to render the invoice
                    const tempDiv = document.createElement('div');
                    tempDiv.style.position = 'absolute';
                    tempDiv.style.left = '-9999px';
                    tempDiv.style.top = '-9999px';
                    tempDiv.style.width = '210mm'; // A4 width
                    tempDiv.style.height = '297mm'; // A4 height
                    tempDiv.style.backgroundColor = '#ffffff';
                    tempDiv.style.fontFamily = themeSettings.customFont;
                    document.body.appendChild(tempDiv);

                    // Render the invoice component into the temp div
                    const root = ReactDOM.createRoot(tempDiv);
                    root.render(
                        <SelectedThemeComponent
                            invoice={sampleInvoice}
                            customColors={convertedColors}
                            customFont={themeSettings.customFont}
                        />
                    );

                    // Wait for rendering to complete
                    await new Promise(resolve => setTimeout(resolve, 500));

                    // Accurate oklch to hex conversion function
                    const oklchToHex = (oklchString) => {
                        try {
                            // Parse oklch values: oklch(L C H)
                            const match = oklchString.match(/oklch\(([^)]+)\)/);
                            if (!match) return '#000000';

                            const params = match[1].split(/\s+/);
                            if (params.length < 3) return '#000000';

                            let L = parseFloat(params[0]);
                            let C = parseFloat(params[1]);
                            let H = parseFloat(params[2]);

                            // Normalize values
                            L = L > 1 ? L / 100 : L; // If L > 1, assume 0-100, else 0-1
                            L = Math.max(0, Math.min(1, L));
                            C = Math.max(0, C); // Chroma
                            H = H % 360; // Hue in degrees

                            // Convert oklch to XYZ
                            const a = C * Math.cos(H * Math.PI / 180);
                            const b = C * Math.sin(H * Math.PI / 180);

                            // Convert LCH to LAB
                            const l = L;
                            const lab_a = a;
                            const lab_b = b;

                            // Convert LAB to XYZ
                            const y = (l + 16) / 116;
                            const x = lab_a / 500 + y;
                            const z = y - lab_b / 200;

                            const x3 = x * x * x;
                            const y3 = y * y * y;
                            const z3 = z * z * z;

                            const xr = x3 > 0.008856 ? x3 : (x - 16 / 116) / 7.787;
                            const yr = y3 > 0.008856 ? y3 : (y - 16 / 116) / 7.787;
                            const zr = z3 > 0.008856 ? z3 : (z - 16 / 116) / 7.787;

                            // D65 white point
                            const X = xr * 0.95047;
                            const Y = yr * 1.00000;
                            const Z = zr * 1.08883;

                            // Convert XYZ to RGB
                            let r = X * 3.2406 + Y * -1.5372 + Z * -0.4986;
                            let g = X * -0.9689 + Y * 1.8758 + Z * 0.0415;
                            let blue = X * 0.0557 + Y * -0.2040 + Z * 1.0570;

                            // Apply gamma correction
                            r = r > 0.0031308 ? 1.055 * Math.pow(r, 1 / 2.4) - 0.055 : 12.92 * r;
                            g = g > 0.0031308 ? 1.055 * Math.pow(g, 1 / 2.4) - 0.055 : 12.92 * g;
                            blue = blue > 0.0031308 ? 1.055 * Math.pow(blue, 1 / 2.4) - 0.055 : 12.92 * blue;

                            // Clamp to 0-1 and convert to 0-255
                            r = Math.max(0, Math.min(1, r)) * 255;
                            g = Math.max(0, Math.min(1, g)) * 255;
                            blue = Math.max(0, Math.min(1, blue)) * 255;

                            // Convert to hex
                            const toHex = (n) => Math.round(n).toString(16).padStart(2, '0');
                            return `#${toHex(r)}${toHex(g)}${toHex(blue)}`;
                        } catch (error) {
                            console.warn('Error converting oklch to hex:', error);
                            return '#000000';
                        }
                    };

                    // Function to convert rgba to hex
                    const rgbaToHex = (rgba) => {
                        if (!rgba || !rgba.startsWith('rgba')) return rgba;
                        const values = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/);
                        if (!values) return rgba;
                        const r = parseInt(values[1]);
                        const g = parseInt(values[2]);
                        const b = parseInt(values[3]);
                        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
                    };

                    // Use html2canvas with optimized settings, letting it handle cloning internally
                    const canvas = await html2canvas(tempDiv, {
                        scale: 2,
                        useCORS: true,
                        allowTaint: false,
                        backgroundColor: '#ffffff',
                        logging: false,
                        width: tempDiv.offsetWidth,
                        height: tempDiv.offsetHeight,
                        ignoreElements: (element) => false,
                        onclone: (clonedDoc) => {
                            // Set background color for the cloned document body
                            clonedDoc.body.style.backgroundColor = '#ffffff';

                            // Function to recursively convert color styles to hex to ensure compatibility with html2canvas
                            const convertColorStyles = (element) => {
                                if (element.nodeType !== 1) return; // Only process element nodes

                                const computedStyle = window.getComputedStyle(element);

                                // Convert any color value to hex using chroma-js
                                const convertColor = (value) => {
                                    if (!value || value.toLowerCase() === 'transparent') return 'transparent';
                                    try {
                                        return chroma(value).hex();
                                    } catch (error) {
                                        return '#000000';
                                    }
                                };

                                // Only apply color conversions as inline styles to avoid layout changes
                                element.style.backgroundColor = convertColor(computedStyle.backgroundColor);
                                element.style.color = convertColor(computedStyle.color);
                                element.style.borderColor = convertColor(computedStyle.borderColor);
                                element.style.boxShadow = 'none'; // Remove shadow to avoid dark border in PDF

                                // Recursively apply to children
                                Array.from(element.children).forEach(child => convertColorStyles(child));
                            };

                            // Apply color conversions to the body element in the cloned document
                            convertColorStyles(clonedDoc.body);
                        }
                    });

                    // Clean up the temporary div
                    document.body.removeChild(tempDiv);

                    // Generate PDF from canvas
                    const imgData = canvas.toDataURL('image/png', 1.0);
                    const pdf = new jsPDF('p', 'mm', 'a4');

                    const pdfWidth = pdf.internal.pageSize.getWidth();
                    const pdfHeight = pdf.internal.pageSize.getHeight();
                    const imgWidth = canvas.width;
                    const imgHeight = canvas.height;

                    let margin = 2.53; // 2px

                    const availableWidth = pdfWidth - 2 * margin;
                    const availableHeight = pdfHeight - 2 * margin;

                    const ratio = Math.min(availableWidth / imgWidth, availableHeight / imgHeight);
                    const imgWidthScaled = imgWidth * ratio;
                    const imgHeightScaled = imgHeight * ratio;

                    // final exact 2px margin from all sides
                    pdf.addImage(
                        imgData,
                        'PNG',
                        margin,          // X = 2px margin left
                        margin,          // Y = 2px margin top
                        imgWidthScaled,
                        imgHeightScaled
                    );

                    // Create a blob and download link to ensure proper download
                    const pdfBlob = pdf.output('blob');
                    const url = URL.createObjectURL(pdfBlob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `invoice_${invoice.invoice_number}.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);

                    toast.success('Invoice downloaded successfully!');

                } catch (error) {
                    console.error('Error downloading invoice:', error);
                    toast.error('Failed to download invoice. Please try again.');
                }
        } catch (error) {
            console.error('Error fetching invoice data:', error);
            toast.error('Network error while fetching invoice data.');
        }
    };





    if (loading) {
        return (
            <Box sx={{ padding: 3, textAlign: 'center' }}>
                <Typography variant="h6">Loading invoices...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ padding: 3, maxWidth: '100%', margin: '0 auto', backgroundColor: '#f9fafb', borderRadius: 3, boxShadow: 2, minHeight: '100vh' }}>
            <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ fontWeight: 700, color: '#333', letterSpacing: 1 }}>
                Invoice List
            </Typography>

            <Button
                variant="contained"
                color="primary"
                component={Link}
                to="/dashboard/create-invoice"
                sx={{ mb: 3, fontSize: '1.1rem', fontWeight: 600 }}
            >
                Create New Invoice
            </Button>

            <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: '#c9c9c994' }}>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Invoice No.</TableCell>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Client</TableCell>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Date</TableCell>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Due Date</TableCell>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Received Amt.</TableCell>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Balance Amt.</TableCell>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Total Amt.</TableCell>
                            <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {invoices.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center" sx={{ py: 4, color: '#666', border: '1px solid #ddd' }}>
                                    No invoices found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            invoices.map((invoice, index) => (
                                <TableRow key={invoice.id || index} hover>
                                    <TableCell sx={{ fontWeight: 600, color: '#222', border: '1px solid #ddd' }}>{invoice.invoice_number}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>{invoice.party_name || 'N/A'}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>{new Date(invoice.invoice_date).toLocaleDateString()}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>{new Date(invoice.due_date).toLocaleDateString()}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>₹{invoice.amount_received}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>₹{invoice.balance_amount}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>₹{parseFloat(invoice.total_amount || 0).toFixed(2)}</TableCell>
                                    <TableCell sx={{ border: '1px solid #ddd' }}>
                                        <IconButton
                                            onClick={() => navigate(`/dashboard/invoice-preview/${invoice.id}`)}
                                            sx={{
                                                mr: 1,
                                                color: '#3498db',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                                                    transform: 'scale(1.1)',
                                                },
                                            }}
                                        >
                                            <VisibilityIcon />
                                        </IconButton>

                                        <IconButton
                                            onClick={() => handleDownload(invoice.id)}
                                            sx={{
                                                mr: 1,
                                                color: '#27ae60',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                                                    transform: 'scale(1.1)',
                                                },
                                            }}
                                        >
                                            <DownloadIcon />
                                        </IconButton>

                                        <IconButton
                                            onClick={() => handleDeleteClick(invoice.id)}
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

            {showConfirmModal && (
                <ConfirmationModal
                    message="Are you sure you want to delete this invoice?"
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setShowConfirmModal(false)}
                />
            )}
        </Box>
    );
};

export default InvoiceList;
