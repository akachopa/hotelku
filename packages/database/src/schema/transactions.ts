import { boolean, date, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { companies, moneyCol, tenants, users } from "./identity";
import { bankAccounts, chartOfAccounts, parties, projects } from "./masters";

export const importBatches = pgTable("import_batches", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id),
  sourceType: text("source_type").notNull(),
  fileName: text("file_name").notNull(),
  storageKey: text("storage_key"),
  mimeType: text("mime_type"),
  sha256: text("sha256"),
  mappingJson: jsonb("mapping_json").$type<Record<string, string>>(),
  status: text("status").notNull().default("PENDING"),
  totalRows: integer("total_rows").notNull().default(0),
  validRows: integer("valid_rows").notNull().default(0),
  invalidRows: integer("invalid_rows").notNull().default(0),
  duplicateRows: integer("duplicate_rows").notNull().default(0),
  importedRows: integer("imported_rows").notNull().default(0),
  failedRows: integer("failed_rows").notNull().default(0),
  errorReport: text("error_report"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const importRows = pgTable("import_rows", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  batchId: uuid("batch_id")
    .notNull()
    .references(() => importBatches.id),
  rowNumber: integer("row_number").notNull(),
  originalJson: jsonb("original_json").$type<Record<string, string>>().notNull(),
  normalizedJson: jsonb("normalized_json").$type<Record<string, string>>(),
  status: text("status").notNull().default("PENDING"),
  errorMessage: text("error_message"),
  sourceTransactionId: uuid("source_transaction_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  documentType: text("document_type").notNull(),
  documentNumber: text("document_number"),
  documentDate: date("document_date"),
  dueDate: date("due_date"),
  vendorId: uuid("vendor_id").references(() => parties.id),
  customerId: uuid("customer_id").references(() => parties.id),
  currency: text("currency").notNull().default("IDR"),
  subtotal: moneyCol("subtotal").notNull().default("0.0000"),
  tax: moneyCol("tax").notNull().default("0.0000"),
  total: moneyCol("total").notNull().default("0.0000"),
  source: text("source").notNull().default("UPLOAD"),
  status: text("status").notNull().default("UPLOADED"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documentFiles = pgTable("document_files", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  documentId: uuid("document_id")
    .notNull()
    .references(() => documents.id),
  storageKey: text("storage_key").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull().default(0),
  sha256: text("sha256").notNull(),
  pageCount: integer("page_count").notNull().default(1),
  uploadedBy: uuid("uploaded_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sourceTransactions = pgTable("source_transactions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id),
  sourceType: text("source_type").notNull(),
  sourceId: uuid("source_id"),
  externalReference: text("external_reference"),
  transactionDate: date("transaction_date").notNull(),
  postedDate: date("posted_date"),
  descriptionRaw: text("description_raw").notNull(),
  descriptionNormalized: text("description_normalized").notNull(),
  descriptionOverride: text("description_override"),
  counterpartyRaw: text("counterparty_raw"),
  counterpartyId: uuid("counterparty_id").references(() => parties.id),
  currency: text("currency").notNull().default("IDR"),
  amountOriginal: moneyCol("amount_original").notNull(),
  exchangeRate: moneyCol("exchange_rate").notNull().default("1.0000"),
  amountBase: moneyCol("amount_base").notNull(),
  direction: text("direction").notNull(),
  debitCreditHint: text("debit_credit_hint"),
  bankAccountId: uuid("bank_account_id").references(() => bankAccounts.id),
  sourceFileId: uuid("source_file_id"),
  importBatchId: uuid("import_batch_id").references(() => importBatches.id),
  importRowNumber: integer("import_row_number"),
  dedupeHash: text("dedupe_hash").notNull(),
  duplicateStatus: text("duplicate_status").notNull().default("UNIQUE"),
  processingStatus: text("processing_status").notNull().default("PENDING"),
  classificationStatus: text("classification_status").notNull().default("UNCLASSIFIED"),
  reconciliationStatus: text("reconciliation_status").notNull().default("UNMATCHED"),
  suggestedAccountId: uuid("suggested_account_id").references(() => chartOfAccounts.id),
  suggestedTreatment: text("suggested_treatment"),
  confidence: moneyCol("confidence"),
  suggestionReason: text("suggestion_reason"),
  requiresReview: boolean("requires_review").notNull().default(true),
  documentId: uuid("document_id").references(() => documents.id),
  projectId: uuid("project_id").references(() => projects.id),
  version: integer("version").notNull().default(1),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const accountingTreatments = pgTable("accounting_treatments", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  sourceTransactionId: uuid("source_transaction_id")
    .notNull()
    .references(() => sourceTransactions.id),
  treatmentType: text("treatment_type").notNull(),
  accountId: uuid("account_id")
    .notNull()
    .references(() => chartOfAccounts.id),
  amount: moneyCol("amount").notNull(),
  percentage: moneyCol("percentage").notNull(),
  reason: text("reason"),
  policyReference: text("policy_reference"),
  confidence: moneyCol("confidence"),
  decidedBy: uuid("decided_by"),
  decisionSource: text("decision_source").notNull(),
  isOfficial: boolean("is_official").notNull().default(true),
  scenarioId: uuid("scenario_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rules = pgTable("rules", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  name: text("name").notNull(),
  priority: integer("priority").notNull().default(100),
  isActive: boolean("is_active").notNull().default(true),
  skipAi: boolean("skip_ai").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ruleConditions = pgTable("rule_conditions", {
  id: uuid("id").primaryKey(),
  ruleId: uuid("rule_id")
    .notNull()
    .references(() => rules.id),
  field: text("field").notNull(),
  operator: text("operator").notNull(),
  value: text("value").notNull(),
});

export const ruleActions = pgTable("rule_actions", {
  id: uuid("id").primaryKey(),
  ruleId: uuid("rule_id")
    .notNull()
    .references(() => rules.id),
  action: text("action").notNull(),
  value: text("value").notNull(),
});

export const ruleExecutions = pgTable("rule_executions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  ruleId: uuid("rule_id")
    .notNull()
    .references(() => rules.id),
  sourceTransactionId: uuid("source_transaction_id").references(() => sourceTransactions.id),
  matched: boolean("matched").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
