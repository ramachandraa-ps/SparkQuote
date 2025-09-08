import { sql } from "drizzle-orm";
import { sqliteTable, text, integer, blob, index } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = sqliteTable(
  "sessions",
  {
    sid: text("sid").primaryKey(),
    sess: text("sess").notNull(), // JSON stored as text in SQLite
    expire: integer("expire").notNull(), // Unix timestamp
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Enhanced users table with roles and authentication
export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: text("role").notNull().default("sales"), // admin, sales, hr, product_manager
  isActive: integer("is_active", { mode: 'boolean' }).default(true),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
  createdBy: text("created_by"),
});

// Enhanced company settings with image uploads
export const companySettings = sqliteTable("company_settings", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  website: text("website"),
  logoUrl: text("logo_url"),
  signatureUrl: text("signature_url"),
  logoFilename: text("logo_filename"),
  signatureFilename: text("signature_filename"),
  termsConditions: text("terms_conditions").default("Standard terms and conditions apply. Payment due within 30 days."),
  taxRate: integer("tax_rate").default(18), // Tax percentage (18% for India GST)
  quotationCounter: integer("quotation_counter").default(1),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Enhanced quotations table with user tracking
export const quotations = sqliteTable("quotations", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  quotationNumber: text("quotation_number").notNull().unique(),
  projectType: text("project_type").notNull(),
  budget: integer("budget").notNull(),
  projectName: text("project_name").notNull(),
  projectDescription: text("project_description"),
  clientName: text("client_name").notNull(),
  clientCompany: text("client_company"),
  clientEmail: text("client_email"),
  clientPhone: text("client_phone"),
  clientAddress: text("client_address"),
  budgetAllocation: text("budget_allocation").notNull(), // JSON stored as text
  status: text("status").default("draft"), // draft, sent, accepted, rejected
  termsConditions: text("terms_conditions"),
  taxAmount: integer("tax_amount").default(0),
  totalAmount: integer("total_amount"), // budget + tax
  sentAt: integer("sent_at", { mode: 'timestamp' }),
  acceptedAt: integer("accepted_at", { mode: 'timestamp' }),
  createdBy: text("created_by").notNull().references(() => users.id),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Clients table for customer management
export const clients = sqliteTable("clients", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  company: text("company"),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  industry: text("industry"), // IT, Healthcare, Finance, etc.
  companySize: text("company_size"), // startup, small, medium, large
  totalBusiness: integer("total_business").default(0), // Total value of business
  lastContactDate: integer("last_contact_date", { mode: 'timestamp' }),
  notes: text("notes"),
  createdBy: text("created_by").notNull().references(() => users.id),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Activity logs for tracking user actions
export const activityLogs = sqliteTable("activity_logs", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  action: text("action").notNull(), // created, updated, deleted, sent, accepted, etc.
  entityType: text("entity_type").notNull(), // quotation, client, user, settings
  entityId: text("entity_id"),
  description: text("description").notNull(),
  metadata: text("metadata"), // JSON stored as text for additional context
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// User schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const createUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  createdBy: true,
});

// Company settings schemas
export const insertCompanySettingsSchema = createInsertSchema(companySettings).omit({
  id: true,
  updatedAt: true,
});

// Quotation schemas
export const insertQuotationSchema = createInsertSchema(quotations).omit({
  id: true,
  quotationNumber: true,
  createdAt: true,
  updatedAt: true,
  createdBy: true,
});

// Client schemas
export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  createdBy: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type LoginRequest = z.infer<typeof loginSchema>;
export type CreateUserRequest = z.infer<typeof createUserSchema>;

export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;
export type CompanySettings = typeof companySettings.$inferSelect;

export type InsertQuotation = z.infer<typeof insertQuotationSchema>;
export type Quotation = typeof quotations.$inferSelect;

export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;
