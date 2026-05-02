import jwt from 'jsonwebtoken';
import  User  from '../models/User.js'

// Optional auth - sets req.user if valid token exists, continues without error if not
export const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.token;
    
    if (!authHeader) {
      req.user = null;
      return next();
    }

    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : authHeader;

    const decodedData = jwt.verify(token, process.env.JWT_SECRET || 'edusphere_secret');
    req.user = await User.findById(decodedData.userId || decodedData._id);
    next();
  } catch (error) {
    // Token invalid or expired - continue without user
    req.user = null;
    next();
  }
};

export const authMiddleware = async (req, res, next) => {
  try {
    // Get token from Authorization header (Bearer TOKEN format)
    const authHeader = req.headers.authorization || req.headers.token;
    
    if (!authHeader) {
      return res.status(403).json({
        message: "Please Login",
      });
    }

    // Extract token (support both "Bearer TOKEN" and direct token)
    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : authHeader;

    // Verify token
    const decodedData = jwt.verify(token, process.env.JWT_SECRET || 'edusphere_secret');
    
    // Get user from database using userId from token
    req.user = await User.findById(decodedData.userId || decodedData._id);
    
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    next();
  } catch (error) {
    res.status(401).json({ token: 'Invalid or expired token' });
  }
};

export const adminMiddleware = (req, res, next) => {
  try{
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
}catch(error){
  
  res.status(500).json({
      messege:error.message,
  })
}
};
