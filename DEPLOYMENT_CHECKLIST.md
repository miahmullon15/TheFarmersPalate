# 📋 Deployment Checklist

Follow these steps to successfully deploy The Farmer's Palate to GitHub Pages.

## ✅ Pre-Deployment

- [ ] **Set up Supabase Project**
  - Create a Supabase account at https://supabase.com
  - Create a new project
  - Note down your project URL and anon key

- [ ] **Configure Database**
  - Run the SQL schema to create tables (`users`, `products`, `orders`)
  - Set up Row Level Security (RLS) policies
  - Test that you can create/read data

- [ ] **Update Configuration**
  - Open `app.js`
  - Replace `YOUR_SUPABASE_URL` with your actual Supabase URL
  - Replace `YOUR_SUPABASE_ANON_KEY` with your anon key
  - Replace `YOUR_PROJECT_ID` with your project ID

- [ ] **Test Locally**
  - Run a local server (Python, Node.js, or PHP)
  - Test user registration
  - Test product creation
  - Test purchasing flow
  - Test dashboards

## 🚀 Deployment

- [ ] **Create GitHub Repository**
  - Go to https://github.com/new
  - Create a new repository (public)
  - Don't initialize with README (we have our own files)

- [ ] **Upload Files**
  - Option A: Use GitHub website to upload files
  - Option B: Use Git command line to push files
  
- [ ] **Enable GitHub Pages**
  - Go to repository Settings
  - Navigate to "Pages" section
  - Select source branch (usually `main`)
  - Select folder (root `/`)
  - Click "Save"
  - Wait 1-2 minutes for deployment

- [ ] **Get Your URL**
  - URL will be: `https://yourusername.github.io/repository-name/`
  - Note: It may take a few minutes to become active

## 🧪 Post-Deployment Testing

- [ ] **Test on Live Site**
  - Visit your GitHub Pages URL
  - Test user registration
  - Test login
  - Browse products
  - Test adding a product (if logged in)
  - Test checkout flow
  - Test dashboards
  - Test on mobile device

- [ ] **Check Browser Console**
  - Open DevTools (F12)
  - Look for any errors
  - Verify API calls are working

- [ ] **Update Supabase Settings** (if needed)
  - Add your GitHub Pages URL to allowed origins
  - Check authentication settings
  - Verify API settings

## 🔧 Troubleshooting

### Issue: Can't access the site
- **Check:** Did you enable GitHub Pages in settings?
- **Check:** Did you select the right branch and folder?
- **Wait:** It can take 2-5 minutes for initial deployment

### Issue: Blank page or errors
- **Check:** Browser console for JavaScript errors
- **Check:** Configuration in `app.js` is correct
- **Check:** All files were uploaded correctly

### Issue: Can't login/register
- **Check:** Supabase Auth is enabled
- **Check:** API keys are correct in `app.js`
- **Check:** Network tab shows API calls are being made

### Issue: CORS errors
- **Check:** Your GitHub Pages URL is in Supabase allowed origins
- **Check:** Using `https://` not `http://`

### Issue: Products not showing
- **Check:** Database has the `products` table
- **Check:** RLS policies allow public read access to products
- **Check:** Test API directly in Supabase dashboard

## 📝 Optional: Custom Domain

Want to use your own domain? Follow these steps:

- [ ] **Buy a Domain** (from GoDaddy, Namecheap, etc.)

- [ ] **Add CNAME File**
  - Create file named `CNAME` (no extension)
  - Add your domain: `yourdomain.com`
  - Commit and push to GitHub

- [ ] **Configure DNS**
  - Add DNS records in your domain registrar:
    ```
    Type: CNAME
    Name: @ (or www)
    Value: yourusername.github.io
    ```

- [ ] **Enable HTTPS**
  - In GitHub Pages settings
  - Check "Enforce HTTPS"
  - Wait for certificate to be issued

## 🎉 Success Checklist

After deployment, you should have:

- ✅ Live website accessible via GitHub Pages URL
- ✅ Users can register and login
- ✅ Products can be browsed and filtered
- ✅ Users can add products
- ✅ Checkout and purchase flow works
- ✅ Dashboards display correctly
- ✅ Mobile responsive design works
- ✅ No console errors

## 📧 Next Steps

After successful deployment:

1. **Add Sample Data**
   - Create a few sample products
   - Test the complete user journey
   
2. **Share Your Site**
   - Share the URL with friends/testers
   - Get feedback on usability
   
3. **Monitor Usage**
   - Check Supabase dashboard for activity
   - Monitor API usage
   - Watch for any errors

4. **Plan Enhancements**
   - Consider adding email notifications
   - Add more product categories
   - Implement reviews/ratings

## 🆘 Need Help?

If you're stuck:

1. **Check all checkbox items above** - Often it's a missed step
2. **Read error messages carefully** - They usually tell you what's wrong
3. **Check the README.md** - Has detailed troubleshooting
4. **Inspect browser console** - Look for specific error messages
5. **Test Supabase directly** - Use their dashboard to verify API works

---

Good luck with your deployment! 🚀
