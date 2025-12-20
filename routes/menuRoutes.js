const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin, optionalAuth } = require('../middleware/auth');
const {
  getMenusByUser,
  getMenuHierarchy,
  getAllMenus,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  createMenuPermission,
  getMenuPermissions
} = require('../controller/menuController');

// Public routes with optional authentication
router.get('/user/:userId', optionalAuth, getMenusByUser);    // Get menus for specific user
router.get('/hierarchy', optionalAuth, getMenuHierarchy);     // Get menu hierarchy

// Admin routes (require admin authentication)
router.get('/', verifyToken, isAdmin, getAllMenus);           // Get all menu items (flat list)
router.post('/', verifyToken, isAdmin, createMenuItem);       // Create new menu item
router.put('/:id', verifyToken, isAdmin, updateMenuItem);     // Update menu item
router.delete('/:id', verifyToken, isAdmin, deleteMenuItem);  // Delete menu item

// Permission management routes (admin only)
router.post('/permissions', verifyToken, isAdmin, createMenuPermission);  // Create menu permission
router.get('/permissions', verifyToken, isAdmin, getMenuPermissions);     // Get all menu permissions

module.exports = router;