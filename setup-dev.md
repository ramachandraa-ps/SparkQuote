# SparkQuote Development Setup

## Prerequisites

### Option 1: Local PostgreSQL (Recommended for Development)
1. Install PostgreSQL on your Windows machine
   - Download from: https://www.postgresql.org/download/windows/
   - During installation, remember your username/password

2. Create a database for the application:
   ```sql
   CREATE DATABASE sparkquote_dev;
   ```

3. Update the `.env` file with your database credentials:
   ```
   DATABASE_URL=postgresql://your_username:your_password@localhost:5432/sparkquote_dev
   ```

### Option 2: Using Docker (Alternative)
1. Install Docker Desktop
2. Run PostgreSQL in a container:
   ```bash
   docker run --name sparkquote-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=sparkquote_dev -p 5432:5432 -d postgres:15
   ```
3. Use this DATABASE_URL in your `.env`:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/sparkquote_dev
   ```

### Option 3: Using Neon Database (Cloud)
1. Sign up at https://neon.tech (free tier available)
2. Create a new project/database
3. Copy the connection string to your `.env` file

## Setup Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Setup the database schema:
   ```bash
   npm run db:push
   ```

3. Create an admin user:
   ```bash
   npm run create-admin
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser to: http://localhost:5000

## Default Login
- Email: admin@sparksai.in
- Password: admin123

## Troubleshooting

If you get connection errors:
1. Make sure PostgreSQL is running
2. Check your DATABASE_URL in the `.env` file
3. Ensure the database exists
4. Check firewall settings

## Database Management

- View/edit database schema: `shared/schema.ts`
- Push schema changes: `npm run db:push`
- View migrations folder for SQL changes
