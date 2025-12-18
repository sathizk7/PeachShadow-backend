require('dotenv').config();
const { connectDB } = require('../config/db');
const MenuItem = require('../models/MenuItem');
const UserRole = require('../models/UserRole');
const MenuPermission = require('../models/MenuPermission');

const seedMenuData = async () => {
  try {
    await connectDB();
    console.log('Connected to database');

    // Clear existing data
    await MenuItem.deleteMany({});
    await UserRole.deleteMany({});
    await MenuPermission.deleteMany({});
    console.log('Cleared existing menu data');

    // Create user roles
    const roles = await UserRole.insertMany([
      {
        role_name: 'admin',
        description: 'Administrator with full access',
        is_active: true,
        permissions: ['create', 'read', 'update', 'delete']
      },
      {
        role_name: 'customer',
        description: 'Customer with limited access',
        is_active: true,
        permissions: ['read']
      }
    ]);
    console.log('Created user roles:', roles.length);

    // Create menu items based on the original structure
    const menuItems = [
      // Headers
      {
        label: 'Menu',
        is_header: true,
        sort_order: 0,
        is_active: true
      },
      
      // Dashboard section
      {
        label: 'Dashboards',
        icon: 'ri-dashboard-2-line',
        link: '/#',
        sort_order: 1,
        is_active: true,
        admin_only: false
      },
      
      // Apps section  
      {
        label: 'Apps',
        icon: 'ri-apps-2-line',
        link: '/#',
        sort_order: 2,
        is_active: true,
        admin_only: false
      },

      // Pages section header
      {
        label: 'Pages',
        is_header: true,
        sort_order: 10,
        is_active: true
      },

      // Authentication
      {
        label: 'Authentication',
        icon: 'ri-account-circle-line',
        link: '/#',
        sort_order: 11,
        is_active: true,
        admin_only: false
      },

      // Pages
      {
        label: 'Pages',
        icon: 'ri-pages-line',
        link: '/#',
        sort_order: 12,
        is_active: true,
        admin_only: false
      },

      // Components header
      {
        label: 'Components',
        is_header: true,
        sort_order: 20,
        is_active: true
      },

      // Base UI
      {
        label: 'Base UI',
        icon: 'ri-pencil-ruler-2-line',
        link: '/#',
        sort_order: 21,
        is_active: true,
        admin_only: false
      },

      // Admin only sections
      {
        label: 'Admin Panel',
        icon: 'ri-admin-line',
        link: '/#',
        sort_order: 30,
        is_active: true,
        admin_only: true
      }
    ];

    const savedMenuItems = await MenuItem.insertMany(menuItems);
    console.log('Created menu items:', savedMenuItems.length);

    // Find parent menu items for creating submenu items
    const dashboardMenu = savedMenuItems.find(item => item.label === 'Dashboards');
    const appsMenu = savedMenuItems.find(item => item.label === 'Apps');
    const authMenu = savedMenuItems.find(item => item.label === 'Authentication');
    const pagesMenu = savedMenuItems.find(item => item.label === 'Pages');
    const baseUIMenu = savedMenuItems.find(item => item.label === 'Base UI');
    const adminMenu = savedMenuItems.find(item => item.label === 'Admin Panel');

    // Create submenu items
    const subMenuItems = [
      // Dashboard submenu
      {
        parent_id: dashboardMenu._id,
        label: 'Analytics',
        link: '/dashboard-analytics',
        sort_order: 1,
        is_active: true,
        admin_only: false
      },
      {
        parent_id: dashboardMenu._id,
        label: 'CRM',
        link: '/dashboard-crm',
        sort_order: 2,
        is_active: true,
        admin_only: false
      },
      {
        parent_id: dashboardMenu._id,
        label: 'Ecommerce',
        link: '/dashboard',
        sort_order: 3,
        is_active: true,
        admin_only: false
      },

      // Apps submenu
      {
        parent_id: appsMenu._id,
        label: 'Chat',
        link: '/apps-chat',
        sort_order: 1,
        is_active: true,
        admin_only: false
      },
      {
        parent_id: appsMenu._id,
        label: 'File Manager',
        link: '/apps-file-manager',
        sort_order: 2,
        is_active: true,
        admin_only: false
      },

      // Authentication submenu
      {
        parent_id: authMenu._id,
        label: 'Sign In',
        link: '/auth-signin-basic',
        sort_order: 1,
        is_active: true,
        admin_only: false
      },
      {
        parent_id: authMenu._id,
        label: 'Sign Up',
        link: '/auth-signup-basic',
        sort_order: 2,
        is_active: true,
        admin_only: false
      },

      // Pages submenu
      {
        parent_id: pagesMenu._id,
        label: 'Profile',
        link: '/pages-profile',
        sort_order: 1,
        is_active: true,
        admin_only: false
      },
      {
        parent_id: pagesMenu._id,
        label: 'Team',
        link: '/pages-team',
        sort_order: 2,
        is_active: true,
        admin_only: false
      },

      // Base UI submenu
      {
        parent_id: baseUIMenu._id,
        label: 'Alerts',
        link: '/ui-alerts',
        sort_order: 1,
        is_active: true,
        admin_only: false
      },
      {
        parent_id: baseUIMenu._id,
        label: 'Buttons',
        link: '/ui-buttons',
        sort_order: 2,
        is_active: true,
        admin_only: false
      },

      // Admin submenu
      {
        parent_id: adminMenu._id,
        label: 'Menu Management',
        link: '/admin/menus',
        sort_order: 1,
        is_active: true,
        admin_only: true
      },
      {
        parent_id: adminMenu._id,
        label: 'User Management',
        link: '/admin/users',
        sort_order: 2,
        is_active: true,
        admin_only: true
      }
    ];

    const savedSubMenuItems = await MenuItem.insertMany(subMenuItems);
    console.log('Created submenu items:', savedSubMenuItems.length);

    // Create some menu permissions
    const permissions = [
      // Customer permissions - allow basic navigation
      {
        menu_item_id: dashboardMenu._id,
        role_name: 'customer',
        can_view: true
      },
      {
        menu_item_id: appsMenu._id,
        role_name: 'customer',
        can_view: true
      },
      {
        menu_item_id: pagesMenu._id,
        role_name: 'customer',
        can_view: true
      }
    ];

    const savedPermissions = await MenuPermission.insertMany(permissions);
    console.log('Created menu permissions:', savedPermissions.length);

    console.log('\n✅ Menu data seeding completed successfully!');
    console.log('\nCreated:');
    console.log(`- ${roles.length} user roles`);
    console.log(`- ${savedMenuItems.length} main menu items`);
    console.log(`- ${savedSubMenuItems.length} submenu items`);
    console.log(`- ${savedPermissions.length} menu permissions`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding menu data:', error);
    process.exit(1);
  }
};

// Run the seeding function
seedMenuData();