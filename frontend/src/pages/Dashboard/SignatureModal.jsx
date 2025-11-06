import React, { useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  Button,
  IconButton,
  Card,
  CardContent,
} from '@mui/material';
import { Close, UploadFile, CheckBoxOutlineBlank } from '@mui/icons-material';

const SignatureModal = ({ onClose, onSave }) => {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null); // 'upload' or 'empty'

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
        setSelectedOption('upload');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEmptySignatureClick = () => {
    setSelectedOption('empty');
    setUploadedImage(null);
  };

  const handleSave = () => {
    if (selectedOption === 'upload' && uploadedImage) {
      onSave(uploadedImage);
    } else if (selectedOption === 'empty') {
      // For empty signature, save a special value to indicate empty box
      onSave('empty');
    }
    onClose();
  };

  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: { xs: '95%', sm: '80%', md: '70%', lg: 600 },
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
      aria-labelledby="signature-modal-title"
      aria-describedby="signature-modal-description"
    >
      <Box sx={style}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography sx={{color: '#007bff',fontSize: '1.7rem'}} id="signature-modal-title" variant="h6" component="h2">
            Add Signature
          </Typography>
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
        <Box display="flex" gap={2} justifyContent="center" mb={3}>
          <Card
            sx={{
              width: 200,
              height: 150,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              border: selectedOption === 'upload' ? '2px solid #1976d2' : '1px solid #ddd',
              '&:hover': { borderColor: '#1976d2' },
            }}
            onClick={() => document.querySelector('input[type="file"]').click()}
          >
            <CardContent sx={{ textAlign: 'center' }}>
              <UploadFile sx={{ fontSize: 40, color: '#1976d2' }} />
              <Typography variant="body2" sx={{ mt: 1 }}>
                Upload Signature from Desktop
              </Typography>
            </CardContent>
            <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
          </Card>
          <Card
            sx={{
              width: 200,
              height: 150,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              border: selectedOption === 'empty' ? '2px solid #1976d2' : '1px solid #ddd',
              '&:hover': { borderColor: '#1976d2' },
            }}
            onClick={handleEmptySignatureClick}
          >
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckBoxOutlineBlank sx={{ fontSize: 40, color: '#1976d2' }} />
              <Typography variant="body2" sx={{ mt: 1 }}>
                Show Empty Signature Box
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box display="flex" justifyContent="flex-end" gap={2}>
          <Button onClick={onClose} variant="outlined">
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained">
            Save Signature
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default SignatureModal;
