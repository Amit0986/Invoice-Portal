import React, { useState, useEffect, useRef, useMemo } from 'react';
import Fuse from 'fuse.js';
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
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
} from '@mui/material';
import { Close } from '@mui/icons-material';

const HsnSearchModal = ({ onClose, onSelect }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState('HSN');
    const [hsnData, setHsnData] = useState([]);
    const [sacData, setSacData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const debounceTimer = useRef(null);

    // Memoize Fuse instances for better performance
    const hsnFuse = useMemo(() => {
        if (hsnData.length > 0) {
            return new Fuse(hsnData, {
                keys: ['code', 'description'],
                threshold: 0.3,
                includeScore: true,
            });
        }
        return null;
    }, [hsnData]);

    const sacFuse = useMemo(() => {
        if (sacData.length > 0) {
            return new Fuse(sacData, {
                keys: ['code', 'description'],
                threshold: 0.3,
                includeScore: true,
            });
        }
        return null;
    }, [sacData]);

    useEffect(() => {
        const fetchHsnData = async () => {
            try {
                setLoading(true);
                const response = await fetch('http://localhost:5000/api/hsn/get-hsn-list');
                if (!response.ok) {
                    throw new Error('Failed to fetch HSN/SAC data');
                }
                const data = await response.json();
                setHsnData(data.hsn);
                setSacData(data.sac);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchHsnData();
    }, []);

    useEffect(() => {
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }
        debounceTimer.current = setTimeout(() => {
            const fuse = selectedType === 'HSN' ? hsnFuse : sacFuse;
            if (searchTerm.trim() === '' || !fuse) {
                setFilteredData([]);
            } else {
                const results = fuse.search(searchTerm).map(result => result.item);
                setFilteredData(results.slice(0, 50)); // Limit results to 50 for performance
            }
        }, 500); // Increase debounce to 500ms to reduce CPU usage

        return () => {
            if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
            }
        };
    }, [searchTerm, selectedType, hsnFuse, sacFuse]);

    const handleSelect = (item) => {
        onSelect({ code: item.code, description: item.description });
        onClose();
    };

    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: { xs: '95%', sm: '90%', md: '85%', lg: 800 },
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
            aria-labelledby="hsn-search-modal-title"
            aria-describedby="hsn-search-modal-description"
        >
            <Box sx={style}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography sx={{color: '#007bff',fontSize: '1.7rem'}} id="hsn-search-modal-title" variant="h6" component="h2">
                        Find SAC/HSN Code
                    </Typography>
                    <IconButton onClick={onClose}>
                        <Close />
                    </IconButton>
                </Box>
                <ToggleButtonGroup
                    value={selectedType}
                    exclusive
                    onChange={(event, newType) => newType && setSelectedType(newType)}
                    sx={{ mb: 2 }}
                >
                    <ToggleButton value="HSN">HSN</ToggleButton>
                    <ToggleButton value="SAC">SAC</ToggleButton>
                </ToggleButtonGroup>
                <TextField
                    fullWidth
                    label={`Search by ${selectedType.toUpperCase()} - Service name or Code...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    variant="outlined"
                    sx={{ mb: 2 }}
                />
                {loading && (
                    <Box display="flex" justifyContent="center" mb={2}>
                        <CircularProgress />
                    </Box>
                )}
                {error && (
                    <Typography color="error" sx={{ mb: 2 }}>
                        Error: {error}
                    </Typography>
                )}
                <TableContainer component={Paper} sx={{ maxHeight: 400, overflow: 'auto' }}>
                    <Table>
                        <TableHead>
                        <TableRow sx={{ backgroundColor: '#c9c9c994' }}>
                                <TableCell>Type</TableCell>
                                <TableCell>Code</TableCell>
                                <TableCell>Description</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.map((item, index) => (
                                    <TableRow
                                        key={index}
                                        onClick={() => handleSelect(item)}
                                        sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                                    >
                                        <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{selectedType}</TableCell>
                                        <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>{item.code}</TableCell>
                                        <TableCell sx={{ color: '#555', textTransform: 'uppercase', letterSpacing: 0.05, border: '1px solid #ddd' }}>
                                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                                {item.description}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} align="center">
                                        {loading ? 'Loading...' : 'No matches found.'}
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

export default HsnSearchModal;
