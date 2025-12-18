# Backend Integration Guide: Dynamic Menu System

## 🚀 Backend Implementation Complete

The dynamic menu system has been successfully integrated into your existing PeachShadow backend at `/Users/sathizk7/Developer/Personal/PeachShadow-backend`.

### 📁 Files Created/Modified

#### New Models
- `models/MenuItem.js` - Core menu item model
- `models/UserRole.js` - User roles for permissions
- `models/MenuPermission.js` - Role-based menu permissions

#### New Controllers
- `controller/menuController.js` - Menu CRUD operations and hierarchy building

#### New Routes
- `routes/menuRoutes.js` - RESTful menu API endpoints

#### New Middleware
- `middleware/auth.js` - Authentication middleware for menu routes

#### New Scripts
- `scripts/seedMenuData.js` - Script to populate initial menu data

#### Modified Files
- `api/index.js` - Added menu routes registration
- `package.json` - Added seeding script commands

## 🔧 Getting Started

### 1. Install Dependencies (if needed)
```bash
cd /Users/sathizk7/Developer/Personal/PeachShadow-backend
npm install
```

### 2. Set Environment Variables
Ensure your `.env` file includes:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/peachshadow

# JWT Secrets
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_SECRET_FOR_VERIFY=your_verify_secret_here

# Encryption
ENCRYPT_PASSWORD=your_encrypt_password_here

# Server
PORT=5001
```

### 3. Seed Initial Menu Data
```bash
# Populate the database with sample menu structure
npm run seed:menus
```

This will create:
- User roles (admin, customer)
- Hierarchical menu structure
- Initial permissions

### 4. Start the Backend Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:5001` (or your configured PORT).

## 📋 API Endpoints

### Public Endpoints
- `GET /v1/menus/user/:userId` - Get menus for specific user
- `GET /v1/menus/hierarchy` - Get complete menu hierarchy

### Admin Endpoints (require authentication)
- `GET /v1/menus/` - Get all menu items (flat list)
- `POST /v1/menus/` - Create new menu item
- `PUT /v1/menus/:id` - Update menu item
- `DELETE /v1/menus/:id` - Delete menu item
- `GET /v1/menus/permissions` - Get menu permissions
- `POST /v1/menus/permissions` - Create menu permission

## 🔐 Authentication Integration

The system uses your existing authentication:
- **Admin users**: Use existing `Admin` model with `role: 'Admin'`
- **Customer users**: Use existing `Customer` model
- **JWT tokens**: Compatible with your current JWT implementation

### Authentication Flow
1. User logs in via `/v1/auth/login`
2. Receives JWT token
3. Frontend calls `/v1/menus/user/:userId` with token
4. Backend returns role-appropriate menu structure

## 📊 Database Schema

### MenuItem Collection
```javascript
{
  _id: ObjectId,
  parent_id: ObjectId, // Reference to parent menu
  label: String,       // Display text
  icon: String,        // CSS icon class
  link: String,        // Route URL
  sort_order: Number,  // Display order
  is_active: Boolean,  // Enabled/disabled
  is_header: Boolean,  // Section header
  badge_name: String,  // Badge text
  badge_color: String, // Badge color
  sub_items: String,   // Custom identifier
  permissions: [String], // Required permissions
  admin_only: Boolean, // Admin-only access
  createdAt: Date,
  updatedAt: Date
}
```

### MenuPermission Collection
```javascript
{
  _id: ObjectId,
  menu_item_id: ObjectId, // Reference to MenuItem
  role_name: String,      // Role name (admin/customer)
  can_view: Boolean,      // Permission flag
  createdAt: Date,
  updatedAt: Date
}
```

## 🎯 Usage Examples

### Get User Menus
```bash
curl -X GET "http://localhost:5001/v1/menus/user/USER_ID" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Menu Item (Admin)
```bash
curl -X POST "http://localhost:5001/v1/menus" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "New Menu",
    "icon": "ri-star-line",
    "link": "/new-page",
    "sort_order": 10,
    "is_active": true,
    "admin_only": false
  }'
```

### Set Menu Permission
```bash
curl -X POST "http://localhost:5001/v1/menus/permissions" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "menu_item_id": "MENU_ITEM_ID",
    "role_name": "customer",
    "can_view": true
  }'
```

## 🔧 Frontend Configuration

Update your frontend configuration to point to the backend:

**In `src/config.ts`:**
```typescript
const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:5001";
```

## 🔍 Testing the Integration

### 1. Test Backend Endpoints
```bash
# Test menu hierarchy
curl http://localhost:5001/v1/menus/hierarchy

# Test user-specific menus (replace with actual user ID)
curl http://localhost:5001/v1/menus/user/USER_ID_HERE
```

### 2. Test with Frontend
1. Start backend: `npm run dev`
2. Start frontend: `npm start` (in frontend directory)
3. Login as admin/customer
4. Navigate and verify dynamic menus load

## 📈 Performance Optimization

### Database Indexing
The models include optimal indexes for:
- Parent-child relationships (`parent_id`)
- Sorting (`sort_order`)
- Active status (`is_active`)
- Role permissions (`role_name`)

### Caching (Optional)
Add Redis caching for frequently accessed menus:

```javascript
// Example caching in menuController.js
const redis = require('redis');
const client = redis.createClient();

const getMenusByUser = async (req, res) => {
  const cacheKey = `menus:user:${req.params.userId}`;
  
  // Try cache first
  const cached = await client.get(cacheKey);
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  // Fetch from database...
  // Cache result for 5 minutes
  await client.setex(cacheKey, 300, JSON.stringify(result));
};
```

## 🐛 Troubleshooting

### Common Issues

**1. "Menu not loading"**
- Check backend server is running: `npm run dev`
- Verify database connection in logs
- Test endpoint manually: `curl http://localhost:5001/v1/menus/hierarchy`

**2. "Permission denied"**
- Ensure user has valid JWT token
- Check user role in database
- Verify menu permissions are set correctly

**3. "Empty menus"**
- Run seeding script: `npm run seed:menus`
- Check if menus are marked as `is_active: true`
- Verify user has appropriate permissions

### Debug Commands
```bash
# Check seeded data
mongo peachshadow
> db.menuitems.find().pretty()
> db.menupermissions.find().pretty()
> db.userroles.find().pretty()

# Check application logs
npm run dev  # Watch for console output
```

## 🚀 Next Steps

1. **Test the seeding**: Run `npm run seed:menus`
2. **Start the server**: `npm run dev`
3. **Update frontend config**: Point to `http://localhost:5001`
4. **Test integration**: Use the frontend implementation files
5. **Customize menus**: Add/modify menu items via admin endpoints

The backend is now ready to serve dynamic menus with role-based permissions! 🎉