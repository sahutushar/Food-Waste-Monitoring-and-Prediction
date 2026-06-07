import { pgTable, serial, text, timestamp, integer, decimal, date, boolean, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  clerkId: text('clerk_id').notNull().unique(),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  lastLogin: timestamp('last_login'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const foodLogs = pgTable('food_logs', {
  id: serial('id').primaryKey(),
  date: date('date').notNull(),
  foodItem: text('food_item').notNull(),
  preparedQuantity: decimal('prepared_quantity', { precision: 10, scale: 2 }).notNull(),
  soldQuantity: decimal('sold_quantity', { precision: 10, scale: 2 }).notNull(),
  wasteQuantity: decimal('waste_quantity', { precision: 10, scale: 2 }).notNull(),
  userId: integer('user_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

export const predictions = pgTable('predictions', {
  id: serial('id').primaryKey(),
  date: date('date').notNull(),
  foodItem: text('food_item').notNull(),
  predictedDemand: decimal('predicted_demand', { precision: 10, scale: 2 }).notNull(),
  predictedWaste: decimal('predicted_waste', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const cvScans = pgTable('cv_scans', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  foodType: text('food_type').notNull(),
  wasteLevel: text('waste_level').notNull(),
  confidence: decimal('confidence', { precision: 5, scale: 2 }).notNull(),
  avgWastePct: integer('avg_waste_pct').notNull(),
  recommendation: text('recommendation').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const wasteGoals = pgTable('waste_goals', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).unique(),
  targetWastePct: decimal('target_waste_pct', { precision: 5, scale: 2 }).notNull().default('15'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const systemSettings = pgTable('system_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
