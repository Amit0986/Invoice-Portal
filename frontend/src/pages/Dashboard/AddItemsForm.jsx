import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import { TextField, Select, MenuItem, FormControl, InputLabel, Button, Typography, Box } from '@mui/material';
import './AddItemsForm.css';
import HsnSearchModal from './HsnSearchModal';

const AddItemsForm = ({ onClose, onItemAction, itemToEdit }) => {
    const isEditing = !!itemToEdit;

    const [serviceName, setServiceName] = useState(itemToEdit?.service_name || '');
    const [sacCode, setSacCode] = useState(itemToEdit?.sac_code || '');
    const [description, setDescription] = useState(itemToEdit?.description || '');
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [price, setPrice] = useState(itemToEdit?.price || '');
    const [priceType, setPriceType] = useState(itemToEdit?.price_type || 'without');
    const [gstRate, setGstRate] = useState(String(parseFloat(itemToEdit?.gst_rate || 0)));
    const [discount, setDiscount] = useState(itemToEdit?.discount || '');
    const [showHsnModal, setShowHsnModal] = useState(false);

    // Parse duration from itemToEdit to set startDate and endDate
    useEffect(() => {
        if (itemToEdit && itemToEdit.duration) {
            const [start, end] = itemToEdit.duration.split(' to ');
            if (start) setStartDate(dayjs(start));
            if (end) setEndDate(dayjs(end));
        }
    }, [itemToEdit]);

    const [calculatedData, setCalculatedData] = useState({
        basePrice: itemToEdit?.base_price || '0.00',
        gstRateValue: parseFloat(itemToEdit?.gst_rate) || 0,
        discountAmountValue: parseFloat(itemToEdit?.discount_amount) || 0,
        priceAfterDiscount: itemToEdit?.price_after_discount || '0.00',
        gstAmount: itemToEdit?.gst_amount || '0.00',
        finalPriceWithGst: itemToEdit?.final_price_with_gst || '0.00',
        discountDisplay: itemToEdit?.discount || '₹ 0.00',
    });


    useEffect(() => {
        let enteredPrice = parseFloat(price) || 0;
        let gstVal = parseFloat(gstRate) || 0;
        let baseP = enteredPrice;

        if (priceType === 'with' && gstVal > 0) {
            baseP = enteredPrice / (1 + gstVal / 100);
        }

        let discountValue = 0;
        let discountDisplayString = '0.00%';

        const discountStr = discount.trim();
        const numericBaseP = baseP;

        if (discountStr.endsWith('%')) {
            const percent = parseFloat(discountStr) || 0;
            discountValue = (numericBaseP * percent) / 100;
            discountDisplayString = `${percent.toFixed(2)}%`;
        } else {
            discountValue = parseFloat(discountStr) || 0;
            const percent = numericBaseP > 0 ? (discountValue / numericBaseP) * 100 : 0;
            discountDisplayString = `${percent.toFixed(2)}%`;
        }

        let priceAfterDisc = Math.max(0, numericBaseP - discountValue);

        const finalGstAmount = (priceAfterDisc * gstVal) / 100;
        const finalPrice = priceAfterDisc + finalGstAmount;

        setCalculatedData({
            basePrice: baseP.toFixed(2),
            gstRateValue: gstVal,
            discountAmountValue: discountValue,
            priceAfterDiscount: priceAfterDisc.toFixed(2),
            gstAmount: finalGstAmount.toFixed(2),
            finalPriceWithGst: finalPrice.toFixed(2),
            discountDisplay: discountDisplayString,
        });

    }, [price, priceType, gstRate, discount]);


    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        if (!token) {
            toast.error('Please login first');
            return;
        }

        if (!serviceName || !startDate || !endDate || !price || !sacCode.trim()) {
            toast.error('Please fill all required fields, including HSN/SAC Code.');
            return;
        }

        const safeDiscount = discount.trim() === '' ? '0' : discount;
        const numericDiscountAmount = calculatedData.discountAmountValue;

        const duration = startDate && endDate ? `${startDate.format('YYYY-MM-DD')} to ${endDate.format('YYYY-MM-DD')}` : '';

        const formDataToSave = {
            serviceName,
            sacCode,
            description,
            duration: duration,
            price: price,
            basePrice: calculatedData.basePrice,
            priceType: priceType,
            gstRate: calculatedData.gstRateValue,
            discount: safeDiscount,
            discountAmount: numericDiscountAmount.toFixed(2),
            priceAfterDiscount: calculatedData.priceAfterDiscount,
            gstAmount: calculatedData.gstAmount,
            finalPriceWithGst: calculatedData.finalPriceWithGst,
        };

        const method = isEditing ? 'PUT' : 'POST';
        const url = isEditing
            ? `http://localhost:5000/api/items/${itemToEdit.id}`
            : 'http://localhost:5000/api/items';

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formDataToSave),
            });

            if (response.ok) {
                const savedItem = await response.json();
                

                const itemForAction = {
                    id: savedItem.id || itemToEdit?.id,
                    service_name: serviceName,
                    sac_code: sacCode,
                    description: description,
                    duration: duration,
                    price: price,
                    price_type: priceType,
                    gst_rate: calculatedData.gstRateValue.toString(),
                    discount: safeDiscount,
                    base_price: calculatedData.basePrice,

                    // Include all necessary calculated fields
                    discount_amount: numericDiscountAmount.toFixed(2),
                    price_after_discount: calculatedData.priceAfterDiscount,
                    gst_amount: calculatedData.gstAmount,
                    final_price_with_gst: calculatedData.finalPriceWithGst,
                    discountDisplay: calculatedData.discountDisplay,
                    serviceType: serviceName, // For backward compatibility in themes
                };

                onItemAction(itemForAction);
                onClose();
                toast.success(`Item ${isEditing ? 'updated' : 'added'} successfully`);

            } else {
                const errData = await response.json().catch(() => ({ message: 'Server responded with an error.' }));
                toast.error(`Error: ${errData.message || response.statusText || 'Failed to save item'}`);
            }
        } catch (error) {
            console.error('Error saving item:', error);
            toast.error('Failed to save item');
        }
    };

    const handleHsnSelect = (selected) => {
        setSacCode(selected.code);
        setDescription(selected.description);
        setShowHsnModal(false);
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="modal-overlay">
                <div className="modal-content add-item-modal-content" style={{ width: '95%', maxWidth: '800px', margin: 'auto' }}>
                    <button className="close-button" onClick={onClose}>&times;</button>
                    <h2>{isEditing ? 'Edit Item' : 'Add New Item'}</h2>
                    <form onSubmit={handleSubmit} className="add-items-form">
                    <Box sx={{ mb: 2 }}>
                        <TextField
                            label="Service Name"
                            value={serviceName}
                            onChange={(e) => setServiceName(e.target.value)}
                            placeholder="Enter Service Name"
                            fullWidth
                            required
                        />
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                            HSN/SAC Code: <span style={{ color: 'red' }}>*</span>
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <TextField
                                value={sacCode}
                                onChange={(e) => setSacCode(e.target.value)}
                                placeholder="Enter HSN/SAC Code"
                                required
                                sx={{ flex: 1 }}
                            />
                            <Button
                                variant="contained"
                                onClick={() => setShowHsnModal(true)}
                                sx={{ backgroundColor: '#db631a', '&:hover': { backgroundColor: '#b85115' } }}
                            >
                                Find HSN/SAC
                            </Button>
                            <TextField
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter Description"
                                sx={{ flex: 2 }}
                            />
                        </Box>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 2 }}>
                        <Box sx={{ flex: 1 }}>
                            <DatePicker
                                label="Start Date"
                                value={startDate}
                                onChange={(newValue) => setStartDate(newValue)}
                                views={['year', 'month', 'day']}
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <DatePicker
                                label="End Date"
                                value={endDate}
                                onChange={(newValue) => setEndDate(newValue)}
                                views={['year', 'month', 'day']}
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="body1" sx={{ mb: 1 }}>Price:</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <TextField
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="₹ ex: 200"
                                inputProps={{ min: 0, step: 0.01 }}
                                required
                                sx={{ flex: 2 }}
                            />
                            <FormControl sx={{ flex: 1 }} required>
                                <InputLabel>Price Type</InputLabel>
                                <Select
                                    value={priceType}
                                    onChange={(e) => setPriceType(e.target.value)}
                                    label="Price Type"
                                >
                                    <MenuItem value="without">Without Tax</MenuItem>
                                    <MenuItem value="with">With Tax</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl sx={{ flex: 1 }} required={priceType === 'without'} disabled={priceType === 'with'}>
                                <InputLabel>GST Rate</InputLabel>
                                <Select
                                    value={gstRate}
                                    onChange={(e) => setGstRate(e.target.value)}
                                    label="GST Rate"
                                >
                                    <MenuItem value="0">0%</MenuItem>
                                    <MenuItem value="3">3%</MenuItem>
                                    <MenuItem value="5">5%</MenuItem>
                                    <MenuItem value="12">12%</MenuItem>
                                    <MenuItem value="18">18%</MenuItem>
                                    <MenuItem value="28">28%</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <TextField
                            label="Discount (₹ or %)"
                            value={discount}
                            onChange={(e) => setDiscount(e.target.value)}
                            placeholder="e.g., 5000 or 10%"
                            fullWidth
                        />
                    </Box>

                    {/* DISPLAY CALCULATED RESULTS */}
                    <div className="calculation-summary" style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '4px', marginTop: '20px', backgroundColor: '#f5f5f5', fontSize: '14px' }}>
                        <p>Base Price (Without GST): <strong>₹ {calculatedData.basePrice}</strong></p>
                        <p>Discount Applied: <strong>{calculatedData.discountDisplay}</strong></p>
                        <hr style={{ borderTop: '1px dashed #ccc', margin: '8px 0' }} />
                        <p style={{ fontWeight: 'bold' }}>Price After Discount:
                            <span style={{ float: 'right' }}>₹ {calculatedData.priceAfterDiscount}</span>
                        </p>
                        <p>GST Amount ({calculatedData.gstRateValue}%):
                            <span style={{ float: 'right' }}>₹ {calculatedData.gstAmount}</span>
                        </p>

                        <h4 style={{ marginTop: '10px', color: '#db631a', display: 'flex', justifyContent: 'space-between' }}>
                            Final Price (With GST):
                            <span>₹ {calculatedData.finalPriceWithGst}</span>
                        </h4>
                    </div>

                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button
                            type="submit"
                            variant="contained"
                            sx={{ backgroundColor: '#db631a', '&:hover': { backgroundColor: '#b85115' } }}
                        >
                            {isEditing ? 'Update' : 'Save'}
                        </Button>
                        <Button
                            type="button"
                            variant="contained"
                            onClick={onClose}
                            sx={{ backgroundColor: '#6c757d', '&:hover': { backgroundColor: '#5a6268' } }}
                        >
                            Cancel
                        </Button>
                    </Box>
                </form>
                {showHsnModal && <HsnSearchModal onClose={() => setShowHsnModal(false)} onSelect={handleHsnSelect} />}
            </div>
        </div>
        </LocalizationProvider>
    );
};

export default AddItemsForm;
