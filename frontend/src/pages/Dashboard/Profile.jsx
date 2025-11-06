import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { Box, Typography, Button, TextField, Avatar, Grid, Paper, IconButton } from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import { UserProfileContext } from '../../context/UserProfileContext';

const Profile = () => {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error('UserProfileContext must be used within a UserProfileProvider');
  }
  const { userProfile, setUserProfile, fetchUserProfile } = context;
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    businessEmail: '',
    phone: '',
    gst: '',
    pan: '',
    address: '',
    website: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        businessName: userProfile.businessName || '',
        businessEmail: userProfile.businessEmail || '',
        phone: userProfile.phone || '',
        gst: userProfile.gst || '',
        pan: userProfile.pan || '',
        address: userProfile.address || '',
        website: userProfile.website || '',
      });
    }
  }, [userProfile]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setSelectedFile(null);
      setPreview(null);
      return;
    }
    if (!file.name || file.name === 'undefined' || file.name.includes('undefined') || file.size === 0) {
      setSelectedFile(null);
      setPreview(null);
      toast.error('Invalid file selected');
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleEditToggle = () => {
    setEditMode(!editMode);
    setSelectedFile(null);
    setPreview(null);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');

      // Upload logo if selected
      if (selectedFile) {
        const formDataUpload = new FormData();
        formDataUpload.append('logo', selectedFile);
        const uploadResponse = await fetch('http://localhost:5000/api/auth/user/logo', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataUpload,
        });
        if (!uploadResponse.ok) {
          toast.error('Failed to upload logo');
          return;
        }
        const uploadData = await uploadResponse.json();
        // Update user logo in context
        setUserProfile(prev => ({ ...prev, logo: uploadData.logo }));
        // Fetch full user profile to ensure consistency
        await fetchUserProfile();
      }

      // Update profile details
      const response = await fetch('http://localhost:5000/api/auth/user/details', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        const data = await response.json();
        setUserProfile(prev => ({ ...prev, ...data }));
        setEditMode(false);
        setSelectedFile(null);
        setPreview(null);
        toast.success('Profile updated successfully');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Error updating profile');
    }
  };

  if (!userProfile) {
    return <div>Loading profile...</div>;
  }

  return (
    <Box sx={{ minHeight:'100vh', padding: '20px', backgroundColor: '#f9fafb', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
      <Typography variant="h4" component="h2" sx={{ textAlign: 'center', color: '#333', fontWeight: 700, letterSpacing: '1px', marginBottom: '20px' }}>
        Profile
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '30px', marginBottom: '20px' }}>
        {editMode ? (
          <>
            <Button variant="contained" color="primary" onClick={handleSave}>
              Save
            </Button>
            <Button variant="contained" color="secondary" onClick={handleEditToggle}>
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="contained" color="primary" onClick={handleEditToggle}>
            Edit
          </Button>
        )}
      </Box>

      <Box sx={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
        <Box sx={{ position: 'relative', width: '160px', height: '160px', flexShrink: 0 }}>
          <Avatar
            src={preview || (userProfile.logo && userProfile.logo !== 'undefined' && userProfile.logo !== null && userProfile.logo !== '' ? (userProfile.logo.startsWith('/uploads') ? `http://localhost:5000${userProfile.logo}` : userProfile.logo) : null)}
            alt="Business Logo"
            sx={{ width: '160px', height: '160px', border: '2px solid #ddd' }}
          >
            {userProfile.businessName ? userProfile.businessName.charAt(0).toUpperCase() : 'N'}
          </Avatar>
          {editMode && (
            <IconButton
              component="label"
              sx={{
                position: 'absolute',
                bottom: '5px',
                right: '5px',
                backgroundColor: '#31506de3',
                color: 'white',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                border: '2px solid white',
                '&:hover': { backgroundColor: '#007bff' }
              }}
            >
              <EditIcon fontSize="small" />
              <input
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </IconButton>
          )}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%', minWidth: 0, marginBottom: '20px' }}>
          <TextField
            label="Business Name"
            name="businessName"
            value={editMode ? formData.businessName : userProfile.businessName}
            onChange={handleChange}
            InputProps={{ readOnly: !editMode }}
            fullWidth
          />
          <TextField
            label="Business Email"
            name="businessEmail"
            value={editMode ? formData.businessEmail : userProfile.businessEmail}
            onChange={handleChange}
            InputProps={{ readOnly: !editMode }}
            fullWidth
          />
          <Grid container spacing={2}>
            <Grid size={{ md: 6 }}>
              <TextField
                label="Phone"
                name="phone"
                value={editMode ? formData.phone : userProfile.phone}
                onChange={handleChange}
                InputProps={{ readOnly: !editMode }}
                fullWidth
              />
            </Grid>
            <Grid size={{ md: 6 }}>
              <TextField
                label="GST"
                name="gst"
                value={editMode ? formData.gst : userProfile.gst}
                onChange={handleChange}
                InputProps={{ readOnly: !editMode }}
                fullWidth
              />
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid size={{ md: 6 }}>
              <TextField
                label="PAN"
                name="pan"
                value={editMode ? formData.pan : userProfile.pan}
                onChange={handleChange}
                InputProps={{ readOnly: !editMode }}
                fullWidth
              />
            </Grid>

            <Grid size={{ md: 6 }}>
              <TextField
            label="Website (optional)"
            name="website"
            value={editMode ? formData.website : (userProfile.website || '-')}
            onChange={handleChange}
            InputProps={{ readOnly: !editMode }}
            fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label="Address"
                name="address"
                value={editMode ? formData.address : userProfile.address}
                onChange={handleChange}
                InputProps={{ readOnly: !editMode }}
                fullWidth
              />
            </Grid>
          </Grid>

        </Box>
      </Box>
    </Box>
  );
};

export default Profile;

