require('dotenv').config();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Customer = require('../models/Customer');

// Middleware to verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access token required' 
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access token required' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user in either Admin or Customer collection
    let user = null;
    try {
      user = await Admin.findById(decoded._id).lean();
      if (user) {
        user.userType = 'admin';
      }
    } catch (e) {
      // If not found in Admin, try Customer
      try {
        user = await Customer.findById(decoded._id).lean();
        if (user) {
          user.userType = 'customer';
        }
      } catch (e2) {
        // User not found
      }
    }

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Attach user to request
    req.user = user;
    req.userId = user._id;
    
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired token' 
    });
  }
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication required' 
    });
  }

  if (req.user.role !== 'Admin' && req.user.userType !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }

  next();
};

// Optional authentication - continues even if no token
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user
      req.user = null;
      req.userId = null;
      return next();
    }

    const token = authHeader.substring(7);
    
    if (!token) {
      req.user = null;
      req.userId = null;
      return next();
    }

    // Try to verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user
    let user = null;
    try {
      user = await Admin.findById(decoded._id).lean();
      if (user) {
        user.userType = 'admin';
      }
    } catch (e) {
      try {
        user = await Customer.findById(decoded._id).lean();
        if (user) {
          user.userType = 'customer';
        }
      } catch (e2) {
        // User not found
      }
    }

    req.user = user;
    req.userId = user ? user._id : null;
    
    next();
  } catch (error) {
    // Invalid token, continue without user
    req.user = null;
    req.userId = null;
    next();
  }
};

module.exports = {
  verifyToken,
  isAdmin,
  optionalAuth
};