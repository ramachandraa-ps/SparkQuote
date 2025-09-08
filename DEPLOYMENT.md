# 🚀 SparkQuote Production Deployment Guide

## Overview

Your app is now ready for deployment on **Vercel** or **Netlify** with **Turso** as the production database.

## 🗄️ Database Setup (Turso - Recommended)

### Step 1: Create Turso Database

1. Sign up at [https://turso.tech](https://turso.tech) (free tier available)
2. Install Turso CLI:
   ```bash
   # Windows (PowerShell)
   iwr -useb https://get.turso.io/install.ps1 | iex
   ```
3. Login to Turso:
   ```bash
   turso auth login
   ```
4. Create your database:
   ```bash
   turso db create sparkquote-prod
   ```
5. Get your database URL:
   ```bash
   turso db show sparkquote-prod --url
   ```
6. Create an auth token:
   ```bash
   turso db tokens create sparkquote-prod
   ```

### Step 2: Setup Database Schema

1. Copy the database URL from step 5
2. Create a `.env.production` file:
   ```env
   NODE_ENV=production
   DATABASE_URL=libsql://your-database-url.turso.io
   DATABASE_AUTH_TOKEN=your-auth-token
   SESSION_SECRET=your-production-secret-change-this
   ```
3. Push schema to production:
   ```bash
   # Set environment variables temporarily
   DATABASE_URL=libsql://your-database-url.turso.io npm run db:push
   ```

## 🌐 Deployment Options

### Option A: Deploy to Vercel

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```
2. Login to Vercel:
   ```bash
   vercel login
   ```
3. Deploy your project:
   ```bash
   vercel
   ```
4. Set environment variables in Vercel dashboard:
   - `DATABASE_URL`: Your Turso database URL
   - `DATABASE_AUTH_TOKEN`: Your Turso auth token
   - `SESSION_SECRET`: A secure random string
   - `NODE_ENV`: production

### Option B: Deploy to Netlify

1. Install Netlify CLI:
   ```bash
   npm i -g netlify-cli
   ```
2. Login to Netlify:
   ```bash
   netlify login
   ```
3. Deploy your project:
   ```bash
   netlify deploy --build --prod
   ```
4. Set environment variables in Netlify dashboard:
   - Same variables as Vercel above

## 🔧 Production Configuration

### Environment Variables Required:

```env
# Production Environment
NODE_ENV=production

# Database (Turso)
DATABASE_URL=libsql://your-database-name.turso.io
DATABASE_AUTH_TOKEN=your-turso-auth-token

# Security
SESSION_SECRET=your-super-secure-session-secret-change-this

# Optional
PORT=5000
```

### Create Production Admin User

After deployment, create an admin user by running the admin script with production environment:

```bash
# With environment variables set
npm run create-admin
```

Or manually through your database interface using:
- Email: `admin@sparksai.in`
- Password: `admin123` (change after first login)

## 🛠️ Alternative Database Options

### Option 1: PlanetScale (MySQL-compatible)
- Sign up at [planetscale.com](https://planetscale.com)
- Great for MySQL workloads
- Built-in branching and schema migrations

### Option 2: Supabase (PostgreSQL-compatible)
- Sign up at [supabase.com](https://supabase.com)
- Full PostgreSQL features
- Built-in authentication and APIs

### Option 3: Neon (PostgreSQL-compatible)
- Sign up at [neon.tech](https://neon.tech)
- Serverless PostgreSQL
- Automatic scaling

## 🔐 Security Checklist

- [ ] Change default admin password after first login
- [ ] Set a strong `SESSION_SECRET`
- [ ] Configure HTTPS (handled by Vercel/Netlify)
- [ ] Set up proper CORS if needed
- [ ] Review and update company settings
- [ ] Test all functionality in production

## 🐛 Troubleshooting

**Database Connection Issues:**
- Verify your `DATABASE_URL` is correct
- Check that your auth token is valid
- Ensure schema is pushed to production database

**Deployment Issues:**
- Check build logs for errors
- Verify all environment variables are set
- Test locally with production build: `npm run build && npm start`

**Session Issues:**
- Ensure `SESSION_SECRET` is set and secure
- Check cookie settings for HTTPS

## 📊 Monitoring

Consider adding monitoring for production:
- **Vercel Analytics** (built-in)
- **Netlify Analytics** (built-in)
- **Sentry** for error tracking
- **LogRocket** for user sessions

---

Your SparkQuote app is now ready for professional production deployment! 🎉
