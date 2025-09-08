import type { Express, RequestHandler } from "express";
import express from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import MemoryStore from "memorystore";
import path from "path";
import { fileURLToPath } from 'url';
import { storage } from "./storage";
import { upload, deleteFile, getFileUrl } from "./upload";
import { 
  insertCompanySettingsSchema, 
  insertQuotationSchema, 
  loginSchema, 
  createUserSchema, 
  insertClientSchema,
  type User 
} from "@shared/schema";

// Extend Express types for session
declare module 'express-session' {
  interface SessionData {
    userId: string;
    user: User;
  }
}

// Session configuration
function setupSession(app: Express) {
  // For SQLite, use memory store (sessions won't persist between server restarts in development)
  // For production with Turso, you'd want to implement a custom store
  const Store = MemoryStore(session);

  const sessionStore = new Store({
    checkPeriod: 86400000 // prune expired entries every 24h
  });

  app.use(session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
    },
  }));
}

// Authentication middleware
export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
};

export const requireAdmin: RequestHandler = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup session middleware
  setupSession(app);

  // Serve uploaded files statically
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  // Authentication Routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const credentials = loginSchema.parse(req.body);
      const user = await storage.authenticateUser(credentials);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.user = user;
      
      // Don't send password in response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Invalid login data" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User Management Routes (Admin only)
  app.get("/api/users", requireAuth, requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/users", requireAuth, requireAdmin, async (req, res) => {
    try {
      const userData = createUserSchema.parse(req.body);
      const user = await storage.createUserByAdmin(userData, req.session.userId!);
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Failed to create user" });
    }
  });

  // Company Settings Routes (Admin only for updates)
  app.get("/api/company-settings", requireAuth, async (req, res) => {
    try {
      const settings = await storage.getCompanySettings();
      if (!settings) {
        // Create default settings if none exist
        const defaultSettings = {
          name: "Sparks AI Solutions",
          address: "123 Tech Park, Innovation District, Bangalore, Karnataka 560001, India",
          phone: "+91 80 4567 8910",
          email: "info@sparksai.in",
          website: "www.sparksai.in",
          logoUrl: null,
          signatureUrl: null,
          quotationCounter: 1,
        };
        const created = await storage.updateCompanySettings(defaultSettings);
        return res.json(created);
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch company settings" });
    }
  });

  app.put("/api/company-settings", requireAuth, requireAdmin, async (req, res) => {
    try {
      const validatedData = insertCompanySettingsSchema.parse(req.body);
      const updatedSettings = await storage.updateCompanySettings(validatedData);
      res.json(updatedSettings);
    } catch (error) {
      res.status(400).json({ message: "Invalid company settings data" });
    }
  });

  // Quotation Routes (Protected)
  app.post("/api/quotations", requireAuth, async (req, res) => {
    try {
      const validatedData = insertQuotationSchema.parse(req.body);
      const quotation = await storage.createQuotation(validatedData, req.session.userId!);
      res.json(quotation);
    } catch (error) {
      res.status(400).json({ message: "Invalid quotation data" });
    }
  });

  app.get("/api/quotations", requireAuth, async (req, res) => {
    try {
      const { userId } = req.query;
      let quotations;
      
      if (req.session.user?.role === 'admin' && userId) {
        quotations = await storage.getQuotationsByUser(userId as string);
      } else if (req.session.user?.role === 'admin') {
        quotations = await storage.getQuotations();
      } else {
        quotations = await storage.getQuotationsByUser(req.session.userId!);
      }
      
      res.json(quotations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch quotations" });
    }
  });

  app.get("/api/quotations/:id", requireAuth, async (req, res) => {
    try {
      const quotation = await storage.getQuotation(req.params.id);
      if (!quotation) {
        return res.status(404).json({ message: "Quotation not found" });
      }
      
      // Check if user has access to this quotation
      if (req.session.user?.role !== 'admin' && quotation.createdBy !== req.session.userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(quotation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch quotation" });
    }
  });

  // Client Routes (Protected)
  app.get("/api/clients", requireAuth, async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  app.post("/api/clients", requireAuth, async (req, res) => {
    try {
      const validatedData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(validatedData, req.session.userId!);
      
      // Log activity
      await storage.createActivityLog({
        userId: req.session.userId!,
        action: 'created',
        entityType: 'client',
        entityId: client.id,
        description: `Created client: ${client.name}`
      });
      
      res.json(client);
    } catch (error) {
      res.status(400).json({ message: "Invalid client data" });
    }
  });

  app.get("/api/clients/:id", requireAuth, async (req, res) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ message: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch client" });
    }
  });

  app.put("/api/clients/:id", requireAuth, async (req, res) => {
    try {
      const validatedData = insertClientSchema.parse(req.body);
      const updatedClient = await storage.updateClient(req.params.id, validatedData);
      
      // Log activity
      await storage.createActivityLog({
        userId: req.session.userId!,
        action: 'updated',
        entityType: 'client',
        entityId: updatedClient.id,
        description: `Updated client: ${updatedClient.name}`
      });
      
      res.json(updatedClient);
    } catch (error) {
      res.status(400).json({ message: "Failed to update client" });
    }
  });

  app.delete("/api/clients/:id", requireAuth, async (req, res) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ message: "Client not found" });
      }
      
      await storage.deleteClient(req.params.id);
      
      // Log activity
      await storage.createActivityLog({
        userId: req.session.userId!,
        action: 'deleted',
        entityType: 'client',
        entityId: req.params.id,
        description: `Deleted client: ${client.name}`
      });
      
      res.json({ message: "Client deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete client" });
    }
  });

  app.get("/api/clients/:id/quotations", requireAuth, async (req, res) => {
    try {
      const quotations = await storage.getQuotationsByClient(req.params.id);
      res.json(quotations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch client quotations" });
    }
  });

  // File Upload Routes (Protected)
  app.post("/api/upload/company-logo", requireAuth, requireAdmin, upload.single('logo'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const filename = req.file.filename;
      const url = getFileUrl(filename);
      
      // Update company settings with new logo
      const currentSettings = await storage.getCompanySettings();
      if (currentSettings?.logoFilename) {
        // Delete old logo file
        deleteFile(currentSettings.logoFilename);
      }

      const updatedSettings = await storage.updateCompanySettings({
        ...currentSettings,
        logoFilename: filename,
        logoUrl: url
      });

      res.json({ 
        url,
        filename,
        message: "Company logo uploaded successfully" 
      });
    } catch (error) {
      console.error('Logo upload error:', error);
      res.status(500).json({ message: "Failed to upload company logo" });
    }
  });

  app.post("/api/upload/signature", requireAuth, requireAdmin, upload.single('signature'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const filename = req.file.filename;
      const url = getFileUrl(filename);
      
      // Update company settings with new signature
      const currentSettings = await storage.getCompanySettings();
      if (currentSettings?.signatureFilename) {
        // Delete old signature file
        deleteFile(currentSettings.signatureFilename);
      }

      const updatedSettings = await storage.updateCompanySettings({
        ...currentSettings,
        signatureFilename: filename,
        signatureUrl: url
      });

      res.json({ 
        url,
        filename,
        message: "Signature uploaded successfully" 
      });
    } catch (error) {
      console.error('Signature upload error:', error);
      res.status(500).json({ message: "Failed to upload signature" });
    }
  });

  // Analytics Routes (Protected)
  app.get("/api/analytics/dashboard", requireAuth, async (req, res) => {
    try {
      const dashboardData = await storage.getDashboardAnalytics(req.session.userId!);
      res.json(dashboardData);
    } catch (error) {
      console.error('Dashboard analytics error:', error);
      res.status(500).json({ message: "Failed to fetch dashboard analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
