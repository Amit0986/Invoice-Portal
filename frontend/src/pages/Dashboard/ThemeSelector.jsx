
import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { UserProfileContext } from '../../context/UserProfileContext';
import {
  Box,
  Button,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardMedia,
} from '@mui/material';

import LuxuryTheme from './themes/LuxuryTheme';
import StylishTheme from './themes/StylishTheme';
import AdvancedGSTTheme from './themes/AdvancedGSTTheme';
import BillbookTheme from './themes/BillbookTheme';
import ModernTheme from './themes/ModernTheme';
import SimpleElegantBWTheme from './themes/SimpleElegantBWTheme';
import ElegantBlackBeigeTheme from './themes/ElegantBlackBeigeTheme';
import ClassicTheme from './themes/ClassicTheme';
import DetailedTheme from './themes/DetailedTheme';
import ProfessionalTheme from './themes/ProfessionalTheme';

const themes = [
  { id: 'luxury', name: 'Luxury', component: LuxuryTheme, image: 'http://localhost:5000/uploads/luxury.png' },
  { id: 'stylish', name: 'Stylish', component: StylishTheme, image: 'http://localhost:5000/uploads/stylish.png' },
  { id: 'advanced-gst', name: 'Adv. GST', component: AdvancedGSTTheme, image: 'http://localhost:5000/uploads/advanced-gst.png' },
  { id: 'billbook', name: 'Billbook', component: BillbookTheme, image: 'http://localhost:5000/uploads/billbook.png' },
  { id: 'modern', name: 'Modern', component: ModernTheme, image: 'http://localhost:5000/uploads/modern.png' },
  { id: 'simple-elegant-bw', name: 'Simple ', component: SimpleElegantBWTheme, image: 'http://localhost:5000/uploads/modern.png' },
  { id: 'elegant-black-beige', name: 'Elegant ', component: ElegantBlackBeigeTheme, image: 'http://localhost:5000/uploads/modern.png' },
  { id: 'classic', name: 'Classic', component: ClassicTheme, image: 'http://localhost:5000/uploads/modern.png' },
  { id: 'detailed', name: 'Detailed', component: DetailedTheme, image: 'http://localhost:5000/uploads/modern.png' },
  { id: 'professional', name: 'Professional', component: ProfessionalTheme, image: 'http://localhost:5000/uploads/modern.png' },
];

