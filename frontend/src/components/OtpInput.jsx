import React, { useState, useRef } from 'react';
import { Box } from '@mui/material';

const OtpInput = ({ value, onChange, numInputs = 6 }) => {
  const [otp, setOtp] = useState(value.split(''));
  const inputRefs = useRef([]);

  const handleChange = (e, index) => {
    const val = e.target.value;
    if (isNaN(val)) return;

    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    onChange(newOtp.join(''));

    // Move to next input
    if (val && index < numInputs - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
      {Array.from({ length: numInputs }, (_, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          maxLength="1"
          value={otp[index] || ''}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          style={{
            width: '40px',
            height: '40px',
            fontSize: '20px',
            textAlign: 'center',
            border: '1px solid #ccc',
            borderRadius: '4px',
            outline: 'none',
            background:'white'
          }}
        />
      ))}
    </Box>
  );
};

export default OtpInput;
