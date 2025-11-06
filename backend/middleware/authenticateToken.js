const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not set');
      return res.status(500).json({ message: 'Server configuration error: JWT_SECRET not set' });
    }

    const authHeader = req.headers['authorization'];
    console.log('Authorization header:', authHeader);
    const token = authHeader && authHeader.split(' ')[1];
    console.log('Extracted token:', token);

    if (!token) {
      console.error('No token provided');
      return res.status(401).json({ message: 'No token provided' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) {
        console.error('Token verification failed:', err);
        return res.status(403).json({ message: 'Token verification failed' });
      }
      console.log('Token verified, user:', user);
      req.user = user;
      next();
    });
  } catch (error) {
    console.error('Error in authenticateToken middleware:', error);
    res.status(500).json({ message: 'Internal server error in auth middleware', error: error.message || error.toString() });
  }
};

module.exports = authenticateToken;
