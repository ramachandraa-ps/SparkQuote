# 🚀 SparkQuote Quick Start Guide

Your quotation generator is almost ready! Follow these steps to get it running:

## Step 1: Database Setup (Choose One Option)

### Option A: Neon Database (Recommended - 5 minutes)
1. Go to [https://neon.tech](https://neon.tech) and create a FREE account
2. Create a new project (name it "SparkQuote")
3. Copy the connection string (looks like: `postgresql://username:password@host.neon.tech:5432/database?sslmode=require`)
4. Open `.env` file in this folder and replace the DATABASE_URL with your connection string

### Option B: Local PostgreSQL (If you have it installed)
1. Create a database called `sparkquote_dev`
2. Update `.env` with: `DATABASE_URL=postgresql://your_username:your_password@localhost:5432/sparkquote_dev`

## Step 2: Run the Application

```bash
# Setup database tables and create admin user
npm run db:setup

# Start the development server
npm run dev
```

## Step 3: Access Your Application

1. Open your browser to: **http://localhost:5000**
2. Login with:
   - **Email:** admin@sparksai.in
   - **Password:** admin123

## What You'll Have

✅ A complete quotation management system  
✅ User authentication and roles  
✅ Company settings management  
✅ Client management  
✅ PDF quotation generation  
✅ Budget allocation tracking  

## Troubleshooting

**Error: "DATABASE_URL must be set"**
- Make sure you updated the DATABASE_URL in the `.env` file

**Error: "cross-env not recognized"**
- Run: `npm install` to ensure all dependencies are installed

**Database connection errors**
- Verify your DATABASE_URL is correct
- For Neon database, ensure it includes `?sslmode=require` at the end

**Port 5000 already in use**
- Change PORT in `.env` file to 5001 or another available port

## Need Help?

Check the `setup-dev.md` file for detailed setup instructions or contact support.

---

**🎉 Once running, you'll have a professional quotation generator for your company!**
