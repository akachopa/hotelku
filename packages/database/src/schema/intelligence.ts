import { boolean, date, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { companies, moneyCol, tenants, users } from "./identity";
import { chartOfAccounts, costCenters, departments, parties, projects } from "./masters";
import { sourceTransactions } from "./transactions";

export const aiRuns = pgTable("ai_runs", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  provider: text("provider").notNull(),
  model: text("model").notNull(),
  promptVersion: text("prompt_version").notNull(),
  purpose: text("purpose").notNull(),
  inputReference: text("input_reference"),
  output: jsonb("output"),
  structuredOutput: jsonb("structured_output"),
  confidence: moneyCol("confidence"),
  latencyMs: integer("latency_ms"),
  tokenUsage: integer("token_usage"),
  estimatedCost: moneyCol("estimated_cost"),
  status: text("status").notNull().default("COMPLETED"),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiPredictions = pgTable("ai_predictions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  aiRunId: uuid("ai_run_id")
    .notNull()
    .references(() => aiRuns.id),
  sourceTransactionId: uuid("source_transaction_id").references(() => sourceTransactions.id),
  suggestedAccountCode: text("suggested_account_code"),
  treatmentType: text("treatment_type"),
  partyName: text("party_name"),
  project: text("project"),
  confidence: moneyCol("confidence"),
  reason: text("reason"),
  requiresReview: boolean("requires_review").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiFeedback = pgTable("ai_feedback", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  predictionId: uuid("prediction_id").references(() => aiPredictions.id),
  sourceTransactionId: uuid("source_transaction_id").references(() => sourceTransactions.id),
  originalAccountCode: text("original_account_code"),
  correctedAccountCode: text("corrected_account_code"),
  originalTreatment: text("original_treatment"),
  correctedTreatment: text("corrected_treatment"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const promptVersions = pgTable("prompt_versions", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  version: text("version").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const budgets = pgTable("budgets", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  status: text("status").notNull().default("DRAFT"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const budgetVersions = pgTable("budget_versions", {
  id: uuid("id").primaryKey(),
  budgetId: uuid("budget_id")
    .notNull()
    .references(() => budgets.id),
  name: text("name").notNull(),
  versionNo: integer("version_no").notNull(),
  isCurrent: boolean("is_current").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const budgetLines = pgTable("budget_lines", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  budgetVersionId: uuid("budget_version_id")
    .notNull()
    .references(() => budgetVersions.id),
  accountId: uuid("account_id").references(() => chartOfAccounts.id),
  projectId: uuid("project_id").references(() => projects.id),
  departmentId: uuid("department_id").references(() => departments.id),
  costCenterId: uuid("cost_center_id").references(() => costCenters.id),
  periodMonth: text("period_month").notNull(),
  amount: moneyCol("amount").notNull(),
});

export const assetCategories = pgTable("asset_categories", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  name: text("name").notNull(),
  defaultLifeMonths: integer("default_life_months").notNull().default(48),
  assetAccountId: uuid("asset_account_id"),
  expenseAccountId: uuid("expense_account_id"),
  accumAccountId: uuid("accum_account_id"),
});

export const assets = pgTable("assets", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  assetCode: text("asset_code").notNull(),
  name: text("name").notNull(),
  categoryId: uuid("category_id").references(() => assetCategories.id),
  acquisitionDate: date("acquisition_date").notNull(),
  acquisitionCost: moneyCol("acquisition_cost").notNull(),
  salvageValue: moneyCol("salvage_value").notNull().default("0.0000"),
  usefulLifeMonths: integer("useful_life_months").notNull(),
  depreciationMethod: text("depreciation_method").notNull().default("STRAIGHT_LINE"),
  location: text("location"),
  custodian: text("custodian"),
  projectId: uuid("project_id"),
  status: text("status").notNull().default("ACTIVE"),
  glAccountId: uuid("gl_account_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const assetDepreciationSchedules = pgTable("asset_depreciation_schedules", {
  id: uuid("id").primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assets.id),
  periodMonth: text("period_month").notNull(),
  amount: moneyCol("amount").notNull(),
  posted: boolean("posted").notNull().default(false),
  journalEntryId: uuid("journal_entry_id"),
});

export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  number: text("number").notNull(),
  customerId: uuid("customer_id").references(() => parties.id),
  invoiceDate: date("invoice_date").notNull(),
  dueDate: date("due_date"),
  status: text("status").notNull().default("DRAFT"),
  currency: text("currency").notNull().default("IDR"),
  subtotal: moneyCol("subtotal").notNull(),
  tax: moneyCol("tax").notNull().default("0.0000"),
  total: moneyCol("total").notNull(),
  amountPaid: moneyCol("amount_paid").notNull().default("0.0000"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const bills = pgTable("bills", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  number: text("number").notNull(),
  vendorId: uuid("vendor_id").references(() => parties.id),
  billDate: date("bill_date").notNull(),
  dueDate: date("due_date"),
  status: text("status").notNull().default("DRAFT"),
  currency: text("currency").notNull().default("IDR"),
  subtotal: moneyCol("subtotal").notNull(),
  tax: moneyCol("tax").notNull().default("0.0000"),
  total: moneyCol("total").notNull(),
  amountPaid: moneyCol("amount_paid").notNull().default("0.0000"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const payrollBatches = pgTable("payroll_batches", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  name: text("name").notNull(),
  periodMonth: text("period_month").notNull(),
  status: text("status").notNull().default("IMPORTED"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const payrollLines = pgTable("payroll_lines", {
  id: uuid("id").primaryKey(),
  batchId: uuid("batch_id")
    .notNull()
    .references(() => payrollBatches.id),
  employeeName: text("employee_name").notNull(),
  department: text("department"),
  project: text("project"),
  grossSalary: moneyCol("gross_salary").notNull(),
  allowance: moneyCol("allowance").notNull().default("0.0000"),
  deduction: moneyCol("deduction").notNull().default("0.0000"),
  tax: moneyCol("tax").notNull().default("0.0000"),
  netPay: moneyCol("net_pay").notNull(),
});

export const auditEvents = pgTable("audit_events", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id"),
  companyId: uuid("company_id"),
  actorUserId: uuid("actor_user_id"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  beforeJson: jsonb("before_json"),
  afterJson: jsonb("after_json"),
  reason: text("reason"),
  requestId: text("request_id"),
  ipHash: text("ip_hash"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  userId: uuid("user_id").references(() => users.id),
  title: text("title").notNull(),
  body: text("body").notNull(),
  href: text("href"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const taxCodes = pgTable("tax_codes", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  rate: moneyCol("rate").notNull(),
});
