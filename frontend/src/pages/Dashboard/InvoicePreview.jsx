import React, { useState, useEffect, useRef, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import chroma from 'chroma-js';
import { UserProfileContext } from '../../context/UserProfileContext';
import StylishTheme from './themes/StylishTheme';
import AdvancedGSTTheme from './themes/AdvancedGSTTheme';
import BillbookTheme from './themes/BillbookTheme';
import ModernTheme from './themes/ModernTheme';
import SimpleElegantBWTheme from './themes/SimpleElegantBWTheme';
import ElegantBlackBeigeTheme from './themes/ElegantBlackBeigeTheme';
import ClassicTheme from './themes/ClassicTheme';
import DetailedTheme from './themes/DetailedTheme';
import LuxuryTheme from './themes/LuxuryTheme';
import ProfessionalTheme from './themes/ProfessionalTheme';

const themes = [
    { id: 'stylish', name: 'Stylish', component: StylishTheme, image: 'http://localhost:5000/uploads/stylish.png' },
    { id: 'advanced-gst', name: 'Advanced GST', component: AdvancedGSTTheme, image: 'http://localhost:5000/uploads/advanced-gst.png' },
    { id: 'billbook', name: 'Billbook', component: BillbookTheme, image: 'http://localhost:5000/uploads/billbook.png' },
    { id: 'modern', name: 'Modern', component: ModernTheme, image: 'http://localhost:5000/uploads/modern.png' },
    { id: 'simple-elegant-bw', name: 'Simple Elegant B&W', component: SimpleElegantBWTheme, image: 'http://localhost:5000/uploads/modern.png' },
    { id: 'elegant-black-beige', name: 'Elegant Black Beige', component: ElegantBlackBeigeTheme, image: 'http://localhost:5000/uploads/modern.png' },
    { id: 'classic', name: 'Classic', component: ClassicTheme, image: 'http://localhost:5000/uploads/modern.png' },
    { id: 'detailed', name: 'Detailed', component: DetailedTheme, image: 'http://localhost:5000/uploads/modern.png' },
    { id: 'luxury', name: 'Luxury', component: LuxuryTheme, image: 'http://localhost:5000/uploads/modern.png' },
    { id: 'professional', name: 'Professional', component: ProfessionalTheme, image: 'http://localhost:5000/uploads/modern.png' },
];

    // // Function to convert number to words (Indian format)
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

const InvoicePreview = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { themeSettings, setThemeSettings, fetchThemeSettings } = useContext(UserProfileContext);
    const [invoice, setInvoice] = useState(null);
    const [client, setClient] = useState(null);
    const [bankAccount, setBankAccount] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAllThemes, setShowAllThemes] = useState(false);
    const previewRef = useRef(null);

    useEffect(() => {
        fetchInvoiceData();
    }, [id]);

    useEffect(() => {
        fetchThemeSettings();
    }, [fetchThemeSettings]);

    const fetchInvoiceData = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication failed. Please log in.');
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/invoices/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const { invoice, client, bankAccount, user } = await response.json();
                setInvoice(invoice);
                setClient(client);
                setBankAccount(bankAccount);
                setUser(user);
            } else {
                toast.error('Failed to load invoice data.');
            }
        } catch (error) {
            console.error('Error fetching invoice data:', error);
            toast.error('Network error while fetching invoice data.');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveChanges = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication failed. Please log in.');
            return;
        }

        fetch('http://localhost:5000/api/auth/user/theme', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(themeSettings),
        })
            .then((response) => response.json())
            .then((data) => {
                if (data.message) {
                    toast.success('Theme settings saved successfully!');
                } else {
                    toast.error('Failed to save theme settings.');
                }
            })
            .catch((error) => {
                console.error('Error saving theme settings:', error);
                toast.error('Network error while saving theme settings.');
            });
    };

    const handleDownload = async () => {
        if (!previewRef.current) return;

        try {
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
            const canvas = await html2canvas(previewRef.current, {
                scale: 2,
                useCORS: true,
                allowTaint: false,
                backgroundColor: '#ffffff',
                logging: false,
                width: previewRef.current.offsetWidth,
                height: previewRef.current.offsetHeight,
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

            // Generate PDF from canvas
            const imgData = canvas.toDataURL('image/png', 1.0);
            const pdf = new jsPDF('p', 'mm', 'a4');

            // Inside handleDownload function in InvoicePreview.jsx

            // ... (keep all the other lines the same)
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;

            // CHANGE THIS LINE: Set the margin to 4mm
            let margin = 4; // Set margin to 4 mm

            const availableWidth = pdfWidth - 2 * margin;
            const availableHeight = pdfHeight - 2 * margin;

            let ratio = availableWidth / imgWidth;
            let imgWidthScaled = availableWidth;
            let imgHeightScaled = imgHeight * ratio;
            let x, y;

            if (imgHeightScaled > availableHeight) {
                ratio = availableHeight / imgHeight;
                imgWidthScaled = imgWidth * ratio;
                imgHeightScaled = availableHeight;
                x = margin + (availableWidth - imgWidthScaled) / 2;
                y = margin;
            } else {
                x = margin;
                y = margin + (availableHeight - imgHeightScaled) / 2;
            }

            pdf.addImage(
                imgData,
                'PNG',
                x,
                y,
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
    };

    const getSelectedThemeComponent = () => {
        const themes = {
            stylish: StylishTheme,
            'advanced-gst': AdvancedGSTTheme,
            billbook: BillbookTheme,
            modern: ModernTheme,
            'simple-elegant-bw': SimpleElegantBWTheme,
            'elegant-black-beige': ElegantBlackBeigeTheme,
            classic: ClassicTheme,
            detailed: DetailedTheme,
            luxury: LuxuryTheme,
            professional: ProfessionalTheme,
        };
        return themes[themeSettings.selectedTheme] || SimpleElegantBWTheme;
    };

    if (loading) {
        return <div>Loading invoice preview...</div>;
    }

    if (!invoice || !user) {
        return <div>Invoice not found.</div>;
    }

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
        amountInWords: invoice.amount_in_words || numberToWords(Math.floor(invoice.total_amount)),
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

    const SelectedThemeComponent = getSelectedThemeComponent();

    // Convert customColors to hex to ensure compatibility with html2canvas
    const convertedColors = {
        ...themeSettings.customColors,
        primary: chroma(themeSettings.customColors.primary).hex(),
        accent: chroma(themeSettings.customColors.accent || '#28a745').hex(),
        text: chroma(themeSettings.customColors.text || '#333333').hex(),
    };

    return (
        <div className="flex flex-col md:flex-row h-screen bg-gray-100">
            <div className="w-full p-4 md:p-6 overflow-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                    <h1 className="text-xl md:text-2xl font-bold">Invoice Preview</h1>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <button
                            onClick={() => navigate('/dashboard/invoice-list')}
                            className="bg-gray-600 cursor-pointer text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors text-sm md:text-base"
                        >
                            Back to Invoice List
                        </button>
                        <button
                            onClick={handleDownload}
                            className="bg-green-600 cursor-pointer text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm md:text-base"
                        >
                            Download PDF
                        </button>
                    </div>
                </div>
                <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                    <div className="flex-1 order-2 lg:order-1 max-w-full">
                        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
                            <div className="overflow-auto">
                                {/* <div ref={previewRef} id="preview-content" className="p-0 min-w-[400px] sm:min-w-[500px] md:min-w-[600px] lg:min-w-[700px] xl:min-w-[800px] max-w-full" style={{ fontFamily: themeSettings.customFont }}> */}

                                <div ref={previewRef} id="preview-content"
                                    className="p-4" // Ensure no external padding is captured
                                    style={{ width: '210mm', minWidth: '210mm', margin: '0 auto', fontFamily: themeSettings.customFont, overflow: 'auto' }}>
                                    <SelectedThemeComponent invoice={sampleInvoice} customColors={convertedColors} customFont={themeSettings.customFont} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-full lg:w-80 bg-white shadow-lg rounded-lg p-4 md:p-6 order-1 lg:order-2">
                        <h2 className="text-lg md:text-xl font-bold mb-4">Choose Template Theme</h2>
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            {showAllThemes ? themes.map((theme) => (
                                <div key={theme.id} onClick={() => setThemeSettings(prev => ({ ...prev, selectedTheme: theme.id }))} className="group cursor-pointer flex flex-col items-center">
                                    <div
                                        className="border-2 border-gray-300 rounded transition-all duration-300 hover:shadow-md"
                                        style={{
                                            borderColor: themeSettings.selectedTheme === theme.id ? '#3b82f6' : '#d1d5db',
                                            backgroundColor: themeSettings.selectedTheme === theme.id ? '#f0f9ff' : '#ffffff',
                                            boxShadow: themeSettings.selectedTheme === theme.id ? '0 4px 8px rgba(59, 130, 246, 0.2)' : '0 1px 3px rgba(0, 0, 0, 0.1)',
                                        }}
                                    >
                                        <img
                                            src={theme.image}
                                            alt={`${theme.name} Theme`}
                                            className="w-16 md:w-20 h-16 md:h-20 object-cover"
                                        />
                                    </div>
                                    <h3 className="text-xs md:text-sm font-semibold mt-1 text-center group-hover:text-blue-600">{theme.name}</h3>
                                </div>
                            )) : (
                                <>
                                    {themes.slice(0, 5).map((theme) => (
                                        <div key={theme.id} onClick={() => setThemeSettings(prev => ({ ...prev, selectedTheme: theme.id }))} className="group cursor-pointer flex flex-col items-center">
                                            <div
                                                className="border-2 border-gray-300 rounded transition-all duration-300 hover:shadow-md"
                                                style={{
                                                    borderColor: themeSettings.selectedTheme === theme.id ? '#3b82f6' : '#d1d5db',
                                                    backgroundColor: themeSettings.selectedTheme === theme.id ? '#f0f9ff' : '#ffffff',
                                                    boxShadow: themeSettings.selectedTheme === theme.id ? '0 4px 8px rgba(59, 130, 246, 0.2)' : '0 1px 3px rgba(0, 0, 0, 0.1)',
                                                }}
                                            >
                                                <img
                                                    src={theme.image}
                                                    alt={`${theme.name} Theme`}
                                                    className="w-16 md:w-20 h-16 md:h-20 object-cover"
                                                />
                                            </div>
                                            <h3 className="text-xs md:text-sm font-semibold mt-1 text-center group-hover:text-blue-600">{theme.name}</h3>
                                        </div>
                                    ))}
                                    <div key="show-all" onClick={() => setShowAllThemes(true)} className="group cursor-pointer flex flex-col items-center">
                                        <div
                                            className="border-2 border-gray-300 rounded transition-all duration-300 hover:shadow-md bg-white flex items-center justify-center"
                                            style={{
                                                height: '80px',
                                                width: '80px',
                                                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                                                padding:'10px',
                                            }}
                                        >
                                            <span className="text-xs md:text-sm font-semibold text-gray-600">See All</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <h2 className="text-lg md:text-xl font-bold mb-4">Color Customization</h2>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-2">
                                <input
                                    type="color"
                                    value={themeSettings.customColors.primary.startsWith('rgba') ? '#' + themeSettings.customColors.primary.match(/\d+/g).slice(0, 3).map(x => parseInt(x).toString(16).padStart(2, '0')).join('') : themeSettings.customColors.primary}
                                    onChange={(e) => {
                                        const hex = e.target.value;
                                        const r = parseInt(hex.slice(1, 3), 16);
                                        const g = parseInt(hex.slice(3, 5), 16);
                                        const b = parseInt(hex.slice(5, 7), 16);
                                        setThemeSettings(prev => ({
                                            ...prev,
                                            customColors: { ...prev.customColors, primary: `rgba(${r}, ${g}, ${b}, 1)` }
                                        }));
                                    }}
                                    className="w-24 md:w-32 h-10 md:h-12 border-2 border-gray-300 cursor-pointer rounded"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                                <select
                                    value={themeSettings.customFont}
                                    onChange={(e) => setThemeSettings(prev => ({ ...prev, customFont: e.target.value }))}
                                    className="w-full p-2 cursor-pointer border border-gray-300 rounded text-sm md:text-base"
                                >
                                    <option value="Arial, sans-serif">Arial</option>
                                    <option value="Helvetica, sans-serif">Helvetica</option>
                                    <option value="Times New Roman, serif">Times New Roman</option>
                                    <option value="Georgia, serif">Georgia</option>
                                    <option value="Verdana, sans-serif">Verdana</option>
                                </select>
                            </div>

                            <button
                                onClick={handleSaveChanges}
                                className="w-full bg-blue-600 text-white cursor-pointer py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm md:text-base"
                            >
                                Save Theme
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoicePreview;
