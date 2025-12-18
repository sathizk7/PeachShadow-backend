require('dotenv').config();
const MenuItem = require('../models/MenuItem');
const MenuPermission = require('../models/MenuPermission');
const Admin = require('../models/Admin');
const Customer = require('../models/Customer');

// Helper function to build hierarchical menu structure
const buildMenuHierarchy = (items) => {
  const itemMap = new Map();
  const roots = [];

  // Create map of all items with converted IDs
  items.forEach(item => {
    const itemObj = item.toObject ? item.toObject() : item;
    itemMap.set(itemObj._id.toString(), { ...itemObj, subItems: [] });
  });

  // Build hierarchy
  items.forEach(item => {
    const itemObj = item.toObject ? item.toObject() : item;
    const itemId = itemObj._id.toString();
    
    if (itemObj.parent_id) {
      const parentId = itemObj.parent_id.toString();
      const parent = itemMap.get(parentId);
      if (parent) {
        parent.subItems.push(itemMap.get(itemId));
      }
    } else {
      roots.push(itemMap.get(itemId));
    }
  });

  return roots;
};

// Helper function to check user permissions
const checkUserPermissions = async (user) => {
  try {
    if (!user) return { role: 'guest', access_list: [] };
    
    // For admin users, use existing role and access_list
    if (user.role) {
      return {
        role: user.role.toLowerCase(),
        access_list: user.access_list || [],
        isAdmin: user.role === 'Admin'
      };
    }
    
    // For customer users, default role
    return {
      role: 'customer',
      access_list: [],
      isAdmin: false
    };
  } catch (error) {
    console.error('Error checking user permissions:', error);
    return { role: 'guest', access_list: [] };
  }
};

// Get menus for a specific user based on their role
const getMenusByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get user (check both Admin and Customer collections)
    let user = null;
    try {
      user = await Admin.findById(userId).lean();
    } catch (e) {
      // If not found in Admin, try Customer
      user = await Customer.findById(userId).lean();
    }

    const userPermissions = await checkUserPermissions(user);
    
    let menuQuery = { is_active: true };
    
    // If user is not admin, exclude admin-only menus
    if (!userPermissions.isAdmin) {
      menuQuery.admin_only = { $ne: true };
    }

    // Get base menu items
    let menuItems = await MenuItem.find(menuQuery).sort({ sort_order: 1 }).lean();

    // Filter by permissions if not admin
    if (!userPermissions.isAdmin && menuItems.length > 0) {
      // Get menu permissions for user's role
      const permissions = await MenuPermission.find({
        role_name: userPermissions.role,
        can_view: true
      }).lean();

      const allowedMenuIds = new Set(permissions.map(p => p.menu_item_id.toString()));
      
      // Filter menus based on permissions (allow items with no specific permissions)
      menuItems = menuItems.filter(item => {
        // Always allow header items
        if (item.is_header) return true;
        
        // Check if item has specific permissions defined
        const hasPermissions = permissions.some(p => 
          p.menu_item_id.toString() === item._id.toString()
        );
        
        // If no specific permissions defined, allow by default
        // If permissions defined, check if user role is allowed
        return !hasPermissions || allowedMenuIds.has(item._id.toString());
      });
    }

    // Build hierarchical structure
    const hierarchy = buildMenuHierarchy(menuItems);
    
    res.json({
      success: true,
      data: hierarchy
    });
  } catch (error) {
    console.error('Error fetching user menus:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Get full menu hierarchy (admin use)
const getMenuHierarchy = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ is_active: true })
      .sort({ sort_order: 1 })
      .lean();
    
    const hierarchy = buildMenuHierarchy(menuItems);
    
    res.json({
      success: true,
      data: hierarchy
    });
  } catch (error) {
    console.error('Error fetching menu hierarchy:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Get all menu items (flat list for admin)
const getAllMenus = async (req, res) => {
  try {
    const menuItems = await MenuItem.find()
      .sort({ sort_order: 1 })
      .lean();
    
    res.json({
      success: true,
      data: menuItems
    });
  } catch (error) {
    console.error('Error fetching all menus:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Create new menu item
const createMenuItem = async (req, res) => {
  try {
    const menuItem = new MenuItem(req.body);
    const savedItem = await menuItem.save();
    
    res.status(201).json({
      success: true,
      data: savedItem
    });
  } catch (error) {
    console.error('Error creating menu item:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Update menu item
const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const menuItem = await MenuItem.findByIdAndUpdate(
      id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!menuItem) {
      return res.status(404).json({ 
        success: false, 
        message: 'Menu item not found' 
      });
    }
    
    res.json({
      success: true,
      data: menuItem
    });
  } catch (error) {
    console.error('Error updating menu item:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Delete menu item
const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const menuItem = await MenuItem.findByIdAndDelete(id);
    
    if (!menuItem) {
      return res.status(404).json({ 
        success: false, 
        message: 'Menu item not found' 
      });
    }
    
    // Also delete any permissions related to this menu item
    await MenuPermission.deleteMany({ menu_item_id: id });
    
    res.json({
      success: true,
      message: 'Menu item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting menu item:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Create menu permission
const createMenuPermission = async (req, res) => {
  try {
    const { menu_item_id, role_name, can_view = true } = req.body;
    
    const permission = new MenuPermission({
      menu_item_id,
      role_name,
      can_view
    });
    
    const savedPermission = await permission.save();
    
    res.status(201).json({
      success: true,
      data: savedPermission
    });
  } catch (error) {
    console.error('Error creating menu permission:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Get menu permissions
const getMenuPermissions = async (req, res) => {
  try {
    const permissions = await MenuPermission.find()
      .populate('menu_item_id')
      .lean();
    
    res.json({
      success: true,
      data: permissions
    });
  } catch (error) {
    console.error('Error fetching menu permissions:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

module.exports = {
  getMenusByUser,
  getMenuHierarchy,
  getAllMenus,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  createMenuPermission,
  getMenuPermissions
};