import { storage } from "../server/storage";

async function createAdminUser() {
  try {
    // Check if admin user already exists
    const existingAdmin = await storage.getUserByEmail('admin@sparksaisolutions.com');
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const adminUser = await storage.createUser({
      email: 'admin@sparksaisolutions.com',
      password: 'admin123',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      isActive: true,
    });
    
    console.log('Admin user created successfully:', adminUser.email);
    console.log('Login with: admin@sparksaisolutions.com / admin123');
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();