# AgriConnect Setup Checklist

A complete checklist to get your AgriConnect application up and running.

## ✅ Prerequisites

- [ ] Node.js installed (v14+) - Download from [nodejs.org](https://nodejs.org)
- [ ] MongoDB installed locally OR MongoDB Atlas account
- [ ] Git installed (optional)
- [ ] Text editor or IDE (VS Code recommended)
- [ ] Terminal/Command prompt access

## ✅ Project Setup

### Backend Configuration

- [ ] Navigate to project root: `cd AgriConnect`
- [ ] Install dependencies: `npm install`
- [ ] Copy environment template: `cp .env.example .env`
- [ ] Edit `.env` file:
  - [ ] Set `MONGODB_URI` (local or Atlas)
  - [ ] Keep or generate new `JWT_SECRET`
  - [ ] Verify `PORT=5000`
  - [ ] Set `FRONTEND_URL=http://localhost:3000`

### Database Setup

**If using Local MongoDB:**
- [ ] Install MongoDB Community Edition
- [ ] Start MongoDB service: `mongod`
- [ ] Use connection: `mongodb://localhost:27017/agriconnect`

**If using MongoDB Atlas (Recommended):**
- [ ] Create account at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
- [ ] Create new project and cluster (free tier available)
- [ ] Add network access IP (or 0.0.0.0 for development)
- [ ] Create database user with credentials
- [ ] Get connection string
- [ ] Format: `mongodb+srv://username:password@cluster.mongodb.net/agriconnect`
- [ ] Add to `.env` as `MONGODB_URI`

## ✅ Running the Application

### Start Backend Server

```bash
# Terminal 1: Start backend
npm run dev
```

Expected output:
```
🌾 AgriConnect Server Running
Server started on port 5000
✅ MongoDB connected successfully
```

### Access Frontend

```bash
# In browser, open:
http://localhost:5000
(or just open index.html)
```

## ✅ Testing the System

### Test Buyer Signup
1. Open frontend in browser
2. Click "Buyer Sign Up"
3. Fill form with test data:
   - Full Name: John Doe
   - Email: john@example.com
   - Password: password123
4. Click Sign Up
5. Should redirect to buyer dashboard

### Test Seller Signup
1. Click "Seller Sign Up"  
2. Fill form with test data:
   - Full Name: Farm Fresh Ltd
   - Email: seller@example.com
   - Password: password123
3. Click Sign Up
4. Should redirect to seller dashboard

### Test Product Creation (Seller)
1. Login as seller
2. Go to "My Products"
3. Click "Add New Product"
4. Fill in details:
   - Name: Fresh Tomatoes
   - Category: Vegetables
   - Price: 150
   - Quantity: 50
5. Click Add Product
6. Product should appear in list

### Test Product Browsing (Buyer)
1. Login as buyer
2. Browse products shown
3. Test filters:
   - [ ] Filter by category
   - [ ] Filter by price range
   - [ ] Filter by location
   - [ ] Search products
4. Click on product to view details

### Test Shopping & Checkout
1. Add products to cart
2. View cart
3. Proceed to checkout
4. Enter delivery address
5. Select payment method
6. Complete order
7. Check order history (should show order)

### Test Order Management (Seller)
1. Login as seller
2. Go to "My Orders"
3. See orders from buyers
4. Test status updates:
   - [ ] Change to "Confirmed"
   - [ ] Change to "Shipped"
   - [ ] Change to "Delivered"

## ✅ API Testing (Optional)

Using cURL or Postman to test API directly:

### Test Health Check
```bash
curl http://localhost:5000/api/health
```

### Test Signup
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "userType": "buyer"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "userType": "buyer"
  }'
```

### Test Get Products
```bash
curl http://localhost:5000/api/products
```

## ✅ Troubleshooting

### Backend Won't Start

**Error: Cannot find module 'express'**
```bash
# Solution: Install dependencies
npm install
```

**Error: Port 5000 already in use**
```bash
# Change PORT in .env or kill process:
# Windows: netstat -ano | findstr :5000
# macOS/Linux: lsof -i :5000
```

**Error: Cannot connect to MongoDB**
- [ ] Verify MongoDB is running
- [ ] Check MongoDB connection string
- [ ] For Atlas, verify IP whitelist includes your IP
- [ ] Test connection in MongoDB Compass

### Frontend Issues

**Blank page or scripts not loading**
- [ ] Clear browser cache (Ctrl+Shift+Del)
- [ ] Check browser console for errors
- [ ] Verify backend is running on port 5000

**API calls returning 404**
- [ ] Ensure backend is running
- [ ] Check `FRONTEND_URL` in `.env`
- [ ] Verify API endpoint paths in `api-client.js`

**JWT authentication errors**
- [ ] Token might be expired (7 days)
- [ ] Try logging out and back in
- [ ] Check token format in Authorization header

## ✅ Development Workflow

```bash
# Terminal 1 - Backend (with auto-reload)
npm run dev

# Terminal 2 - Frontend (open index.html)
# or serve with live-reload (optional):
npx http-server .

# Terminal 3 - MongoDB (local only)
mongod
```

## ✅ Performance Tips

- [ ] Use MongoDB Atlas instead of local for production
- [ ] Enable database indexing (done automatically)
- [ ] Implement caching for product listings
- [ ] Optimize image sizes
- [ ] Use CDN for static assets

## ✅ Security Checklist

Before going to production:
- [ ] Change `JWT_SECRET` to a long random string
- [ ] Enable HTTPS (use Let's Encrypt)
- [ ] Set `NODE_ENV=production`
- [ ] Restrict CORS to specific domains
- [ ] Enable rate limiting
- [ ] Use environment variables for sensitive data
- [ ] Implement request validation
- [ ] Add logging and monitoring

## ✅ Next Features to Implement

- [ ] Image upload for products (Multer + Cloudinary)
- [ ] Product ratings and reviews
- [ ] Real-time chat (Socket.IO)
- [ ] Email notifications (Nodemailer)
- [ ] Payment gateway integration (Stripe, GCash)
- [ ] Admin dashboard
- [ ] Delivery tracking
- [ ] SMS notifications

## ✅ Documentation Files

- `README.md` - Main project documentation
- `BACKEND_README.md` - Complete API documentation
- `QUICKSTART.md` - 5-minute quick start guide
- `SETUP_CHECKLIST.md` - This file

## 🎯 Success Indicators

You'll know everything is working when:

✅ Backend server starts without errors  
✅ MongoDB connection is established  
✅ Frontend loads in browser  
✅ Can signup as buyer  
✅ Can signup as seller  
✅ Can add products as seller  
✅ Can browse products as buyer  
✅ Can add items to cart  
✅ Can checkout and place order  
✅ Can track orders  

## 📞 Getting Help

1. Check `BACKEND_README.md` for API documentation
2. Check `QUICKSTART.md` for common issues
3. Review error messages in terminal
4. Check browser console for client-side errors
5. Consult MongoDB documentation for database issues

---

**You're all set! Happy farming! 🌾**
