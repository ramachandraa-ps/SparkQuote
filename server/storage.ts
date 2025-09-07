import { type User, type InsertUser, type CompanySettings, type InsertCompanySettings, type Quotation, type InsertQuotation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCompanySettings(): Promise<CompanySettings | undefined>;
  updateCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings>;
  
  createQuotation(quotation: InsertQuotation): Promise<Quotation>;
  getQuotations(): Promise<Quotation[]>;
  getQuotation(id: string): Promise<Quotation | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private companySettings: CompanySettings | undefined;
  private quotations: Map<string, Quotation>;
  private quotationCounter: number = 1;

  constructor() {
    this.users = new Map();
    this.quotations = new Map();
    
    // Initialize default company settings
    this.companySettings = {
      id: randomUUID(),
      name: "Sparks AI Solutions",
      address: "123 Tech Park, Innovation District, Bangalore, Karnataka 560001, India",
      phone: "+91 80 4567 8910",
      email: "info@sparksaisolutions.com",
      website: "www.sparksaisolutions.com",
      logoUrl: null,
      quotationCounter: 1,
      updatedAt: new Date(),
    };
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getCompanySettings(): Promise<CompanySettings | undefined> {
    return this.companySettings;
  }

  async updateCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings> {
    const updated: CompanySettings = {
      ...this.companySettings!,
      ...settings,
      updatedAt: new Date(),
    };
    this.companySettings = updated;
    this.quotationCounter = settings.quotationCounter || this.quotationCounter;
    return updated;
  }

  async createQuotation(insertQuotation: InsertQuotation): Promise<Quotation> {
    const id = randomUUID();
    const quotationNumber = `QT-${String(this.quotationCounter).padStart(4, '0')}`;
    
    const quotation: Quotation = {
      ...insertQuotation,
      id,
      quotationNumber,
      createdAt: new Date(),
    };
    
    this.quotations.set(id, quotation);
    this.quotationCounter++;
    
    // Update company settings with new counter
    if (this.companySettings) {
      this.companySettings.quotationCounter = this.quotationCounter;
    }
    
    return quotation;
  }

  async getQuotations(): Promise<Quotation[]> {
    return Array.from(this.quotations.values()).sort(
      (a, b) => b.createdAt!.getTime() - a.createdAt!.getTime()
    );
  }

  async getQuotation(id: string): Promise<Quotation | undefined> {
    return this.quotations.get(id);
  }
}

export const storage = new MemStorage();
