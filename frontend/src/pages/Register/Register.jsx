import React, { useState, useContext, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { UserProfileContext } from '../../context/UserProfileContext';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Input,
  FormControl,
  FormLabel,
  LinearProgress,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import OtpInput from '../../components/OtpInput';

const Register = () => {
  const navigate = useNavigate();
  const { updateToken } = useContext(UserProfileContext);
  const [form, setForm] = useState({
    businessName: '',
    businessEmail: '',
    phone: '',
    gst: '',
    pan: '',
    address: '',
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoUploaded, setLogoUploaded] = useState(false);
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpVerified, setOtpVerified] = useState(false);
  const [token, setToken] = useState('');
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    if (e.target.name === 'logo') {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setForm({ ...form, logo: reader.result });
          setLogoPreview(reader.result);
          setLogoUploaded(true);
        };
        reader.readAsDataURL(file);
      }
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const sendOtp = async () => {
    const { businessName, businessEmail, phone, gst, pan, address } = form;
    if (!businessName || !businessEmail || !phone) {
      toast.error('Please fill all mandatory fields', );
      return;
    }
    if (!businessEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      toast.error('Invalid email format');
      return;
    }
    if (!phone.match(/^[0-9]{10}$/)) {
      toast.error('Invalid phone number');
      return;
    }
    if (gst && !gst.match(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)) {
      toast.error('Invalid GST number');
      return;
    }
    if (pan && !pan.match(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)) {
      toast.error('Invalid PAN number');
      return;
    }
    try {
      // Send user details to backend for registration
      const formData = new FormData();
      formData.append('businessName', businessName);
      formData.append('businessEmail', businessEmail);
      formData.append('phone', phone);

      formData.append('gst', gst);
      formData.append('pan', pan);
      formData.append('address', address);
      if (form.logo) {
        formData.append('logo', form.logo);
      }

      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        toast.success('OTP sent to your email');
        setShowOtp(true);
        setResendDisabled(true);
        setCountdown(60); // 60 seconds countdown
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              setResendDisabled(false);
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        toast.error(data.error || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Failed to send OTP');
    }
  };

  const verifyOtp = async () => {
    if (!otp) {
      toast.error('Please enter OTP');
      return;
    }
    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-register-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: form.businessEmail, otp }),
      });
      const data = await response.json();
      if (response.ok) {
        setOtpVerified(true);
        setToken(data.token);
        toast.success('OTP verified');
      } else {
        toast.error(data.error || 'OTP verification failed');
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error('OTP verification failed');
    }
  };

  const register = () => {
    updateToken(token);
    toast.success('Registration successful');
    navigate('/dashboard');
  };



  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: 2,
      }}
    >
      <Paper
        elevation={10}
        sx={{
          padding: 2,
          maxWidth: 600,
          width: '100%',
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 5,
            background: 'linear-gradient(90deg, #e74c3c, #f39c12, #27ae60, #3498db)',
            backgroundSize: '400% 400%',
            animation: 'gradientShift 4s ease infinite',
            '@keyframes gradientShift': {
              '0%': { backgroundPosition: '0% 50%' },
              '50%': { backgroundPosition: '100% 50%' },
              '100%': { backgroundPosition: '0% 50%' },
            },
          },
        }}
      >
        <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ fontWeight: 700, color: '#2c3e50' }}>
          Register
        </Typography>

        <TextField
          fullWidth
          label="Business Name"
          name="businessName"
          value={form.businessName}
          onChange={handleChange}
          required
          margin="dense"
          variant="outlined"
          size="medium"
        />

        <TextField
          fullWidth
          label="Business Email"
          name="businessEmail"
          type="email"
          value={form.businessEmail}
          onChange={handleChange}
          required
          margin="dense"
          variant="outlined"
          size="medium"
        />

        <TextField
          fullWidth
          label="Phone Number"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          required
          margin="dense"
          variant="outlined"
          size="medium"
        />

        <TextField
          fullWidth
          label="GST Number (optional)"
          name="gst"
          value={form.gst}
          onChange={handleChange}
          margin="dense"
          variant="outlined"
          size="medium"
        />

        <TextField
          fullWidth
          label="PAN Number (optional)"
          name="pan"
          value={form.pan}
          onChange={handleChange}
          margin="dense"
          variant="outlined"
          size="medium"
        />

        <TextField
          fullWidth
          label="Address (optional)"
          name="address"
          value={form.address}
          onChange={handleChange}
          margin="dense"
          variant="outlined"
          multiline
          rows={2}
          size="medium"
        />

        <Box sx={{ mt: 1, mb: 1 }}>
          <Typography variant="h6" sx={{ mb: 0.5, color: '#2c3e50', fontSize: '1rem' }}>
            Upload Logo
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              border: logoUploaded ? '2px solid #27ae60' : '2px dashed #3498db',
              borderRadius: 2,
              padding: 2,
              backgroundColor: logoUploaded ? '#d4edda' : '#f8f9fa',
              cursor: 'pointer',
              transition: 'background-color 0.3s',
            }}
            onClick={() => fileInputRef.current.click()}
          >
            {logoUploaded ? (
              <CheckCircleIcon sx={{ fontSize: 36, color: '#27ae60', mb: 0.5 }} />
            ) : (
              <CloudUploadIcon sx={{ fontSize: 36, color: '#3498db', mb: 0.5 }} />
            )}
            <Typography variant="body2" sx={{ color: '#7f8c8d', textAlign: 'center', fontSize: '0.9rem' }}>
              {logoUploaded ? 'Logo uploaded successfully' : 'Click to upload your logo'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#95a5a6', textAlign: 'center' }}>
              JPG, PNG, JPEG
            </Typography>
          </Box>
          <Input
            type="file"
            name="logo"
            accept="image/*"
            onChange={handleChange}
            inputRef={fileInputRef}
            sx={{ display: 'none' }}
          />

        </Box>

        {!showOtp ? (
          <Button
            fullWidth
            variant="contained"
            color="primary"
            onClick={sendOtp}
            sx={{ mt: 1, py: 1.2, fontSize: '1rem', fontWeight: 600 }}
          >
            Send OTP
          </Button>
        ) : (
          <>
            <Box sx={{ position: 'relative', mt: 2, mb: 2 }}>
              <Box sx={{ border: '1px solid #ccc', borderRadius: 1, padding: 2, display: 'flex', justifyContent: 'center', backgroundColor: 'light-dark(rgb(232, 240, 254), rgba(70, 90, 126, 0.4)) ' }}>
                <OtpInput value={otp} onChange={setOtp} numInputs={6} />
              </Box>
            </Box>

            {otpVerified ? (
              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={register}
                sx={{ mt: 1, py: 1.2, fontSize: '1rem', fontWeight: 600 }}
              >
                Register
              </Button>
            ) : (
              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={verifyOtp}
                sx={{ mt: 1, py: 1.2, fontSize: '1rem', fontWeight: 600 }}
              >
                Verify OTP
              </Button>
            )}

            <Button
              fullWidth
              variant="outlined"
              onClick={sendOtp}
              disabled={resendDisabled}
              sx={{ mt: 1, py: 1.2 }}
            >
              {resendDisabled ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
            </Button>
            {resendDisabled && (
              <LinearProgress variant="determinate" value={(countdown / 60) * 100} sx={{ mt: 0.5 }} />
            )}
          </>
        )}

        <Typography variant="body2" align="center" sx={{ mt: 2, color: '#7f8c8d' }}>
          Already have an account? <Link to="/login" style={{ color: '#3498db', textDecoration: 'none' }}>Login here</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Register;
