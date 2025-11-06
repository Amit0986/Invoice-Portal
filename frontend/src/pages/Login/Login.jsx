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
  LinearProgress,
} from '@mui/material';
import OtpInput from '../../components/OtpInput';

const Login = () => {
  const navigate = useNavigate();
  const { updateToken } = useContext(UserProfileContext);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpVerified, setOtpVerified] = useState(false);
  const [token, setToken] = useState('');

  const sendOTP = async () => {
    setError('');
    if (!email) {
      toast.error('Email is required',);
      setError('Email is required');
      return;
    }
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success('OTP sent to your email',);
        setOtpSent(true);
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
        toast.error(data.error || 'Failed to send OTP',);
        setError(data.error || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      toast.error('Failed to send OTP',);
      setError('Failed to send OTP');
    }
  };

  const resendOTP = async () => {
    await sendOTP();
  };

  const verifyOTP = async () => {
    setError('');
    if (!email || !otp) {
      toast.error('Email and OTP are required',);
      setError('Email and OTP are required');
      return;
    }
    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();
      if (response.ok) {
        setOtpVerified(true);
        setToken(data.token);
        toast.success('OTP verified',);
      } else {
        toast.error(data.error || 'OTP verification failed',);
        setError(data.error || 'OTP verification failed');
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      toast.error('OTP verification failed',);
      setError('OTP verification failed');
    }
  };

  const login = () => {
    updateToken(token);
    toast.success('Login successful',);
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
          padding: 4,
          maxWidth: 450,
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
          Login
        </Typography>

        <TextField
          fullWidth
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          margin="normal"
          variant="outlined"
        />

        {!otpSent ? (
          <Button
            fullWidth
            variant="contained"
            color="primary"
            onClick={sendOTP}
            sx={{ mt: 2, py: 1.5, fontSize: '1.1rem', fontWeight: 600 }}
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
                onClick={login}
                sx={{ mt: 2, py: 1.5, fontSize: '1.1rem', fontWeight: 600 }}
              >
                Login
              </Button>
            ) : (
              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={verifyOTP}
                sx={{ mt: 2, py: 1.5, fontSize: '1.1rem', fontWeight: 600 }}
              >
                Verify OTP
              </Button>
            )}

            <Button
              fullWidth
              variant="outlined"
              onClick={resendOTP}
              disabled={resendDisabled}
              sx={{ mt: 2, py: 1.5 }}
            >
              {resendDisabled ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
            </Button>
            {resendDisabled && (
              <LinearProgress variant="determinate" value={(countdown / 60) * 100} sx={{ mt: 1 }} />
            )}
          </>
        )}

        <Typography variant="body2" align="center" sx={{ mt: 2, color: '#7f8c8d' }}>
          Not registered? <Link to="/register" style={{ color: '#3498db', textDecoration: 'none' }}>Register here</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;
