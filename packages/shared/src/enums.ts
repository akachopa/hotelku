export const ACCOUNT_TYPES = [
  "ASSET",
  "LIABILITY",
  "EQUITY",
  "REVENUE",
  "EXPENSE",
  "OTHER_INCOME",
  "OTHER_EXPENSE",
] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const NORMAL_BALANCES = ["DEBIT", "CREDIT"] as const;
export type NormalBalance = (typeof NORMAL_BALANCES)[number];

export const SOURCE_TYPES = [
  "BANK_STATEMENT",
  "CASH",
  "INVOICE",
  "BILL",
  "PAYROLL",
  "ASSET",
  "BUDGET",
  "MANUAL",
  "API",
  "EMAIL",
  "POS",
  "OTHER",
] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export const DIRECTIONS = ["IN", "OUT"] as const;
export type Direction = (typeof DIRECTIONS)[number];

export const PROCESSING_STATUSES = [
  "PENDING",
  "QUEUED",
  "PROCESSING",
  "ANALYZING",
  "REVIEW_READY",
  "COMPLETED",
  "FAILED",
] as const;
export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number];

export const CLASSIFICATION_STATUSES = [
  "UNCLASSIFIED",
  "RULE_MATCHED",
  "AI_SUGGESTED",
  "NEEDS_REVIEW",
  "CLASSIFIED",
  "REJECTED",
  "AI_FAILED",
] as const;
export type ClassificationStatus = (typeof CLASSIFICATION_STATUSES)[number];

export const RECONCILIATION_STATUSES = [
  "UNMATCHED",
  "PARTIAL",
  "MATCHED",
  "RECONCILED",
  "EXCLUDED",
] as const;
export type ReconciliationStatus = (typeof RECONCILIATION_STATUSES)[number];

export const DUPLICATE_STATUSES = [
  "UNIQUE",
  "POSSIBLE_DUPLICATE",
  "DUPLICATE",
  "MANUALLY_CONFIRMED",
] as const;
export type DuplicateStatus = (typeof DUPLICATE_STATUSES)[number];

export const JOURNAL_STATUSES = [
  "DRAFT",
  "AI_SUGGESTED",
  "REVIEW_REQUIRED",
  "APPROVED",
  "POSTED",
  "REVERSED",
  "REJECTED",
] as const;
export type JournalStatus = (typeof JOURNAL_STATUSES)[number];

export const JOURNAL_TYPES = [
  "STANDARD",
  "OPENING",
  "ADJUSTING",
  "REVERSAL",
  "CORRECTION",
  "CLOSING",
  "PAYROLL",
  "DEPRECIATION",
  "SCENARIO",
] as const;
export type JournalType = (typeof JOURNAL_TYPES)[number];

export const TREATMENT_TYPES = [
  "EXPENSE",
  "ASSET",
  "PREPAID",
  "RECEIVABLE",
  "PAYABLE",
  "ADVANCE",
  "REVENUE",
  "DEFERRED_REVENUE",
  "ACCRUAL",
  "EQUITY",
  "TRANSFER",
  "TAX",
  "OTHER",
] as const;
export type TreatmentType = (typeof TREATMENT_TYPES)[number];

export const DECISION_SOURCES = ["RULE", "AI", "USER", "IMPORT", "SYSTEM"] as const;
export type DecisionSource = (typeof DECISION_SOURCES)[number];

export const PERIOD_STATUSES = ["OPEN", "SOFT_LOCKED", "CLOSED"] as const;
export type PeriodStatus = (typeof PERIOD_STATUSES)[number];

export const SCENARIO_STATUSES = ["DRAFT", "FROZEN", "APPROVED", "ARCHIVED"] as const;
export type ScenarioStatus = (typeof SCENARIO_STATUSES)[number];

export const PARTY_TYPES = [
  "CUSTOMER",
  "VENDOR",
  "EMPLOYEE",
  "BANK",
  "GOVERNMENT",
  "OTHER",
] as const;
export type PartyType = (typeof PARTY_TYPES)[number];

export const CASH_FLOW_CATEGORIES = ["OPERATING", "INVESTING", "FINANCING"] as const;
export type CashFlowCategory = (typeof CASH_FLOW_CATEGORIES)[number];

export const ROLES = [
  "OWNER",
  "FINANCE_MANAGER",
  "ACCOUNTANT",
  "FINANCE_STAFF",
  "REVIEWER",
  "AUDITOR",
  "VIEWER",
] as const;
export type RoleName = (typeof ROLES)[number];

