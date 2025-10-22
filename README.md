# 🌾 The Farmer's Palate - GitHub Pages Deployment

Complete vanilla HTML/CSS/JavaScript version of The Farmer's Palate e-commerce platform, ready to deploy to GitHub Pages.

## 📦 What's Included

This folder contains everything you need to deploy your e-commerce site:

```
github-pages-deploy/
├── index.html          # Main HTML file
├── styles.css          # All styling
├── app.js              # Complete application logic
├── config.example.js   # Configuration template
└── README.md           # This file
```

## ✨ Features

- ✅ **User Authentication** - Login/Register with role-based access (User/Admin)
- ✅ **Product Browsing** - Search, filter by category and price range
- ✅ **Product Management** - Add, edit, and delete products
- ✅ **Shopping Cart & Checkout** - Complete purchase flow
- ✅ **Payment Options** - Cash on pickup or online QR code payment
- ✅ **User Dashboard** - View products, orders, and revenue
- ✅ **Admin Dashboard** - Comprehensive platform management
- ✅ **Stock Management** - Real-time inventory tracking via localStorage
- ✅ **Profile Settings** - Update user information
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile
- ✅ **Order Tracking** - 7-day pickup notification system

## 🚀 Quick Start

### Step 1: Configure Supabase

Open `app.js` and update these lines at the top (around line 3-7):

```javascript
const CONFIG = {
    SUPABASE_URL: 'https://your-project-id.supabase.co',
    SUPABASE_ANON_KEY: 'your-anon-key-here',
    PROJECT_ID: 'your-project-id'
};
```

**Where to find these:**
1. Go to your Supabase project dashboard
2. Click on "Settings" → "API"
3. Copy the "Project URL" → This is your `SUPABASE_URL` and the part before `.supabase.co` is your `PROJECT_ID`
4. Copy the "anon public" key → This is your `SUPABASE_ANON_KEY`

### Step 2: Deploy to GitHub Pages

#### Option A: Upload via GitHub Website

1. Create a new repository on GitHub
2. Click "uploading an existing file"
3. Drag and drop all files from this folder
4. Commit the changes
5. Go to Settings → Pages
6. Select your branch (usually `main`) and folder (root `/`)
7. Click "Save"
8. Your site will be live at `https://yourusername.github.io/repository-name/`

#### Option B: Using Git Command Line

```bash
# Navigate to this folder
cd github-pages-deploy

# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: The Farmer's Palate"

# Add your GitHub repository
git remote add origin https://github.com/yourusername/your-repo-name.git

# Push to GitHub
git branch -M main
git push -u origin main

# Enable GitHub Pages in repository settings
```

## 🧪 Local Testing

Before deploying, test locally:

### Using Python:
```bash
python -m http.server 8000
# Open http://localhost:8000
```

### Using Node.js:
```bash
npx http-server
# Open http://localhost:8080
```

### Using PHP:
```bash
php -S localhost:8000
# Open http://localhost:8000
```

## 📋 Database Setup

Make sure your Supabase database has these tables:

### 1. `users` table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id),
    email TEXT,
    name TEXT,
    role TEXT DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. `products` table
```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INTEGER DEFAULT 0,
    category TEXT,
    location TEXT,
    image TEXT,
    seller_id UUID REFERENCES auth.users(id),
    seller_name TEXT,
    favorites INTEGER DEFAULT 0,
    sold INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 3. `orders` table
```sql
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID REFERENCES auth.users(id),
    product_id UUID REFERENCES products(id),
    quantity INTEGER NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 🔐 Security Notes

- The `SUPABASE_ANON_KEY` is safe to expose in client-side code
- Supabase handles authentication and authorization
- Row Level Security (RLS) policies protect your data
- Never commit private keys or secrets

## 🎨 Customization

### Change Colors
Edit `styles.css` (lines 8-18) to change the color scheme:

```css
:root {
    --primary-color: #2563eb;  /* Blue */
    --secondary-color: #10b981; /* Green */
    --danger-color: #ef4444;    /* Red */
    /* ... more colors */
}
```

### Change Branding
Edit `index.html` and `app.js` to update:
- Site title
- Logo/icon
- Navigation items
- Footer text

## 📱 Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🐛 Troubleshooting

### Products not loading?
1. Check browser console (F12) for errors
2. Verify Supabase configuration in `app.js`
3. Ensure your Supabase tables exist and have data

### Can't login?
1. Check Supabase Auth is enabled
2. Verify API keys are correct
3. Check browser console for error messages

### Stock not updating?
1. Check localStorage is enabled in your browser
2. Clear localStorage and try again:
   ```javascript
   localStorage.clear();
   ```

### CORS errors?
1. Ensure your domain is allowed in Supabase settings
2. Check API settings in Supabase dashboard

## 📊 How Stock Management Works

The app uses **localStorage** for real-time stock tracking:

1. When a product is purchased, stock decreases immediately
2. Sold count increases automatically
3. Data persists across page reloads
4. Syncs with database on order creation

**localStorage key:** `farmerspalate_stock`

## 🔄 Updating Your Site

To update after deployment:

1. Make changes to your local files
2. Test locally
3. Commit and push changes:
   ```bash
   git add .
   git commit -m "Update: description of changes"
   git push
   ```
4. GitHub Pages will automatically rebuild (takes 1-2 minutes)

## 📦 Dependencies

All dependencies are loaded from CDN:
- **Font Awesome 6.4.0** - Icons
- **QRCode.js 1.0.0** - QR code generation

No npm packages or build process needed! 🎉

## 🚫 Known Limitations

1. **Image Uploads:** Uses URL input instead of file uploads (no backend storage)
2. **Real-time Updates:** No WebSocket support; refresh to see others' changes
3. **Email:** No email verification or notifications
4. **Payment:** QR code payment is demo only (not connected to real gateway)

## 🎯 Future Enhancements

Potential features to add:
- [ ] Supabase Realtime for live updates
- [ ] Supabase Storage for image uploads
- [ ] Email notifications via Resend
- [ ] Reviews and ratings
- [ ] Favorites/wishlist
- [ ] Advanced search
- [ ] Shopping cart for multiple items

## 📞 Support

If you encounter issues:

1. **Check the console** - Open browser DevTools (F12) and look for errors
2. **Verify configuration** - Double-check your Supabase credentials
3. **Test API** - Try accessing your Supabase API directly
4. **Check RLS policies** - Ensure Row Level Security policies are correct

## 📄 License

This is a demo/educational project. Customize and use as needed for your own projects.

## 🙏 Credits

Built with:
- Pure HTML, CSS, and JavaScript
- Supabase for backend services
- Font Awesome for icons
- QRCode.js for QR generation

---

**Ready to launch?** Update the configuration, test locally, then deploy! 🚀

For more help, check the comments in `app.js` - each section is well-documented.
