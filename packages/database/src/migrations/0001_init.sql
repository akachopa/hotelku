CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  password_hash text NOT NULL,
  image text,
  locale text NOT NULL DEFAULT 'id-ID',
  email_verified_at timestamptz,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  ip_hash text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tenant_members (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  user_id uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name text NOT NULL,
  legal_name text NOT NULL,
  npwp text,
  timezone text NOT NULL DEFAULT 'Asia/Jakarta',
  locale text NOT NULL DEFAULT 'id-ID',
  base_currency text NOT NULL DEFAULT 'IDR',
  fiscal_year_start_month text NOT NULL DEFAULT '01',
  capitalization_threshold numeric(24,4) NOT NULL DEFAULT 10000000.0000,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS company_settings (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid NOT NULL REFERENCES companies(id),
  journal_number_prefix text NOT NULL DEFAULT 'JV',
  negative_number_style text NOT NULL DEFAULT 'minus',
  ai_high_confidence numeric(24,4) NOT NULL DEFAULT 0.9500,
  ai_medium_confidence numeric(24,4) NOT NULL DEFAULT 0.8000,
  approval_staff_limit numeric(24,4) NOT NULL DEFAULT 5000000.0000,
  approval_manager_limit numeric(24,4) NOT NULL DEFAULT 50000000.0000,
  report_basis text NOT NULL DEFAULT 'ACCRUAL',
  period_lock_policy text NOT NULL DEFAULT 'SOFT_THEN_CLOSE',
  feature_flags text NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS company_members (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid NOT NULL REFERENCES companies(id),
  user_id uuid NOT NULL REFERENCES users(id),
  role text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text
);

CREATE TABLE IF NOT EXISTS permissions (
  id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE,
  description text
);

CREATE TABLE IF NOT EXISTS role_permissions (
  id uuid PRIMARY KEY,
  role_id uuid NOT NULL REFERENCES roles(id),
  permission_id uuid NOT NULL REFERENCES permissions(id)
);

CREATE TABLE IF NOT EXISTS fiscal_years (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS accounting_periods (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid NOT NULL REFERENCES companies(id),
  fiscal_year_id uuid NOT NULL REFERENCES fiscal_years(id),
  name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status text NOT NULL DEFAULT 'OPEN',
  closed_at timestamptz,
  closed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS currencies (
  id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  symbol text NOT NULL,
  precision text NOT NULL DEFAULT '0'
);

CREATE TABLE IF NOT EXISTS exchange_rates (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid NOT NULL REFERENCES companies(id),
  from_currency text NOT NULL,
  to_currency text NOT NULL,
  rate numeric(24,4) NOT NULL,
  rate_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chart_of_accounts (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid NOT NULL REFERENCES companies(id),
  code text NOT NULL,
  name text NOT NULL,
  account_type text NOT NULL,
  normal_balance text NOT NULL,
  parent_id uuid,
  is_postable boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  cash_flow_category text,
  tax_mapping text,
  report_group text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (company_id, code)
);

CREATE TABLE IF NOT EXISTS account_groups (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  statement text NOT NULL,
  sort_order text NOT NULL DEFAULT '0',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS branches (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS cost_centers (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'ACTIVE',
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS parties (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  party_type text NOT NULL,
  npwp text,
  email text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS party_aliases (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  party_id uuid NOT NULL REFERENCES parties(id),
  alias text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS party_bank_accounts (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  party_id uuid NOT NULL REFERENCES parties(id),
  bank_name text NOT NULL,
  account_number text NOT NULL,
  account_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bank_accounts (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  bank_name text NOT NULL,
  account_number text NOT NULL,
  currency text NOT NULL DEFAULT 'IDR',
  gl_account_id uuid REFERENCES chart_of_accounts(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS import_batches (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  source_type text NOT NULL,
  file_name text NOT NULL,
  storage_key text,
  mime_type text,
  sha256 text,
  mapping_json jsonb,
  status text NOT NULL DEFAULT 'PENDING',
  total_rows integer NOT NULL DEFAULT 0,
  valid_rows integer NOT NULL DEFAULT 0,
  invalid_rows integer NOT NULL DEFAULT 0,
  duplicate_rows integer NOT NULL DEFAULT 0,
  imported_rows integer NOT NULL DEFAULT 0,
  failed_rows integer NOT NULL DEFAULT 0,
  error_report text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS import_rows (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  batch_id uuid NOT NULL REFERENCES import_batches(id),
  row_number integer NOT NULL,
  original_json jsonb NOT NULL,
  normalized_json jsonb,
  status text NOT NULL DEFAULT 'PENDING',
  error_message text,
  source_transaction_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  document_type text NOT NULL,
  document_number text,
  document_date date,
  due_date date,
  vendor_id uuid,
  customer_id uuid,
  currency text NOT NULL DEFAULT 'IDR',
  subtotal numeric(24,4) NOT NULL DEFAULT 0,
  tax numeric(24,4) NOT NULL DEFAULT 0,
  total numeric(24,4) NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'UPLOAD',
  status text NOT NULL DEFAULT 'UPLOADED',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS document_files (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  document_id uuid NOT NULL REFERENCES documents(id),
  storage_key text NOT NULL,
  original_name text NOT NULL,
  mime_type text NOT NULL,
  size integer NOT NULL DEFAULT 0,
  sha256 text NOT NULL,
  page_count integer NOT NULL DEFAULT 1,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS source_transactions (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  source_type text NOT NULL,
  source_id uuid,
  external_reference text,
  transaction_date date NOT NULL,
  posted_date date,
  description_raw text NOT NULL,
  description_normalized text NOT NULL,
  description_override text,
  counterparty_raw text,
  counterparty_id uuid,
  currency text NOT NULL DEFAULT 'IDR',
  amount_original numeric(24,4) NOT NULL,
  exchange_rate numeric(24,4) NOT NULL DEFAULT 1,
  amount_base numeric(24,4) NOT NULL,
  direction text NOT NULL,
  debit_credit_hint text,
  bank_account_id uuid,
  source_file_id uuid,
  import_batch_id uuid,
  import_row_number integer,
  dedupe_hash text NOT NULL,
  duplicate_status text NOT NULL DEFAULT 'UNIQUE',
  processing_status text NOT NULL DEFAULT 'PENDING',
  classification_status text NOT NULL DEFAULT 'UNCLASSIFIED',
  reconciliation_status text NOT NULL DEFAULT 'UNMATCHED',
  suggested_account_id uuid,
  suggested_treatment text,
  confidence numeric(24,4),
  suggestion_reason text,
  requires_review boolean NOT NULL DEFAULT true,
  document_id uuid,
  project_id uuid,
  version integer NOT NULL DEFAULT 1,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS accounting_treatments (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  source_transaction_id uuid NOT NULL REFERENCES source_transactions(id),
  treatment_type text NOT NULL,
  account_id uuid NOT NULL REFERENCES chart_of_accounts(id),
  amount numeric(24,4) NOT NULL,
  percentage numeric(24,4) NOT NULL,
  reason text,
  policy_reference text,
  confidence numeric(24,4),
  decided_by uuid,
  decision_source text NOT NULL,
  is_official boolean NOT NULL DEFAULT true,
  scenario_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rules (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  priority integer NOT NULL DEFAULT 100,
  is_active boolean NOT NULL DEFAULT true,
  skip_ai boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rule_conditions (
  id uuid PRIMARY KEY,
  rule_id uuid NOT NULL REFERENCES rules(id),
  field text NOT NULL,
  operator text NOT NULL,
  value text NOT NULL
);

CREATE TABLE IF NOT EXISTS rule_actions (
  id uuid PRIMARY KEY,
  rule_id uuid NOT NULL REFERENCES rules(id),
  action text NOT NULL,
  value text NOT NULL
);

CREATE TABLE IF NOT EXISTS rule_executions (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  rule_id uuid NOT NULL REFERENCES rules(id),
  source_transaction_id uuid,
  matched boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  journal_number text NOT NULL,
  journal_date date NOT NULL,
  journal_type text NOT NULL DEFAULT 'STANDARD',
  source_type text,
  source_id uuid,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'DRAFT',
  scenario_id uuid,
  posted_at timestamptz,
  posted_by uuid,
  reversal_of_id uuid,
  reversed_by_id uuid,
  period_id uuid,
  idempotency_key text,
  version integer NOT NULL DEFAULT 1,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, journal_number)
);

CREATE TABLE IF NOT EXISTS journal_lines (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
  line_no integer NOT NULL,
  account_id uuid NOT NULL REFERENCES chart_of_accounts(id),
  debit numeric(24,4) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit numeric(24,4) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  currency text NOT NULL DEFAULT 'IDR',
  exchange_rate numeric(24,4) NOT NULL DEFAULT 1,
  base_debit numeric(24,4) NOT NULL DEFAULT 0,
  base_credit numeric(24,4) NOT NULL DEFAULT 0,
  party_id uuid,
  project_id uuid,
  cost_center_id uuid,
  department_id uuid,
  source_transaction_id uuid,
  document_id uuid,
  treatment_id uuid,
  description text
);

CREATE TABLE IF NOT EXISTS journal_candidates (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  source_transaction_id uuid NOT NULL REFERENCES source_transactions(id),
  suggested_treatment text,
  confidence numeric(24,4),
  reason text,
  ai_run_id uuid,
  rule_id uuid,
  status text NOT NULL DEFAULT 'DRAFT',
  journal_entry_id uuid REFERENCES journal_entries(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS journal_candidate_lines (
  id uuid PRIMARY KEY,
  candidate_id uuid NOT NULL REFERENCES journal_candidates(id),
  account_id uuid NOT NULL REFERENCES chart_of_accounts(id),
  debit numeric(24,4) NOT NULL DEFAULT 0,
  credit numeric(24,4) NOT NULL DEFAULT 0,
  description text,
  suggested_account text,
  suggested_dimensions text
);

CREATE TABLE IF NOT EXISTS scenarios (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  description text,
  baseline_type text NOT NULL DEFAULT 'OFFICIAL',
  baseline_date date,
  parent_scenario_id uuid,
  status text NOT NULL DEFAULT 'DRAFT',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scenario_adjustments (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  scenario_id uuid NOT NULL REFERENCES scenarios(id),
  source_transaction_id uuid,
  official_journal_id uuid,
  reason_code text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scenario_journal_entries (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  scenario_id uuid NOT NULL REFERENCES scenarios(id),
  adjustment_id uuid,
  journal_date date NOT NULL,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scenario_journal_lines (
  id uuid PRIMARY KEY,
  scenario_journal_id uuid NOT NULL REFERENCES scenario_journal_entries(id),
  account_id uuid NOT NULL REFERENCES chart_of_accounts(id),
  debit numeric(24,4) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit numeric(24,4) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  description text
);

CREATE TABLE IF NOT EXISTS bank_reconciliations (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  bank_account_id uuid NOT NULL,
  statement_date date NOT NULL,
  statement_balance numeric(24,4) NOT NULL,
  book_balance numeric(24,4) NOT NULL,
  status text NOT NULL DEFAULT 'OPEN',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bank_reconciliation_items (
  id uuid PRIMARY KEY,
  reconciliation_id uuid NOT NULL REFERENCES bank_reconciliations(id),
  source_transaction_id uuid,
  journal_line_id uuid,
  status text NOT NULL DEFAULT 'UNMATCHED',
  note text
);

CREATE TABLE IF NOT EXISTS ai_runs (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  provider text NOT NULL,
  model text NOT NULL,
  prompt_version text NOT NULL,
  purpose text NOT NULL,
  input_reference text,
  output jsonb,
  structured_output jsonb,
  confidence numeric(24,4),
  latency_ms integer,
  token_usage integer,
  estimated_cost numeric(24,4),
  status text NOT NULL DEFAULT 'COMPLETED',
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_predictions (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  ai_run_id uuid NOT NULL REFERENCES ai_runs(id),
  source_transaction_id uuid,
  suggested_account_code text,
  treatment_type text,
  party_name text,
  project text,
  confidence numeric(24,4),
  reason text,
  requires_review boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_feedback (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  prediction_id uuid,
  source_transaction_id uuid,
  original_account_code text,
  corrected_account_code text,
  original_treatment text,
  corrected_treatment text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prompt_versions (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  version text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budgets (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  year integer NOT NULL,
  status text NOT NULL DEFAULT 'DRAFT',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budget_versions (
  id uuid PRIMARY KEY,
  budget_id uuid NOT NULL REFERENCES budgets(id),
  name text NOT NULL,
  version_no integer NOT NULL,
  is_current boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budget_lines (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  budget_version_id uuid NOT NULL REFERENCES budget_versions(id),
  account_id uuid,
  project_id uuid,
  department_id uuid,
  cost_center_id uuid,
  period_month text NOT NULL,
  amount numeric(24,4) NOT NULL
);

CREATE TABLE IF NOT EXISTS asset_categories (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  default_life_months integer NOT NULL DEFAULT 48,
  asset_account_id uuid,
  expense_account_id uuid,
  accum_account_id uuid
);

CREATE TABLE IF NOT EXISTS assets (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  asset_code text NOT NULL,
  name text NOT NULL,
  category_id uuid,
  acquisition_date date NOT NULL,
  acquisition_cost numeric(24,4) NOT NULL,
  salvage_value numeric(24,4) NOT NULL DEFAULT 0,
  useful_life_months integer NOT NULL,
  depreciation_method text NOT NULL DEFAULT 'STRAIGHT_LINE',
  location text,
  custodian text,
  project_id uuid,
  status text NOT NULL DEFAULT 'ACTIVE',
  gl_account_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS asset_depreciation_schedules (
  id uuid PRIMARY KEY,
  asset_id uuid NOT NULL REFERENCES assets(id),
  period_month text NOT NULL,
  amount numeric(24,4) NOT NULL,
  posted boolean NOT NULL DEFAULT false,
  journal_entry_id uuid
);

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  number text NOT NULL,
  customer_id uuid,
  invoice_date date NOT NULL,
  due_date date,
  status text NOT NULL DEFAULT 'DRAFT',
  currency text NOT NULL DEFAULT 'IDR',
  subtotal numeric(24,4) NOT NULL,
  tax numeric(24,4) NOT NULL DEFAULT 0,
  total numeric(24,4) NOT NULL,
  amount_paid numeric(24,4) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bills (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  number text NOT NULL,
  vendor_id uuid,
  bill_date date NOT NULL,
  due_date date,
  status text NOT NULL DEFAULT 'DRAFT',
  currency text NOT NULL DEFAULT 'IDR',
  subtotal numeric(24,4) NOT NULL,
  tax numeric(24,4) NOT NULL DEFAULT 0,
  total numeric(24,4) NOT NULL,
  amount_paid numeric(24,4) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payroll_batches (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  name text NOT NULL,
  period_month text NOT NULL,
  status text NOT NULL DEFAULT 'IMPORTED',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payroll_lines (
  id uuid PRIMARY KEY,
  batch_id uuid NOT NULL REFERENCES payroll_batches(id),
  employee_name text NOT NULL,
  department text,
  project text,
  gross_salary numeric(24,4) NOT NULL,
  allowance numeric(24,4) NOT NULL DEFAULT 0,
  deduction numeric(24,4) NOT NULL DEFAULT 0,
  tax numeric(24,4) NOT NULL DEFAULT 0,
  net_pay numeric(24,4) NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_events (
  id uuid PRIMARY KEY,
  tenant_id uuid,
  company_id uuid,
  actor_user_id uuid,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  before_json jsonb,
  after_json jsonb,
  reason text,
  request_id text,
  ip_hash text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  user_id uuid,
  title text NOT NULL,
  body text NOT NULL,
  href text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tax_codes (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  company_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  rate numeric(24,4) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_src_tx_company_date ON source_transactions (company_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_src_tx_company_status ON source_transactions (company_id, classification_status);
CREATE INDEX IF NOT EXISTS idx_src_tx_dedupe ON source_transactions (company_id, dedupe_hash);
CREATE INDEX IF NOT EXISTS idx_src_tx_extref ON source_transactions (company_id, external_reference);
CREATE INDEX IF NOT EXISTS idx_jl_company_account_date ON journal_lines (company_id, account_id);
CREATE INDEX IF NOT EXISTS idx_je_company_date ON journal_entries (company_id, journal_date);
CREATE INDEX IF NOT EXISTS idx_je_status ON journal_entries (company_id, status);
CREATE INDEX IF NOT EXISTS idx_audit_company ON audit_events (company_id, created_at);
CREATE INDEX IF NOT EXISTS idx_parties_company ON parties (company_id);
