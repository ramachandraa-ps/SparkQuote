import { 
  type User, 
  type InsertUser, 
  type CompanySettings, 
  type InsertCompanySettings, 
  type Quotation, 
  type InsertQuotation,
  type Client,
  type InsertClient,
  type CreateUserRequest,
  type LoginRequest,
  type ActivityLog,
  type InsertActivityLog,
  users,
  companySettings,
  quotations,
  clients,
  activityLogs
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sum, and, gte, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createUserByAdmin(user: CreateUserRequest, adminId: string): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  authenticateUser(credentials: LoginRequest): Promise<User | null>;
  
  // Company settings
  getCompanySettings(): Promise<CompanySettings | undefined>;
  updateCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings>;
  
  // Quotations
  createQuotation(quotation: InsertQuotation, userId: string): Promise<Quotation>;
  getQuotations(): Promise<Quotation[]>;
  getQuotationsByUser(userId: string): Promise<Quotation[]>;
  getQuotation(id: string): Promise<Quotation | undefined>;
  getQuotationsByClient(clientId: string): Promise<Quotation[]>;
  updateQuotation(id: string, updates: Partial<InsertQuotation>): Promise<Quotation>;
  
  // Clients
  createClient(client: InsertClient, userId: string): Promise<Client>;
  getClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  updateClient(id: string, updates: Partial<InsertClient>): Promise<Client>;
  deleteClient(id: string): Promise<void>;
  
  // Activity Logs
  createActivityLog(log: InsertActivityLog): Promise<void>;
  getRecentActivity(limit?: number): Promise<ActivityLog[]>;
  
  // Analytics
  getDashboardAnalytics(userId: string): Promise<any>;
  getQuotationTrends(): Promise<any>;
  getTeamPerformance(): Promise<any>;
  getRevenueAnalytics(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const [newUser] = await db
      .insert(users)
      .values({
        ...user,
        password: hashedPassword,
      })
      .returning();
    return newUser;
  }

  async createUserByAdmin(user: CreateUserRequest, adminId: string): Promise<User> {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const [newUser] = await db
      .insert(users)
      .values({
        ...user,
        password: hashedPassword,
        createdBy: adminId,
      })
      .returning();
    return newUser;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    const [updatedUser] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async authenticateUser(credentials: LoginRequest): Promise<User | null> {
    const user = await this.getUserByEmail(credentials.email);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(credentials.password, user.password);
    return isValid ? user : null;
  }

  // Company settings
  async getCompanySettings(): Promise<CompanySettings | undefined> {
    const [settings] = await db.select().from(companySettings).limit(1);
    return settings;
  }

  async updateCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings> {
    const existing = await this.getCompanySettings();
    
    if (existing) {
      const [updated] = await db
        .update(companySettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(companySettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(companySettings)
        .values(settings)
        .returning();
      return created;
    }
  }

  // Quotations
  async createQuotation(quotation: InsertQuotation, userId: string): Promise<Quotation> {
    const settings = await this.getCompanySettings();
    const quotationNumber = `QT-${String(settings?.quotationCounter || 1).padStart(4, '0')}`;
    
    const [newQuotation] = await db
      .insert(quotations)
      .values({
        ...quotation,
        budgetAllocation: JSON.stringify(quotation.budgetAllocation),
        quotationNumber,
        createdBy: userId,
      })
      .returning();

    // Update quotation counter
    if (settings) {
      await this.updateCompanySettings({
        ...settings,
        quotationCounter: (settings.quotationCounter || 1) + 1,
      });
    }

    return newQuotation;
  }

  async getQuotations(): Promise<Quotation[]> {
    const results = await db.select().from(quotations).orderBy(desc(quotations.createdAt));
    return results.map(q => ({
      ...q,
      budgetAllocation: JSON.parse(q.budgetAllocation as string)
    }));
  }

  async getQuotationsByUser(userId: string): Promise<Quotation[]> {
    const results = await db
      .select()
      .from(quotations)
      .where(eq(quotations.createdBy, userId))
      .orderBy(desc(quotations.createdAt));
    return results.map(q => ({
      ...q,
      budgetAllocation: JSON.parse(q.budgetAllocation as string)
    }));
  }

  async getQuotation(id: string): Promise<Quotation | undefined> {
    const [quotation] = await db.select().from(quotations).where(eq(quotations.id, id));
    if (!quotation) return undefined;
    return {
      ...quotation,
      budgetAllocation: JSON.parse(quotation.budgetAllocation as string)
    };
  }

  async getQuotationsByClient(clientId: string): Promise<Quotation[]> {
    // Find quotations by client name (since we don't have direct client ID reference yet)
    const client = await this.getClient(clientId);
    if (!client) return [];
    
    const results = await db
      .select()
      .from(quotations)
      .where(eq(quotations.clientName, client.name))
      .orderBy(desc(quotations.createdAt));
      
    return results.map(q => ({
      ...q,
      budgetAllocation: JSON.parse(q.budgetAllocation as string)
    }));
  }

  async updateQuotation(id: string, updates: Partial<InsertQuotation>): Promise<Quotation> {
    const [updated] = await db
      .update(quotations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(quotations.id, id))
      .returning();
    return updated;
  }

  // Clients
  async createClient(client: InsertClient, userId: string): Promise<Client> {
    const [newClient] = await db
      .insert(clients)
      .values({
        ...client,
        createdBy: userId,
      })
      .returning();
    return newClient;
  }

  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client> {
    const [updated] = await db
      .update(clients)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return updated;
  }

  async deleteClient(id: string): Promise<void> {
    await db.delete(clients).where(eq(clients.id, id));
  }

  // Activity Logs
  async createActivityLog(log: InsertActivityLog): Promise<void> {
    await db.insert(activityLogs).values(log);
  }

  async getRecentActivity(limit: number = 10): Promise<ActivityLog[]> {
    const activities = await db
      .select({
        id: activityLogs.id,
        userId: activityLogs.userId,
        action: activityLogs.action,
        entityType: activityLogs.entityType,
        entityId: activityLogs.entityId,
        description: activityLogs.description,
        metadata: activityLogs.metadata,
        createdAt: activityLogs.createdAt,
        userName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`.as('userName')
      })
      .from(activityLogs)
      .leftJoin(users, eq(activityLogs.userId, users.id))
      .orderBy(desc(activityLogs.createdAt))
      .limit(limit);
    
    return activities as ActivityLog[];
  }

  // Analytics Methods
  async getDashboardAnalytics(userId: string): Promise<any> {
    const user = await this.getUser(userId);
    const isAdmin = user?.role === 'admin';
    
    // Get base quotations query
    const baseQuotationsQuery = isAdmin 
      ? db.select().from(quotations)
      : db.select().from(quotations).where(eq(quotations.createdBy, userId));
    
    const allQuotations = await baseQuotationsQuery;
    
    // Calculate basic metrics
    const totalQuotations = allQuotations.length;
    const totalRevenue = allQuotations.reduce((sum, q) => sum + (q.budget || 0), 0);
    const acceptedQuotations = allQuotations.filter(q => q.status === 'accepted');
    const conversionRate = totalQuotations > 0 ? Math.round((acceptedQuotations.length / totalQuotations) * 100) : 0;
    
    // Get active users count (admin only)
    const activeUsers = isAdmin ? (await db.select().from(users).where(eq(users.isActive, true))).length : 0;
    
    // Monthly trends (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const sixMonthsAgoTimestamp = Math.floor(sixMonthsAgo.getTime() / 1000);
    
    const recentQuotations = allQuotations.filter(q => 
      q.createdAt && q.createdAt >= sixMonthsAgoTimestamp
    );
    
    // Group by month
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const monthStartTimestamp = Math.floor(monthStart.getTime() / 1000);
      const monthEndTimestamp = Math.floor(monthEnd.getTime() / 1000);
      
      const monthQuotations = recentQuotations.filter(q => 
        q.createdAt >= monthStartTimestamp && q.createdAt <= monthEndTimestamp
      );
      
      monthlyTrends.push({
        month: date.toLocaleDateString('en', { month: 'short' }),
        quotations: monthQuotations.length,
        revenue: monthQuotations.reduce((sum, q) => sum + (q.budget || 0), 0)
      });
    }
    
    // Project types distribution
    const projectTypes = {
      mobile: allQuotations.filter(q => q.projectType === 'mobile').length,
      web: allQuotations.filter(q => q.projectType === 'web').length,
      both: allQuotations.filter(q => q.projectType === 'both').length
    };
    
    // Team performance (admin only)
    let teamPerformance = [];
    if (isAdmin) {
      const allUsers = await db.select().from(users);
      teamPerformance = await Promise.all(
        allUsers.map(async (teamUser) => {
          const userQuotations = allQuotations.filter(q => q.createdBy === teamUser.id);
          const userAccepted = userQuotations.filter(q => q.status === 'accepted');
          return {
            userId: teamUser.id,
            name: `${teamUser.firstName} ${teamUser.lastName}`,
            quotations: userQuotations.length,
            revenue: userQuotations.reduce((sum, q) => sum + (q.budget || 0), 0),
            conversionRate: userQuotations.length > 0 ? Math.round((userAccepted.length / userQuotations.length) * 100) : 0
          };
        })
      );
    }
    
    // Recent activity
    const recentActivity = await this.getRecentActivity(5);
    
    return {
      totalQuotations,
      totalRevenue,
      conversionRate,
      activeUsers,
      monthlyTrends,
      projectTypes: [
        { name: 'Mobile Apps', count: projectTypes.mobile, value: Math.round((projectTypes.mobile / totalQuotations) * 100) || 0 },
        { name: 'Web Apps', count: projectTypes.web, value: Math.round((projectTypes.web / totalQuotations) * 100) || 0 },
        { name: 'Both', count: projectTypes.both, value: Math.round((projectTypes.both / totalQuotations) * 100) || 0 }
      ],
      teamPerformance,
      recentActivity
    };
  }

  async getQuotationTrends(): Promise<any> {
    // Implementation for quotation trends
    const quotationsList = await this.getQuotations();
    return { trends: quotationsList }; // Simplified for now
  }

  async getTeamPerformance(): Promise<any> {
    // Implementation for team performance
    const allUsers = await this.getAllUsers();
    return { performance: allUsers }; // Simplified for now
  }

  async getRevenueAnalytics(): Promise<any> {
    // Implementation for revenue analytics
    const quotationsList = await this.getQuotations();
    const totalRevenue = quotationsList.reduce((sum, q) => sum + (q.budget || 0), 0);
    return { totalRevenue, quotations: quotationsList.length };
  }
}

export const storage = new DatabaseStorage();