const ThemeSelector = () => {
  const { themeSettings, setThemeSettings, fetchThemeSettings } = useContext(UserProfileContext);
  const [customColors, setCustomColors] = useState(themeSettings.customColors);
  const [savedColors, setSavedColors] = useState(themeSettings.customColors);
  const [selectedTheme, setSelectedTheme] = useState(themeSettings.selectedTheme);
  const [customFont, setCustomFont] = useState(themeSettings.customFont);
  const [showAllThemes, setShowAllThemes] = useState(false);

  useEffect(() => {
    setCustomColors(themeSettings.customColors);
    setSavedColors(themeSettings.customColors);
    setSelectedTheme(themeSettings.selectedTheme);
    setCustomFont(themeSettings.customFont);
  }, [themeSettings]);

  const handleColorChange = (colorType, rgbaColor) => {
    const rgbaString = `rgba(${rgbaColor.r}, ${rgbaColor.g}, ${rgbaColor.b}, ${rgbaColor.a})`;
    setCustomColors(prev => ({ ...prev, [colorType]: rgbaString }));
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
      body: JSON.stringify({ selectedTheme, customColors, customFont }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.message) {
          setSavedColors(customColors);
          setThemeSettings({ selectedTheme, customColors, customFont });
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
      professional: ProfessionalTheme,
    };
    return themes[selectedTheme] || SimpleElegantBWTheme;
  };

  const SelectedThemeComponent = getSelectedThemeComponent();

  // Mini invoice data for theme previews
  const miniInvoice = {
    invoiceNumber: 'INV-001',
    invoiceDate: '2023-10-23',
    dueDate: '2023-11-23',
    businessName: 'Your Business',
    businessEmail: 'business@example.com',
    businessPhone: '123-456-7890',
    businessGST: 'GST123456789',
    businessPAN: 'PAN1234567',
    businessAddress: '123 Business St, City, State 12345',
    partyName: 'Client Name',
    partyEmail: 'client@example.com',
    partyPhone: '987-654-3210',
    partyGST: 'GST987654321',
    partyAddress: '456 Client Ave, City, State 67890',
    logo: null,
    items: [
      { serviceType: 'Service', duration: '30 days', basePrice: '5000.00', gstRate: 18, discountDisplay: '0%', finalPriceWithGst: '5900.00' },
    ],
    subtotal: '5000.00',
    totalGST: '900.00',
    totalDiscount: '0.00',
    totalAmount: '5900.00',
    amountReceived: '0.00',
    balanceAmount: '5900.00',
    terms: 'Payment due within 30 days.',
    signature: null,
    bankAccountNumber: '123456789012',
    bankIFSC: 'SBIN0001234',
    bankName: 'State Bank of India',
    accountHolderName: 'Your Business Name',
  };

  // Sample invoice data for preview
  const sampleInvoice = {
    invoiceNumber: 'INV-001',
    invoiceDate: '2023-10-23',
    dueDate: '2023-11-23',
    businessName: 'Your Business Name',
    businessEmail: 'business@example.com',
    businessPhone: '123-456-7890',
    businessGST: 'GST123456789',
    businessPAN: 'PAN1234567',
    businessAddress: '123 Business St, City, State 12345',
    partyName: 'Client Name',
    partyEmail: 'client@example.com',
    partyPhone: '987-654-3210',
    partyGST: 'GST987654321',
    partyAddress: '456 Client Ave, City, State 67890',
    logo: 'http://localhost:5000/uploads/logo-1760420044234-35423618.jpeg', // Add sample logo URL
    items: [
      { serviceType: 'Web Development', duration: '30 days', basePrice: '5000.00', gstRate: 18, discountDisplay: '0%', finalPriceWithGst: '5900.00' },
      { serviceType: 'SEO Optimization', duration: '15 days', basePrice: '3000.00', gstRate: 18, discountDisplay: '5%', finalPriceWithGst: '3255.00' },
    ],
    subtotal: '8000.00',
    totalGST: '1440.00',
    totalDiscount: '150.00',
    totalAmount: '9155.00',
    amountReceived: '5000.00',
    balanceAmount: '4155.00',
    terms: 'Payment due within 30 days. Late fees apply.',
    signature: null,
    bankAccountNumber: '123456789012',
    bankIFSC: 'SBIN0001234',
    bankName: 'State Bank of India, Main Branch',
    accountHolderName: 'Your Business Name',
  };

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      height: { xs: 'auto', md: '100vh' },
      backgroundColor: '#f9fafb'
    }}>
      {/* Left side: Invoice Preview */}
      <Box sx={{
        width: { xs: '100%', md: '66.67%' },
        p: { xs: 2, sm: 3 },
        overflow: 'auto',
        order: { xs: 2, md: 1 }
      }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{
          fontWeight: 700,
          color: '#333',
          letterSpacing: 1,
          fontSize: { xs: '1.5rem', sm: '2rem' }
        }}>
          Invoice Preview
        </Typography>
        <Box sx={{
          maxWidth: '800px',
          mx: 'auto',
          overflow: 'auto',
          borderRadius: 2,
          boxShadow: 3,
          backgroundColor: '#fff'
        }}>
          <Box sx={{
            p: { xs: 1, sm: 2, md: 3 },
            minWidth: { xs: '600px', sm: '700px', md: '800px' },
            width: '100%',
            
          }}>
            <SelectedThemeComponent invoice={sampleInvoice} customColors={customColors} />
          </Box>
        </Box>
      </Box>

      {/* Right side: Theme and Color Customization */}
      <Box sx={{
        width: { xs: '100%', md: '33.33%' },
        backgroundColor: '#fff',
        boxShadow: 3,
        p: { xs: 2, sm: 3 },
        overflow: 'auto',
        order: { xs: 1, md: 2 }
      }}>
        <Typography variant="h5" component="h2" gutterBottom sx={{
          fontWeight: 700,
          color: '#333',
          fontSize: { xs: '1.25rem', sm: '1.5rem' }
        }}>
          Choose Template Theme
        </Typography>
        <Grid container spacing={2} sx={{ mb: 4 }}>
          {showAllThemes ? themes.map((theme) => (
            <Grid size={{ xs: 4 }} key={theme.id}>
              <Card
                onClick={() => setSelectedTheme(theme.id)}
                sx={{
                  cursor: 'pointer',
                  border: selectedTheme === theme.id ? '3px solid #1976d2' : '2px solid #e0e0e0',
                  backgroundColor: selectedTheme === theme.id ? '#e3f2fd' : '#fff',
                  transition: 'all 0.3s ease',
                  boxShadow: selectedTheme === theme.id ? '0 4px 8px rgba(25, 118, 210, 0.2)' : '0 1px 3px rgba(0, 0, 0, 0.1)',
                  '&:hover': {
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
                  },
                }}
              >
                <CardMedia
                  component="img"
                  image={theme.image}
                  alt={`${theme.name} Theme`}
                  sx={{
                    height: { xs: 70, sm: 90 },
                    objectFit: 'cover',
                  }}
                />
                <CardContent sx={{ padding:'8px', paddingBottom:'8px !important', textAlign: 'center' }}>
                  <Typography variant="body2" sx={{
                    fontWeight: 600,
                    color: '#555',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}>
                    {theme.name}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )) : (
            <>
              {themes.slice(0, 5).map((theme) => (
                <Grid size={{ xs: 4 }} key={theme.id}>
                  <Card
                    onClick={() => setSelectedTheme(theme.id)}
                    sx={{
                      cursor: 'pointer',
                      border: selectedTheme === theme.id ? '3px solid #1976d2' : '2px solid #e0e0e0',
                      backgroundColor: selectedTheme === theme.id ? '#e3f2fd' : '#fff',
                      transition: 'all 0.3s ease',
                      boxShadow: selectedTheme === theme.id ? '0 4px 8px rgba(25, 118, 210, 0.2)' : '0 1px 3px rgba(0, 0, 0, 0.1)',
                      '&:hover': {
                        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
                      },
                    }}
                  >
                    <CardMedia
                      component="img"
                      image={theme.image}
                      alt={`${theme.name} Theme`}
                      sx={{
                        height: { xs: 70, sm: 90 },
                        objectFit: 'cover',
                      }}
                    />
                       
                    <CardContent sx={{ padding:'8px', paddingBottom:'8px !important', textAlign: 'center' }}>
                      <Typography variant="body2" sx={{
                        fontWeight: 600,
                        color: '#555',
                        fontSize: { xs: '0.75rem', sm: '0.875rem' }
                      }}>
                        {theme.name}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
              <Grid size={{ xs: 4 }} key="show-all">
                <Card
                  onClick={() => setShowAllThemes(true)}
                  sx={{
                    cursor: 'pointer',
                    border: '2px solid #e0e0e0',
                    backgroundColor: '#fff',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    '&:hover': {
                      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
                    },
                  }}
                >
                  <CardContent sx={{ padding:'8px', paddingBottom:'8px !important',textAlign: 'center', height: '125px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body2" sx={{
                      fontWeight: 600,
                      color: '#555',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}>
                      See All
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
        </Grid>

        <Typography variant="h5" component="h2" gutterBottom sx={{
          fontWeight: 700,
          color: '#333',
          mt: 4,
          fontSize: { xs: '1.25rem', sm: '1.5rem' }
        }}>
          Color Customization
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <input
              type="color"
              value={customColors.primary.startsWith('rgba') ? '#' + customColors.primary.match(/\d+/g).slice(0, 3).map(x => parseInt(x).toString(16).padStart(2, '0')).join('') : customColors.primary}
              onChange={(e) => {
                const hex = e.target.value;
                const r = parseInt(hex.slice(1, 3), 16);
                const g = parseInt(hex.slice(3, 5), 16);
                const b = parseInt(hex.slice(5, 7), 16);
                handleColorChange('primary', { r, g, b, a: 1 });
              }}
              style={{
                width: '128px',
                height: '48px',
                border: '2px solid #e0e0e0',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            />
          </Box>

          <Button
            variant="contained"
            color="primary"
            onClick={handleSaveChanges}
            sx={{
              mt: 2,
              fontSize: '1.1rem',
              fontWeight: 600,
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            Save Theme
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ThemeSelector;