export const PERMISSIONS = [
  "DASHBOARD_VIEW",
  "TRANSACTION_VIEW",
  "TRANSACTION_IMPORT",
  "TRANSACTION_EDIT",
  "TRANSACTION_CLASSIFY",
  "TRANSACTION_APPROVE",
  "JOURNAL_VIEW",
  "JOURNAL_CREATE",
  "JOURNAL_APPROVE",
  "JOURNAL_POST",
  "JOURNAL_REVERSE",
  "REPORT_VIEW",
  "REPORT_EXPORT",
  "SCENARIO_VIEW",
  "SCENARIO_CREATE",
  "SCENARIO_APPROVE",
  "BUDGET_VIEW",
  "BUDGET_EDIT",
  "BUDGET_APPROVE",
  "ASSET_VIEW",
  "ASSET_EDIT",
  "AUDIT_VIEW",
  "COMPANY_MANAGE",
  "USER_MANAGE",
  "RULE_MANAGE",
  "PERIOD_CLOSE",
  "PERIOD_REOPEN",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const REASON_CODES = [
  "ACCOUNT_RECLASSIFICATION",
  "CAPITALIZATION",
  "PREPAID_RECOGNITION",
  "ACCRUAL",
  "PROJECT_REALLOCATION",
  "CORRECTION",
  "AUDIT_ADJUSTMENT",
  "TAX_ADJUSTMENT",
  "OTHER",
] as const;
export type ReasonCode = (typeof REASON_CODES)[number];

export const DOCUMENT_TYPES = [
  "INVOICE",
  "RECEIPT",
  "BILL",
  "BANK_STATEMENT",
  "PAYROLL",
  "CONTRACT",
  "OTHER",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const INVOICE_STATUSES = [
  "DRAFT",
  "ISSUED",
  "PARTIALLY_PAID",
  "PAID",
  "OVERDUE",
  "VOID",
] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const DEPRECIATION_METHODS = ["STRAIGHT_LINE", "DECLINING_BALANCE", "MANUAL"] as const;
export type DepreciationMethod = (typeof DEPRECIATION_METHODS)[number];

export const ROLE_PERMISSIONS: Record<RoleName, Permission[]> = {
  OWNER: [...PERMISSIONS],
  FINANCE_MANAGER: [
    "DASHBOARD_VIEW",
    "TRANSACTION_VIEW",
    "TRANSACTION_IMPORT",
    "TRANSACTION_EDIT",
    "TRANSACTION_CLASSIFY",
    "TRANSACTION_APPROVE",
    "JOURNAL_VIEW",
    "JOURNAL_CREATE",
    "JOURNAL_APPROVE",
    "JOURNAL_POST",
    "JOURNAL_REVERSE",
    "REPORT_VIEW",
    "REPORT_EXPORT",
    "SCENARIO_VIEW",
    "SCENARIO_CREATE",
    "SCENARIO_APPROVE",
    "BUDGET_VIEW",
    "BUDGET_EDIT",
    "BUDGET_APPROVE",
    "ASSET_VIEW",
    "ASSET_EDIT",
    "AUDIT_VIEW",
    "RULE_MANAGE",
    "PERIOD_CLOSE",
  ],
  ACCOUNTANT: [
    "DASHBOARD_VIEW",
    "TRANSACTION_VIEW",
    "TRANSACTION_IMPORT",
    "TRANSACTION_EDIT",
    "TRANSACTION_CLASSIFY",
    "TRANSACTION_APPROVE",
    "JOURNAL_VIEW",
    "JOURNAL_CREATE",
    "JOURNAL_APPROVE",
    "JOURNAL_POST",
    "JOURNAL_REVERSE",
    "REPORT_VIEW",
    "REPORT_EXPORT",
    "SCENARIO_VIEW",
    "SCENARIO_CREATE",
    "BUDGET_VIEW",
    "ASSET_VIEW",
    "ASSET_EDIT",
    "AUDIT_VIEW",
    "RULE_MANAGE",
  ],
  FINANCE_STAFF: [
    "DASHBOARD_VIEW",
    "TRANSACTION_VIEW",
    "TRANSACTION_IMPORT",
    "TRANSACTION_EDIT",
    "REPORT_VIEW",
    "BUDGET_VIEW",
    "ASSET_VIEW",
  ],
  REVIEWER: [
    "DASHBOARD_VIEW",
    "TRANSACTION_VIEW",
    "TRANSACTION_CLASSIFY",
    "TRANSACTION_APPROVE",
    "JOURNAL_VIEW",
    "JOURNAL_APPROVE",
    "REPORT_VIEW",
    "SCENARIO_VIEW",
    "AUDIT_VIEW",
  ],
  AUDITOR: [
    "DASHBOARD_VIEW",
    "TRANSACTION_VIEW",
    "JOURNAL_VIEW",
    "REPORT_VIEW",
    "SCENARIO_VIEW",
    "AUDIT_VIEW",
    "BUDGET_VIEW",
    "ASSET_VIEW",
  ],
  VIEWER: ["DASHBOARD_VIEW", "TRANSACTION_VIEW", "JOURNAL_VIEW", "REPORT_VIEW", "BUDGET_VIEW"],
};
