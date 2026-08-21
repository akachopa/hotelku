import { boolean, date, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { companies, moneyCol, tenants, users } from "./identity";
import { chartOfAccounts, costCenters, departments, parties, projects } from "./masters";
import { documents, sourceTransactions } from "./transactions";

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id),
  journalNumber: text("journal_number").notNull(),
  journalDate: date("journal_date").notNull(),
  journalType: text("journal_type").notNull().default("STANDARD"),
  sourceType: text("source_type"),
  sourceId: uuid("source_id"),
  description: text("description").notNull(),
  status: text("status").notNull().default("DRAFT"),
  scenarioId: uuid("scenario_id"),
  postedAt: timestamp("posted_at", { withTimezone: true }),
  postedBy: uuid("posted_by").references(() => users.id),
  reversalOfId: uuid("reversal_of_id"),
  reversedById: uuid("reversed_by_id"),
  periodId: uuid("period_id"),
  idempotencyKey: text("idempotency_key"),
  version: integer("version").notNull().default(1),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const journalLines = pgTable("journal_lines", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  journalEntryId: uuid("journal_entry_id")
    .notNull()
    .references(() => journalEntries.id),
  lineNo: integer("line_no").notNull(),
  accountId: uuid("account_id")
    .notNull()
    .references(() => chartOfAccounts.id),
  debit: moneyCol("debit").notNull().default("0.0000"),
  credit: moneyCol("credit").notNull().default("0.0000"),
  currency: text("currency").notNull().default("IDR"),
  exchangeRate: moneyCol("exchange_rate").notNull().default("1.0000"),
  baseDebit: moneyCol("base_debit").notNull().default("0.0000"),
  baseCredit: moneyCol("base_credit").notNull().default("0.0000"),
  partyId: uuid("party_id").references(() => parties.id),
  projectId: uuid("project_id").references(() => projects.id),
  costCenterId: uuid("cost_center_id").references(() => costCenters.id),
  departmentId: uuid("department_id").references(() => departments.id),
  sourceTransactionId: uuid("source_transaction_id").references(() => sourceTransactions.id),
  documentId: uuid("document_id").references(() => documents.id),
  treatmentId: uuid("treatment_id"),
  description: text("description"),
});

export const journalCandidates = pgTable("journal_candidates", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  sourceTransactionId: uuid("source_transaction_id")
    .notNull()
    .references(() => sourceTransactions.id),
  suggestedTreatment: text("suggested_treatment"),
  confidence: moneyCol("confidence"),
  reason: text("reason"),
  aiRunId: uuid("ai_run_id"),
  ruleId: uuid("rule_id"),
  status: text("status").notNull().default("DRAFT"),
  journalEntryId: uuid("journal_entry_id").references(() => journalEntries.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const journalCandidateLines = pgTable("journal_candidate_lines", {
  id: uuid("id").primaryKey(),
  candidateId: uuid("candidate_id")
    .notNull()
    .references(() => journalCandidates.id),
  accountId: uuid("account_id")
    .notNull()
    .references(() => chartOfAccounts.id),
  debit: moneyCol("debit").notNull().default("0.0000"),
  credit: moneyCol("credit").notNull().default("0.0000"),
  description: text("description"),
  suggestedAccount: text("suggested_account"),
  suggestedDimensions: text("suggested_dimensions"),
});

export const scenarios = pgTable("scenarios", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  baselineType: text("baseline_type").notNull().default("OFFICIAL"),
  baselineDate: date("baseline_date"),
  parentScenarioId: uuid("parent_scenario_id"),
  status: text("status").notNull().default("DRAFT"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const scenarioAdjustments = pgTable("scenario_adjustments", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  scenarioId: uuid("scenario_id")
    .notNull()
    .references(() => scenarios.id),
  sourceTransactionId: uuid("source_transaction_id").references(() => sourceTransactions.id),
  officialJournalId: uuid("official_journal_id").references(() => journalEntries.id),
  reasonCode: text("reason_code").notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const scenarioJournalEntries = pgTable("scenario_journal_entries", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  scenarioId: uuid("scenario_id")
    .notNull()
    .references(() => scenarios.id),
  adjustmentId: uuid("adjustment_id").references(() => scenarioAdjustments.id),
  journalDate: date("journal_date").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const scenarioJournalLines = pgTable("scenario_journal_lines", {
  id: uuid("id").primaryKey(),
  scenarioJournalId: uuid("scenario_journal_id")
    .notNull()
    .references(() => scenarioJournalEntries.id),
  accountId: uuid("account_id")
    .notNull()
    .references(() => chartOfAccounts.id),
  debit: moneyCol("debit").notNull().default("0.0000"),
  credit: moneyCol("credit").notNull().default("0.0000"),
  description: text("description"),
});

export const bankReconciliations = pgTable("bank_reconciliations", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  companyId: uuid("company_id").notNull(),
  bankAccountId: uuid("bank_account_id").notNull(),
  statementDate: date("statement_date").notNull(),
  statementBalance: moneyCol("statement_balance").notNull(),
  bookBalance: moneyCol("book_balance").notNull(),
  status: text("status").notNull().default("OPEN"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const bankReconciliationItems = pgTable("bank_reconciliation_items", {
  id: uuid("id").primaryKey(),
  reconciliationId: uuid("reconciliation_id")
    .notNull()
    .references(() => bankReconciliations.id),
  sourceTransactionId: uuid("source_transaction_id").references(() => sourceTransactions.id),
  journalLineId: uuid("journal_line_id").references(() => journalLines.id),
  status: text("status").notNull().default("UNMATCHED"),
  note: text("note"),
});
