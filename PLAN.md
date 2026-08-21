# PLAN.MD
# Accounting Intelligence Platform
## AI-Powered Automated Accounting from Raw Financial Data

> Dokumen ini adalah blueprint implementasi end-to-end untuk membangun aplikasi akuntansi otomatis berbasis AI yang menerima data mentah seperti rekening koran, transaksi client, payroll, nota, invoice, aset, anggaran, dan bukti transaksi; melakukan ekstraksi, pencocokan, klasifikasi, pembentukan jurnal, review, posting, rekonsiliasi, reporting, dan simulasi beberapa perlakuan akuntansi tanpa merusak buku resmi.

---

# 1. Visi Produk

Membangun **Accounting Intelligence Platform** yang mengubah data keuangan mentah menjadi informasi akuntansi terstruktur, dapat ditelusuri, dapat diaudit, dan dapat disimulasikan.

Platform bukan sekadar aplikasi pencatatan akuntansi.

Platform harus mampu:

1. Mengumpulkan data keuangan dari banyak sumber.
2. Menjaga data mentah tetap utuh sebagai sumber kebenaran.
3. Membaca dokumen dan transaksi menggunakan AI.
4. Mencocokkan transaksi bank, invoice, vendor, client, proyek, payroll, aset, dan dokumen pendukung.
5. Memberikan rekomendasi klasifikasi akuntansi.
6. Menjalankan rule engine untuk transaksi yang berulang.
7. Membentuk candidate journal, bukan langsung mem-posting secara sembarangan.
8. Memungkinkan accountant/reviewer menyetujui, mengedit, split, merge, menolak, atau meminta analisis ulang.
9. Menghasilkan buku besar dan laporan keuangan.
10. Membandingkan anggaran vs realisasi.
11. Membuat beberapa versi/skenario laporan berdasarkan accounting treatment yang berbeda.
12. Menjaga audit trail lengkap atas setiap keputusan.
13. Menyediakan AI Accounting Copilot untuk analisis.
14. Tetap nyaman digunakan melalui desktop, tablet, dan mobile.

---

# 2. Prinsip Produk yang Tidak Boleh Dilanggar

## 2.1 Single Source of Truth

Raw transaction tidak boleh berubah hanya karena klasifikasi akuntansi berubah.

Contoh:

```text
Bank Transaction
Tanggal : 12 Agustus 2026
Nominal : Rp120.000.000
Penerima: PT ABC
Deskripsi: Pembayaran Pengembangan Sistem
```

Data tersebut adalah fakta transaksi.

Apakah transaksi tersebut dianggap:

- biaya,
- aset,
- prepaid,
- uang muka,
- kombinasi beberapa akun,

adalah **accounting treatment**, bukan perubahan data sumber.

---

## 2.2 Double Entry Accounting

Semua jurnal resmi harus balance:

```text
Total Debit = Total Credit
```

Sistem tidak boleh mengizinkan jurnal tidak balance untuk diposting.

---

## 2.3 AI is Advisor, Accounting Engine is Authority

AI boleh:

- membaca,
- mengekstrak,
- mengklasifikasikan,
- mencari pola,
- memberi confidence score,
- memberi alasan,
- merekomendasikan jurnal.

AI tidak boleh menjadi satu-satunya sumber kebenaran akuntansi.

Validasi akhir dilakukan oleh:

1. deterministic accounting rules,
2. configured company policy,
3. approval workflow,
4. accounting engine.

---

## 2.4 Posted Journal is Immutable

Jurnal dengan status `POSTED` tidak boleh diedit atau dihapus.

Koreksi harus dilakukan menggunakan:

- reversal journal,
- adjusting journal,
- correction journal.

Tujuannya:

- auditability,
- traceability,
- integritas historical reporting.

---

## 2.5 Simulation Must Not Corrupt Official Books

Scenario reporting tidak membuat copy transaksi mentah.

Struktur:

```text
RAW SOURCE
   ↓
OFFICIAL BOOK
   ↓
SCENARIO OVERLAY
   ├── Scenario A
   ├── Scenario B
   └── Scenario C
```

Scenario hanya menyimpan adjustment/treatment layer.

---

## 2.6 Every Number Must Be Traceable

Angka dalam laporan harus dapat diklik hingga:

```text
Financial Report
→ General Ledger
→ Journal
→ Journal Line
→ Accounting Treatment
→ Source Transaction
→ Source Document
```

---

# 3. Target Pengguna

## 3.1 Super Admin Platform

Mengelola:

- tenant/company,
- subscription,
- global settings,
- feature flags,
- model/provider AI,
- system health.

## 3.2 Owner / Director

Fokus pada:

- dashboard,
- cash flow,
- laba rugi,
- budget vs actual,
- scenario comparison,
- AI insight.

## 3.3 Finance Manager

Fokus pada:

- transaction review,
- approval,
- reporting,
- budgeting,
- reconciliation,
- closing period.

## 3.4 Accountant

Fokus pada:

- chart of accounts,
- candidate journal,
- journal posting,
- adjustment,
- asset,
- accrual,
- prepaid,
- reconciliation.

## 3.5 Finance Staff

Fokus pada:

- upload dokumen,
- transaction inbox,
- melengkapi metadata,
- vendor/client matching.

## 3.6 Auditor / Reviewer

Read-only atau controlled access untuk:

- laporan,
- journal,
- source document,
- audit trail,
- scenario tertentu.

---

# 4. Multi-Company / Multi-Tenant

Aplikasi sejak awal harus siap multi-company.

Hierarchy:

```text
Platform
└── Organization / Tenant
    ├── Company A
    │   ├── Branch
    │   ├── Department
    │   ├── Project
    │   └── Cost Center
    ├── Company B
    └── Company C
```

User dapat menjadi anggota beberapa company dengan role berbeda.

Contoh:

```text
Robbi
├── PT A → Owner
├── PT B → Reviewer
└── PT C → Auditor
```

Setiap business table wajib memiliki minimal:

```text
tenant_id
company_id
```

Isolasi data menggunakan PostgreSQL Row-Level Security plus application permission check.

---

# 5. Stack Teknologi Utama

## 5.1 Rekomendasi Utama

Gunakan **TypeScript end-to-end modular monolith**.

Tujuan:

- development cepat,
- satu bahasa,
- mudah dikerjakan AI coding agent,
- deployment sederhana,
- tidak premature microservices,
- dapat dipisahkan menjadi service jika volume meningkat.

### Core Stack

| Area | Teknologi |
|---|---|
| Runtime | Node.js 24 LTS |
| Web Framework | Next.js 16.3+ App Router |
| Language | TypeScript strict mode |
| UI | React |
| CSS | Tailwind CSS 4 |
| Component System | shadcn/ui + Base UI |
| Form | React Hook Form |
| Validation | Zod |
| Database | PostgreSQL 18 |
| ORM | Drizzle ORM |
| Queue | BullMQ |
| Queue Backend | Redis |
| Authentication | Better Auth |
| Authorization | Custom RBAC + PostgreSQL RLS |
| Object Storage | S3-compatible |
| AI | OpenAI Responses API |
| AI Output | Structured Outputs / JSON Schema |
| Charts | Recharts |
| Data Table | TanStack Table |
| Client Cache | TanStack Query hanya jika diperlukan |
| State UI | Zustand hanya untuk transient complex UI state |
| Email | Resend / SMTP adapter |
| PDF Report | server-side HTML → PDF |
| Excel Export | ExcelJS |
| CSV Import | Papa Parse / fast-csv |
| Testing | Vitest + Playwright |
| Error Monitoring | Sentry |
| Observability | OpenTelemetry |
| Container | Docker |
| Reverse Proxy | Nginx atau Caddy |
| CI/CD | GitHub Actions |
| Package Manager | pnpm |
| Monorepo | pnpm workspace + Turborepo opsional |

---

# 6. Kenapa Tidak Langsung Microservices

Jangan membuat:

```text
auth-service
accounting-service
ai-service
document-service
report-service
budget-service
...
```

pada fase awal.

Gunakan:

```text
Next.js App
├── API / Server Actions
├── Domain Services
├── Accounting Engine
├── AI Adapter
├── Repository Layer
└── Worker
```

plus:

```text
PostgreSQL
Redis
Object Storage
```

Worker berjalan sebagai process/container terpisah, tetapi menggunakan codebase yang sama.

Ketika volume sangat besar, module tertentu dapat dipisahkan.

---

# 7. Arsitektur Aplikasi

```text
                     ┌─────────────────────┐
                     │     WEB / MOBILE    │
                     │ Responsive Next.js  │
                     └──────────┬──────────┘
                                │
                     ┌──────────▼──────────┐
                     │ Application Layer   │
                     │ Auth / RBAC / API   │
                     └──────────┬──────────┘
                                │
             ┌──────────────────┼───────────────────┐
             │                  │                   │
     ┌───────▼────────┐ ┌──────▼────────┐ ┌────────▼───────┐
     │ Accounting     │ │ AI Orchestrator│ │ Import Engine  │
     │ Engine         │ │                │ │                │
     └───────┬────────┘ └──────┬────────┘ └────────┬───────┘
             │                 │                    │
             └─────────────┬───┴────────────────────┘
                           │
                  ┌────────▼────────┐
                  │   PostgreSQL    │
                  │ Ledger + Meta   │
                  └─────────────────┘

          ┌────────────────────────────────────┐
          │ Async Processing                   │
          │ Redis + BullMQ Worker              │
          │ import / OCR / AI / report / email │
          └────────────────────────────────────┘

          ┌────────────────────────────────────┐
          │ S3 Object Storage                  │
          │ invoice / nota / bank / attachment │
          └────────────────────────────────────┘
```

---

# 8. Struktur Repository

```text
/
├── apps/
│   ├── web/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   └── public/
│   │
│   └── worker/
│       ├── jobs/
│       ├── processors/
│       └── index.ts
│
├── packages/
│   ├── database/
│   │   ├── schema/
│   │   ├── migrations/
│   │   ├── repositories/
│   │   └── seeds/
│   │
│   ├── accounting/
│   │   ├── ledger/
│   │   ├── journal/
│   │   ├── reporting/
│   │   ├── reconciliation/
│   │   └── scenarios/
│   │
│   ├── ai/
│   │   ├── providers/
│   │   ├── prompts/
│   │   ├── schemas/
│   │   ├── classifiers/
│   │   └── evaluators/
│   │
│   ├── imports/
│   │   ├── csv/
│   │   ├── excel/
│   │   ├── bank/
│   │   └── documents/
│   │
│   ├── auth/
│   ├── storage/
│   ├── notifications/
│   ├── audit/
│   ├── shared/
│   └── ui/
│
├── tests/
├── docker/
├── docs/
├── scripts/
├── .github/workflows/
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

---

# 9. Domain Utama

Aplikasi dibagi secara domain, bukan berdasarkan halaman.

```text
Identity
Organization
Company
Accounting
Transactions
Documents
Banking
Vendors
Customers
Projects
Budgeting
Assets
Payroll
AI
Scenario
Reporting
Audit
Notification
Integration
```

---

# 10. Core Database Design

Gunakan UUID/UUIDv7 untuk public-safe identifiers.

Untuk nilai uang:

```sql
numeric(24,4)
```

JANGAN gunakan:

```text
float
double
```

untuk nilai akuntansi.

Semua timestamp simpan UTC.

Timezone company disimpan terpisah.

---

# 11. Core Tables

## 11.1 Identity

```text
users
sessions
accounts
verification_tokens

tenants
tenant_members

companies
company_members
company_settings

roles
permissions
role_permissions
member_roles
```

---

## 11.2 Accounting Structure

```text
fiscal_years
accounting_periods

chart_of_accounts
account_groups
account_mappings

currencies
exchange_rates

dimensions
dimension_values

projects
cost_centers
departments
branches
```

### chart_of_accounts

Minimal:

```text
id
company_id
code
name
account_type
normal_balance
parent_id
is_postable
is_active
cash_flow_category
tax_mapping
created_at
updated_at
```

`account_type`:

```text
ASSET
LIABILITY
EQUITY
REVENUE
EXPENSE
OTHER_INCOME
OTHER_EXPENSE
```

---

# 12. Raw Financial Data Model

## source_transactions

Mewakili fakta transaksi mentah.

```text
id
tenant_id
company_id

source_type
source_id
external_reference

transaction_date
posted_date

description_raw
description_normalized

counterparty_raw
counterparty_id

currency
amount_original
exchange_rate
amount_base

direction
debit_credit_hint

bank_account_id
source_file_id

dedupe_hash

processing_status
classification_status
reconciliation_status

created_by
created_at
updated_at
```

### source_type

```text
BANK_STATEMENT
CASH
INVOICE
BILL
PAYROLL
ASSET
BUDGET
MANUAL
API
EMAIL
POS
OTHER
```

---

# 13. Document Model

```text
documents
document_files
document_pages
document_extractions
document_fields
document_links
```

## documents

```text
id
company_id
document_type
document_number
document_date
due_date

vendor_id
customer_id

currency
subtotal
tax
total

source
status

created_at
```

## document_files

```text
id
document_id
storage_key
original_name
mime_type
size
sha256
page_count
uploaded_by
created_at
```

Gunakan SHA-256 untuk:

- duplicate file detection,
- integrity check.

---

# 14. Vendor dan Customer

```text
parties
party_bank_accounts
party_contacts
party_aliases
```

Lebih efisien menggunakan satu `parties` table daripada memisahkan vendor/customer secara rigid.

party type dapat:

```text
CUSTOMER
VENDOR
EMPLOYEE
BANK
GOVERNMENT
OTHER
```

Satu pihak dapat memiliki beberapa role.

---

# 15. Bank & Cash

```text
bank_accounts
bank_statements
bank_statement_lines
cash_accounts
bank_reconciliations
bank_reconciliation_items
```

Bank import wajib menyimpan:

```text
original row
normalized row
import batch
row number
checksum
```

agar source lineage tidak hilang.

---

# 16. Journal Architecture

## journal_entries

```text
id
company_id

journal_number
journal_date

journal_type
source_type
source_id

description

status
scenario_id nullable

posted_at
posted_by

reversal_of_id nullable
reversed_by_id nullable

created_by
created_at
updated_at
```

## journal_lines

```text
id
journal_entry_id

account_id

debit
credit

currency
exchange_rate
base_debit
base_credit

party_id
project_id
cost_center_id
department_id
branch_id

source_transaction_id
document_id

description
```

---

# 17. Journal Status

```text
DRAFT
AI_SUGGESTED
REVIEW_REQUIRED
APPROVED
POSTED
REVERSED
REJECTED
```

Transition:

```text
DRAFT
  ↓
AI_SUGGESTED
  ↓
REVIEW_REQUIRED
  ↓
APPROVED
  ↓
POSTED
```

`POSTED` tidak kembali ke draft.

Jika salah:

```text
POSTED
 ↓
REVERSAL JOURNAL
 ↓
NEW CORRECT JOURNAL
```

---

# 18. Candidate Journal

AI tidak membuat posted journal secara langsung.

Gunakan:

```text
journal_candidates
journal_candidate_lines
```

Candidate menyimpan:

```text
suggested_account
suggested_dimensions
suggested_treatment
confidence
reason
ai_run_id
rule_id
```

Reviewer dapat:

```text
Approve
Edit
Split
Merge
Reject
Re-run AI
Create Rule From Decision
```

---

# 19. Split Transaction

Satu source transaction dapat memiliki banyak accounting allocation.

Contoh:

```text
Rp100.000.000 keluar

Gaji                  Rp40.000.000
Marketing             Rp15.000.000
Software              Rp10.000.000
Travel                 Rp5.000.000
Uang Muka             Rp20.000.000
Equipment             Rp10.000.000
```

UI harus memastikan:

```text
Allocated Amount = Source Amount
```

Sebelum approved.

---

# 20. Accounting Treatment Engine

Model:

```text
accounting_treatments
treatment_allocations
```

Treatment types:

```text
EXPENSE
ASSET
PREPAID
RECEIVABLE
PAYABLE
ADVANCE
REVENUE
DEFERRED_REVENUE
ACCRUAL
EQUITY
TRANSFER
TAX
OTHER
```

Setiap treatment wajib memiliki:

```text
source_transaction_id
treatment_type
account_id
amount
percentage
reason
policy_reference
confidence
decided_by
decision_source
```

decision_source:

```text
RULE
AI
USER
IMPORT
SYSTEM
```

---

# 21. Scenario Reporting — Core Killer Feature

Scenario tidak boleh menggandakan official journal.

Tables:

```text
scenarios
scenario_adjustments
scenario_journal_entries
scenario_journal_lines
scenario_notes
scenario_snapshots
```

## scenarios

```text
id
company_id
name
description

baseline_type
baseline_date

parent_scenario_id nullable

status
created_by
created_at
```

Status:

```text
DRAFT
FROZEN
APPROVED
ARCHIVED
```

Contoh:

```text
Scenario A — Standard
Scenario B — Management
Scenario C — Tax
Scenario D — Auditor Adjustment
Scenario E — Conservative
```

---

# 22. Scenario Calculation Concept

Official Book:

```text
Official Ledger
```

Scenario:

```text
Scenario Ledger =
Official Ledger
+ Scenario Adjustments
```

Bukan:

```text
COPY ALL JOURNALS INTO NEW DATABASE
```

Laporan harus bisa menghitung:

```text
Official
Scenario A
Scenario B
Scenario C
Variance A vs Official
Variance B vs A
```

---

# 23. Scenario Example

Raw fact:

```text
Bank keluar: Rp120.000.000
Pengembangan Sistem
```

Official:

```text
Dr Development Expense 120 jt
Cr Bank                120 jt
```

Scenario B:

```text
Reverse Development Expense 90 jt
Capitalize Intangible Asset  90 jt
```

Result:

```text
Official Expense : 120 jt
Scenario Expense : 30 jt
Scenario Asset   : 90 jt
```

Source transaction tetap sama.

---

# 24. Budgeting

Tables:

```text
budgets
budget_versions
budget_lines
budget_dimensions
budget_adjustments
budget_approvals
```

Budget dapat berdasarkan:

```text
Account
Project
Cost Center
Department
Branch
Month
Quarter
Year
```

Version:

```text
Original Budget
Revision 1
Revision 2
Forecast
Latest Estimate
```

---

# 25. Budget vs Actual

Pisahkan tiga konsep:

```text
Budget
Actual Cash Movement
Accounting Recognition
```

Contoh dashboard:

```text
Budget Marketing       Rp300 jt
Cash Out               Rp180 jt
Recognized Expense     Rp130 jt
Prepaid                Rp50 jt
Available Budget       Rp120 jt
```

---

# 26. Asset Management

Tables:

```text
asset_categories
assets
asset_acquisitions
asset_depreciation_schedules
asset_depreciation_entries
asset_movements
asset_disposals
```

Asset minimal memiliki:

```text
asset_code
name
category
acquisition_date
acquisition_cost
salvage_value
useful_life
depreciation_method
location
custodian
project
status
```

Methods:

```text
STRAIGHT_LINE
DECLINING_BALANCE
MANUAL
```

MVP fokus straight line.

---

# 27. Payroll Integration

Jangan membangun full HRIS pada MVP.

Gunakan payroll import.

Tables:

```text
payroll_batches
payroll_lines
payroll_mappings
```

Data dapat diimport dari Excel:

```text
employee
gross salary
allowance
deduction
tax
net pay
department
project
```

Kemudian menghasilkan candidate journal.

---

# 28. Expense / Cost Recognition

Sistem harus mendukung:

```text
direct expense
prepaid expense
accrued expense
capital expenditure
project cost
cost allocation
amortization
depreciation
```

Pengguna dapat memilih treatment dan melihat dampaknya sebelum posting.

---

# 29. Import Center

Halaman khusus:

```text
Data Import Center
```

Source:

```text
Bank statement
Excel
CSV
PDF
Image
Invoice
Receipt
Payroll
Asset list
Opening balance
Budget
Manual upload
API
Email forwarding
```

Flow:

```text
Upload
 ↓
Detect Type
 ↓
Parse
 ↓
Preview
 ↓
Column Mapping
 ↓
Validation
 ↓
Duplicate Check
 ↓
Import
 ↓
Async Processing
```

---

# 30. Flexible Excel/CSV Mapping

Jangan mengharuskan semua client memakai format sama.

User dapat memetakan:

```text
Tanggal       → transaction_date
Keterangan    → description
Debit         → debit
Kredit        → credit
Nominal       → amount
No Referensi  → external_reference
```

Mapping dapat disimpan sebagai template:

```text
BCA Statement
Mandiri Statement
Client A Expense
Client B Payroll
```

---

# 31. Duplicate Detection

Gunakan kombinasi:

```text
file SHA256
external_reference
transaction date
amount
description normalization
bank account
fuzzy similarity
```

Status:

```text
UNIQUE
POSSIBLE_DUPLICATE
DUPLICATE
MANUALLY_CONFIRMED
```

Jangan auto-delete duplicate.

---

# 32. AI Pipeline

```text
Raw Data
  ↓
Normalization
  ↓
Deterministic Rules
  ↓
Party Matching
  ↓
Document Matching
  ↓
AI Classification
  ↓
Accounting Treatment Suggestion
  ↓
Journal Candidate
  ↓
Review
```

Rule engine dijalankan sebelum LLM untuk menghemat biaya.

---

# 33. AI Provider Architecture

Jangan hardcode provider ke business logic.

Interface:

```ts
interface AIProvider {
  extractDocument(...)
  classifyTransaction(...)
  recommendTreatment(...)
  explainDecision(...)
  answerFinancialQuestion(...)
}
```

Provider awal:

```text
OpenAIProvider
```

Masa depan:

```text
AlternativeProvider
LocalModelProvider
```

---

# 34. OpenAI Integration

Gunakan:

```text
OpenAI Responses API
Structured Outputs
JSON Schema
Tool / Function Calling
```

Jangan meminta AI menghasilkan free-form JSON lalu parse manual jika schema dapat dipaksakan.

Gunakan Zod sebagai schema sumber di TypeScript.

Contoh output classification:

```json
{
  "transactionType": "EXPENSE",
  "suggestedAccountCode": "6101",
  "partyName": "PT ABC",
  "project": "Project X",
  "confidence": 0.91,
  "reason": "Deskripsi dan histori vendor menunjukkan biaya operasional.",
  "requiresReview": false
}
```

---

# 35. AI Model Routing

Environment:

```text
OPENAI_MODEL_FAST=
OPENAI_MODEL_REASONING=
OPENAI_MODEL_VISION=
```

Jangan menaruh nama model di source code.

Routing:

```text
Simple classification
→ FAST

Invoice / image parsing
→ VISION

Complex accounting treatment
→ REASONING
```

---

# 36. AI Cost Optimization

Urutan:

```text
1. Exact rule
2. Saved vendor mapping
3. Historical decision
4. Regex / keyword
5. Similar transaction
6. AI
```

AI hanya digunakan jika deterministic method belum cukup.

Cache berdasarkan:

```text
normalized description
vendor
amount pattern
company
prompt version
model
```

---

# 37. AI Confidence Policy

Contoh threshold awal:

```text
>= 0.95
High confidence

0.80 - 0.949
Medium confidence

< 0.80
Low confidence
```

MVP:

```text
AI NEVER AUTO-POSTS.
```

Phase lanjutan:

Auto-approval hanya diperbolehkan untuk:

```text
known vendor
stable rule
known account
known pattern
small risk
confidence high
no anomaly
```

Tetap buat audit log.

---

# 38. AI Decision Logging

Tables:

```text
ai_runs
ai_predictions
ai_feedback
prompt_versions
```

Simpan:

```text
provider
model
prompt_version
input_reference
output
structured_output
confidence
latency
token_usage
estimated_cost
status
error
created_at
```

Jangan menyimpan hidden model reasoning.

Simpan hanya:

```text
concise explanation
classification factors
structured result
```

---

# 39. AI Feedback Loop

Ketika reviewer mengubah rekomendasi:

```text
AI suggested:
Office Supplies

User changed:
Computer Equipment
```

Simpan feedback.

Rule suggestion:

```text
"Vendor XYZ 14 kali dikategorikan Computer Equipment.
Buat rule otomatis?"
```

Button:

```text
Create Rule
Ignore
Review History
```

---

# 40. Rule Engine

Tables:

```text
rules
rule_conditions
rule_actions
rule_executions
```

Condition examples:

```text
description contains
description regex
vendor equals
amount > / <
bank account equals
document type
project
date range
source
```

Actions:

```text
set account
set treatment
set vendor
set project
set cost center
split allocation
require approval
skip AI
```

---

# 41. Rule Priority

```text
1. Mandatory system rules
2. Company accounting rules
3. User-defined rules
4. Learned mappings
5. AI recommendation
```

Conflict harus ditampilkan, bukan diam-diam dipilih.

---

# 42. Transaction Matching

Matching engine harus mampu:

```text
Bank ↔ Invoice
Bank ↔ Bill
Bank ↔ Payroll
Bank ↔ Expense
Bank ↔ Asset Purchase
Bank ↔ Inter-bank Transfer
Payment ↔ Multiple Invoice
Multiple Payment ↔ Single Invoice
```

Matching score menggunakan:

```text
amount
date proximity
reference number
party
invoice number
description
bank account
historical pattern
```

---

# 43. Reconciliation

## Bank Reconciliation

Status:

```text
UNMATCHED
PARTIAL
MATCHED
RECONCILED
EXCLUDED
```

Halaman menampilkan dua sisi:

```text
BANK                        BOOK
------------------------------------------------
Rp10.000.000                Rp10.000.000
Transfer ABC                Invoice ABC
12 Aug                      12 Aug
```

User dapat:

```text
Match
Unmatch
Create Journal
Mark Transfer
Mark Bank Fee
Ignore With Reason
```

---

# 44. Period Closing

Accounting period status:

```text
OPEN
SOFT_LOCKED
CLOSED
```

OPEN:
normal.

SOFT_LOCKED:
perubahan butuh permission khusus.

CLOSED:
tidak dapat posting transaksi ke periode tersebut kecuali reopen oleh authorized role.

---

# 45. Opening Balance

Wizard:

```text
Select Fiscal Start
 ↓
Upload Trial Balance
 ↓
Map Accounts
 ↓
Validate Debit/Credit
 ↓
Preview
 ↓
Create Opening Journal
 ↓
Approve
 ↓
Post
```

---

# 46. Financial Reports

Minimal MVP:

```text
Trial Balance
General Ledger
Balance Sheet / Neraca
Profit & Loss / Laba Rugi
Cash Flow
Account Transactions
Journal Report
Budget vs Actual
AR Aging
AP Aging
Asset Register
Depreciation Report
Scenario Comparison
```

---

# 47. Report Drilldown

Contoh:

```text
Laba Rugi
↓ click Beban Operasional
Account Summary
↓
General Ledger
↓
Journal
↓
Source Transaction
↓
Invoice / Bank Statement
```

Tidak boleh membuat laporan yang hanya menampilkan angka mati.

---

# 48. Cash Flow

MVP:

```text
Indirect method
```

Mapping account ke:

```text
Operating
Investing
Financing
```

Admin accountant dapat mengubah mapping.

---

# 49. AR / AP

Minimal:

```text
invoices
bills
payments
allocations
```

Status invoice:

```text
DRAFT
ISSUED
PARTIALLY_PAID
PAID
OVERDUE
VOID
```

Bill serupa.

---

# 50. AI Accounting Copilot

Copilot bukan chatbot umum.

Copilot harus memiliki tools khusus.

Tools contoh:

```text
get_profit_loss
get_balance_sheet
get_cash_flow
get_account_balance
get_transactions
get_journal
get_budget_variance
get_scenario_comparison
find_unclassified_transactions
find_missing_documents
find_unreconciled_transactions
find_anomalies
```

AI tidak diberikan raw unrestricted SQL access.

Gunakan controlled query tools.

---

# 51. Contoh Pertanyaan Copilot

```text
Kenapa laba turun bulan ini?

Cari biaya yang naik lebih dari 20%.

Berapa cash runway kita?

Transaksi apa yang belum punya dokumen?

Cari pengeluaran yang kemungkinan aset.

Bandingkan Scenario Standard dengan Management.

Apa penyebab selisih budget marketing?

Vendor mana yang paling besar pengeluarannya?

Cari transaksi bank yang belum masuk jurnal.
```

Jawaban harus menyertakan:

```text
angka
periode
sumber
link drilldown
assumption
```

---

# 52. AI Anomaly Detection

Tidak harus menggunakan machine learning khusus pada MVP.

Mulai dari deterministic + statistical detection:

```text
unusual amount
duplicate transaction
new vendor
large transaction
weekend transaction
round-number anomaly
sudden category increase
unexpected account
budget overrun
missing document
late invoice
unreconciled bank item
```

AI digunakan untuk menjelaskan anomaly.

---

# 53. Dashboard UX

Desktop dashboard mengikuti gaya:

```text
elegant
clean
premium
financial
minimal
high information density
```

Layout:

```text
┌─────────────────────────────────────────────────────────┐
│ Header + Global Search + AI Command                    │
├───────────────┬─────────────────────────────────────────┤
│ Sidebar       │ KPI Cards                               │
│               ├───────────────────────┬─────────────────┤
│ Dashboard     │ Transaction Inbox     │ AI Suggestions  │
│ Inbox         ├───────────────────────┴─────────────────┤
│ AI Review     │ Scenario | Budget | Asset | Audit       │
│ Journal       │                                         │
│ Scenario      │                                         │
│ Reports       │                                         │
└───────────────┴─────────────────────────────────────────┘
```

---

# 54. Design System

## Colors

Primary:

```text
Navy 950
#071C42
```

Primary action:

```text
Blue 600
#2563EB
```

Success:

```text
Emerald 600
#059669
```

Warning:

```text
Amber 500
#F59E0B
```

Danger:

```text
Red 600
#DC2626
```

Neutral:

```text
Slate scale
```

Background:

```text
#F7F9FC
```

Card:

```text
#FFFFFF
```

Jangan terlalu banyak gradient di dalam aplikasi.

Gradient hanya untuk:

- login,
- marketing page,
- selected premium highlight.

---

# 55. Typography

Gunakan:

```text
Inter
```

atau system sans fallback.

Hierarchy:

```text
Page title       28–32 px
Section title    18–20 px
Card title       14–16 px
Body             14 px
Table             13–14 px
Caption           12 px
```

Angka finansial gunakan `font-variant-numeric: tabular-nums`.

---

# 56. UI Component Rules

Standard:

```text
radius: 10–14px
border: subtle
shadow: very subtle
spacing: 4/8/12/16/24/32
```

Hindari:

```text
giant cards
over-rounded interface
too many colors
large empty hero areas inside dashboard
```

Accounting UI harus mengutamakan keterbacaan.

---

# 57. Sidebar Desktop

Menu:

```text
Dashboard

Transactions
- Transaction Inbox
- Imports
- Bank Reconciliation

Accounting
- AI Classification
- Journal Review
- General Ledger
- Chart of Accounts

Planning
- Budget vs Realisasi
- Scenario Reporting

Assets
- Asset Register
- Depreciation

Reports
- Financial Statements
- Custom Reports

Control
- Audit Trail
- Rules Engine

Settings
```

Sidebar collapsible.

---

# 58. Header

Header desktop:

```text
Company Switcher
Period Selector
Global Search / AI
Notification
Quick Create
Profile
```

Global shortcut:

```text
Cmd/Ctrl + K
```

Command menu:

```text
Upload Statement
Create Journal
Ask AI
Open Report
Search Transaction
Switch Company
```

---

# 59. Mobile Navigation

Pada mobile JANGAN memaksakan sidebar desktop.

Gunakan bottom navigation:

```text
Dashboard
Inbox
Review
Reports
More
```

AI assistant menggunakan floating button atau bottom sheet.

---

# 60. Mobile Dashboard

Mobile:

```text
Company / Period
KPI horizontal scroll
Urgent Review
Cash Position
Recent Transactions
AI Insight
Budget Alert
```

Prioritas mobile adalah:

```text
quick review
quick approval
quick upload
quick insight
```

Bukan seluruh kompleksitas desktop.

---

# 61. Responsive Breakpoints

Prinsip:

```text
< 640      mobile
640–1023   tablet
>= 1024    desktop
>= 1440    wide desktop
```

Tailwind responsive utilities.

---

# 62. Responsive Tables

Jangan membuat tabel 10 kolom menyempit di mobile.

Desktop:

```text
table
```

Mobile:

```text
transaction cards
```

Contoh:

```text
24 Aug 2026
PT ABC

Rp12.500.000

Perlu Review

Bank BCA
→ Suggested: Peralatan Kantor
```

Swipe/action:

```text
Review
Approve
Open
```

---

# 63. Mobile Document Capture

Mobile harus bisa:

```text
Take Photo
Upload Gallery
Upload PDF
```

Setelah upload:

```text
Uploading
→ Processing
→ AI Extracted
→ Review
```

Foto diproses async.

---

# 64. Transaction Inbox Page

Desktop columns:

```text
Select
Date
Source
Party
Description
Amount
Suggested Account
Confidence
Document
Status
Actions
```

Filters:

```text
date
source
bank
status
account
vendor
project
confidence
document availability
amount range
```

Bulk actions:

```text
Run AI
Assign Account
Assign Project
Approve
Export
Create Rule
```

---

# 65. Transaction Detail Drawer

Klik row membuka right drawer.

Sections:

```text
Source
AI Suggestion
Matching Documents
Accounting Treatment
Journal Preview
History
```

Tidak perlu pindah halaman untuk review sederhana.

---

# 66. AI Classification Review

Layout desktop:

```text
LEFT
Source Transaction

CENTER
AI Recommendation
- account
- treatment
- dimensions
- confidence
- explanation

RIGHT
Journal Preview
```

Actions:

```text
Approve
Edit
Split
Reject
Create Rule
```

Keyboard:

```text
A = approve
E = edit
S = split
R = reject
```

---

# 67. Journal Review

Header:

```text
Journal Number
Date
Source
Status
Created By
```

Lines:

```text
Account
Description
Debit
Credit
Project
Cost Center
Party
```

Footer:

```text
Total Debit
Total Credit
Difference
```

Posting button disabled jika difference != 0.

---

# 68. Scenario Reporting UI

Desktop:

```text
Official
Scenario A
Scenario B
Scenario C
```

Comparison cards:

```text
Revenue
Expense
EBIT
Profit
Asset
Liability
Tax Estimate
Cash Impact
```

Table:

```text
Account
Official
Scenario A
Variance
Scenario B
Variance
```

Click variance membuka list adjustment penyebab.

---

# 69. Scenario Builder

Flow:

```text
Create Scenario
 ↓
Choose Baseline
 ↓
Add Adjustment
 ↓
Select Transaction / Account
 ↓
Choose Treatment
 ↓
Preview Journal
 ↓
Calculate Impact
 ↓
Save
```

Live impact panel:

```text
Profit + Rp90 jt
Asset + Rp90 jt
Expense - Rp90 jt
Estimated Tax ± ...
```

Tax effect hanya jika tax module/config sudah valid.

---

# 70. Budget Page

Layout:

```text
Budget Summary
Monthly Trend
Top Over Budget
Department Breakdown
Project Breakdown
Budget Table
```

Color:

```text
green = healthy
amber = warning
red = over budget
```

Jangan menggunakan warna hijau untuk nilai negatif hanya karena angka naik.

---

# 71. Audit Trail Page

Event examples:

```text
USER_LOGIN
FILE_UPLOADED
TRANSACTION_IMPORTED
AI_CLASSIFIED
ACCOUNT_CHANGED
JOURNAL_CREATED
JOURNAL_APPROVED
JOURNAL_POSTED
JOURNAL_REVERSED
SCENARIO_CREATED
SCENARIO_ADJUSTED
PERIOD_CLOSED
RULE_CREATED
```

Detail:

```text
who
when
company
IP / device if appropriate
before
after
reason
source
```

---

# 72. Search

Global search:

```text
transaction
journal number
invoice
vendor
customer
amount
document number
project
account
```

PostgreSQL full-text / trigram untuk MVP.

Elasticsearch/OpenSearch belum diperlukan.

---

# 73. Notification Center

Notifications:

```text
transactions require review
bank import completed
AI processing failed
journal waiting approval
budget exceeded
period closing reminder
document missing
reconciliation mismatch
```

Channels:

```text
in-app
email
optional WhatsApp
```

---

# 74. Approval Workflow

Configurable per company.

Contoh:

```text
< Rp5 jt
Finance Staff → Accountant

Rp5–50 jt
Accountant → Finance Manager

> Rp50 jt
Accountant → Finance Manager → Director
```

Approval rule dapat berdasarkan:

```text
amount
account
project
transaction type
journal type
```

---

# 75. Security

Minimum:

```text
HTTPS
secure cookies
CSRF protection
rate limiting
RBAC
RLS
MFA optional/required for privileged roles
password policy
session expiry
audit logging
file validation
malware scan
secret management
```

---

# 76. Row Level Security

RLS harus melindungi tenant/company boundaries.

Contoh logical policy:

```text
user may SELECT journal
IF user is member of journal.company_id
AND role has JOURNAL_VIEW
```

Tetap lakukan authorization di application layer.

RLS adalah defense-in-depth.

---

# 77. Sensitive Data

Jangan log:

```text
bank credentials
full auth tokens
password
API secrets
raw private document contents
```

Redact sensitive field dari:

```text
application logs
Sentry
AI logs
analytics
```

---

# 78. Document Security

Upload rules:

```text
allowed mime types
max size
virus scan
content sniffing
random storage key
private bucket
signed URL
expiration
```

Jangan membuat bucket financial documents public.

---

# 79. Object Storage

Dev:

```text
MinIO
```

Production:

```text
S3-compatible private bucket
```

Feature:

```text
versioning
encryption
lifecycle policy
backup
```

Folder logic:

```text
tenant/{tenantId}/company/{companyId}/year/{year}/...
```

Jangan mengandalkan folder untuk authorization.

Authorization tetap database driven.

---

# 80. Async Worker

Jobs:

```text
document.extract
document.thumbnail
import.parse
import.validate
import.commit
transaction.normalize
transaction.dedupe
transaction.match
transaction.classify
transaction.create_candidate
report.generate
scenario.recalculate
asset.depreciate
notification.send
email.send
audit.archive
```

---

# 81. Queue Design

Queues:

```text
critical
imports
documents
ai
reports
notifications
maintenance
```

Job wajib:

```text
idempotent
retryable
observable
```

Gunakan:

```text
attempts
exponential backoff
dead-letter handling
job timeout
```

---

# 82. Idempotency

Sangat penting untuk financial system.

Contoh:

```text
POST /imports/commit
```

harus menerima:

```text
Idempotency-Key
```

Posting jurnal juga menggunakan idempotency key.

Tujuan:

Double click / retry network tidak menghasilkan dua jurnal.

---

# 83. API Design

Gunakan:

```text
Next.js Route Handlers
Server Actions untuk UI internal yang sesuai
```

Business logic tidak ditaruh langsung di route.

Pattern:

```text
Route
→ Validator
→ Authorization
→ Domain Service
→ Repository
→ Audit
→ Response
```

---

# 84. Example API

```text
POST   /api/imports
GET    /api/imports/:id

GET    /api/transactions
GET    /api/transactions/:id
POST   /api/transactions/:id/classify
POST   /api/transactions/:id/approve
POST   /api/transactions/:id/split

GET    /api/journals
POST   /api/journals
POST   /api/journals/:id/approve
POST   /api/journals/:id/post
POST   /api/journals/:id/reverse

GET    /api/reports/profit-loss
GET    /api/reports/balance-sheet

GET    /api/scenarios
POST   /api/scenarios
POST   /api/scenarios/:id/adjustments

POST   /api/ai/ask
```

---

# 85. Error Standard

```json
{
  "error": {
    "code": "JOURNAL_NOT_BALANCED",
    "message": "Total debit dan credit harus sama.",
    "details": {},
    "requestId": "..."
  }
}
```

---

# 86. Database Transaction

Gunakan DB transaction untuk operasi kritikal:

```text
post journal
reverse journal
close period
commit import
reconcile
approve scenario
```

---

# 87. Event / Audit Pattern

Domain action menghasilkan event.

Contoh:

```text
JournalPosted
TransactionClassified
ScenarioCreated
PeriodClosed
```

Event dapat digunakan untuk:

```text
audit
notification
analytics
async follow-up
```

Tidak perlu Kafka pada MVP.

---

# 88. Report Performance

Awal:

```text
PostgreSQL queries + indexes
```

Kemudian:

```text
materialized views
summary tables
precalculation
```

untuk dashboard besar.

Jangan menambahkan ClickHouse sebelum diperlukan.

---

# 89. Recommended Indexes

Minimal:

```text
company_id + transaction_date
company_id + status
company_id + account_id + journal_date
company_id + party_id
company_id + external_reference
company_id + dedupe_hash
journal_entry_id
source_transaction_id
document_id
scenario_id
```

Gunakan EXPLAIN ANALYZE saat optimasi.

---

# 90. Partitioning

Jangan partition semua table dari hari pertama.

Pertimbangkan partition ketika:

```text
journal_lines
source_transactions
audit_logs
ai_runs
```

sudah sangat besar.

Partition candidate:

```text
range by year/month
```

Tetap uji workload nyata.

---

# 91. Reporting Query Layer

Buat domain service:

```text
ReportQueryService
```

Input:

```text
company
period
scenario
dimensions
currency
comparison period
```

Output selalu typed.

Jangan membuat logic laporan tersebar di React components.

---

# 92. PWA

Aplikasi dapat dibuat installable PWA.

Use case:

```text
quick dashboard
capture receipt
approve transaction
notification
```

MVP tidak perlu offline accounting penuh.

Offline hanya dapat dipertimbangkan untuk:

```text
draft receipt capture
```

---

# 93. Accessibility

Target minimal:

```text
WCAG AA patterns
keyboard navigation
focus visible
semantic HTML
aria label
contrast
screen-reader friendly forms
```

Color tidak boleh menjadi satu-satunya indikator status.

---

# 94. Performance Target

Target awal:

```text
Dashboard first useful content < 2.5 s
Common interaction < 300 ms perceived
Transaction search < 1 s
Simple report < 2 s
Large report async if necessary
Upload gives immediate progress
```

AI task tidak memblok UI.

---

# 95. Loading UX

Gunakan status:

```text
Queued
Processing
Analyzing
Review Ready
Failed
```

Jangan spinner tanpa konteks selama proses panjang.

---

# 96. Observability

Gunakan:

```text
structured JSON logs
request ID
job ID
tenant/company ID
Sentry
OpenTelemetry
health checks
queue metrics
database metrics
AI usage metrics
```

Dashboard ops:

```text
error rate
queue depth
AI latency
AI failure
import failure
DB connections
storage
```

---

# 97. Health Endpoints

```text
/api/health
/api/health/db
/api/health/redis
/api/health/storage
```

AI provider health tidak harus dipanggil setiap health request.

---

# 98. Backup

Minimum production:

```text
daily DB backup
PITR jika managed PostgreSQL tersedia
object storage versioning
offsite copy
restore testing
```

Backup tanpa restore test belum dianggap backup yang tervalidasi.

---

# 99. Deployment — Recommended Initial Production

```text
Internet
 ↓
Cloudflare optional
 ↓
Nginx / Caddy
 ↓
Docker
 ├── web
 ├── worker
 └── redis
 ↓
PostgreSQL
 ↓
Private Object Storage
```

Rekomendasi:

```text
web + worker dapat satu VM awal
database lebih baik managed / VM terpisah
object storage terpisah
```

---

# 100. Environments

```text
local
development
staging
production
```

Jangan test migration pertama kali di production.

---

# 101. Docker Services Development

```yaml
services:
  postgres:
  redis:
  minio:
  web:
  worker:
```

Optional:

```text
mailpit
```

untuk email dev.

---

# 102. CI/CD

GitHub Actions:

```text
install
lint
typecheck
unit test
integration test
build
migration check
security scan
deploy staging
smoke test
deploy production
```

Production deploy dapat manual approval.

---

# 103. Database Migration Rules

Migration:

```text
append-only
reviewable
backward compatible where possible
```

Dilarang:

```text
drop critical column langsung
rename column tanpa transition
long blocking migration tanpa assessment
```

---

# 104. Testing Strategy

## Unit Test

```text
accounting rules
journal balancing
scenario calculation
depreciation
budget variance
currency calculations
```

## Integration Test

```text
database
posting
reversal
imports
queue jobs
AI schema validation
```

## E2E

```text
login
upload statement
AI classification
review
post journal
view report
create scenario
compare report
```

---

# 105. Accounting Invariant Tests

Wajib:

```text
Posted journal debit = credit

Scenario adjustment debit = credit

Closed period rejects posting

Reversal exactly offsets source journal

User cannot access another company

Source amount allocations match original transaction

Posted journal cannot be mutated

Report drilldown totals equal summary
```

---

# 106. AI Evaluation

Buat fixture dataset anonim:

```text
100 bank transactions
50 invoices
30 receipts
20 payroll lines
20 asset purchases
```

Measure:

```text
account classification accuracy
party matching accuracy
document extraction accuracy
false duplicate rate
journal recommendation acceptance
human correction rate
```

Jangan menilai AI hanya dari demo visual.

---

# 107. Seed Data

Sediakan demo company:

```text
PT Solusi Digital Indonesia
```

Accounts contoh:

```text
1001 Kas
1002 Bank BCA
1003 Bank Mandiri

1101 Piutang Usaha
1201 Biaya Dibayar Dimuka
1301 Peralatan Kantor
1401 Aset Takberwujud

2001 Hutang Usaha

3001 Modal

4001 Pendapatan Jasa

5001 HPP

6101 Gaji
6102 Sewa
6103 Listrik
6104 Internet
6105 Marketing
6106 Transportasi
6107 Perjalanan Dinas
6108 Software
6109 Jasa Profesional
6110 Perlengkapan Kantor
```

---

# 108. Sample Transactions

```text
2026-08-01
BANK_BCA
Pembayaran PT ABC
Rp12.500.000
Suggested: Peralatan Kantor

2026-08-02
BANK_BCA
PLN BULAN JULI
Rp3.250.000
Suggested: Beban Listrik

2026-08-03
BANK_MANDIRI
PAYROLL AUG
Rp48.000.000
Suggested: Payroll

2026-08-04
BANK_BCA
META ADS
Rp7.500.000
Suggested: Marketing

2026-08-05
BANK_BCA
PENGEMBANGAN SOFTWARE
Rp120.000.000
Requires treatment review
```

---

# 109. Roles and Permissions

Permission examples:

```text
DASHBOARD_VIEW

TRANSACTION_VIEW
TRANSACTION_IMPORT
TRANSACTION_EDIT
TRANSACTION_CLASSIFY
TRANSACTION_APPROVE

JOURNAL_VIEW
JOURNAL_CREATE
JOURNAL_APPROVE
JOURNAL_POST
JOURNAL_REVERSE

REPORT_VIEW
REPORT_EXPORT

SCENARIO_VIEW
SCENARIO_CREATE
SCENARIO_APPROVE

BUDGET_VIEW
BUDGET_EDIT
BUDGET_APPROVE

ASSET_VIEW
ASSET_EDIT

AUDIT_VIEW

COMPANY_MANAGE
USER_MANAGE
RULE_MANAGE
```

---

# 110. Default Roles

```text
OWNER
FINANCE_MANAGER
ACCOUNTANT
FINANCE_STAFF
REVIEWER
AUDITOR
VIEWER
```

---

# 111. Audit Reason Requirement

Perubahan sensitif wajib meminta alasan:

```text
change posted-related treatment
reopen period
reverse journal
override AI
ignore duplicate
mark bank item excluded
scenario approval
change budget
```

---

# 112. File Formats

Supported MVP:

```text
PDF
JPG
JPEG
PNG
CSV
XLSX
```

Later:

```text
OFX
MT940
CAMT
bank APIs
```

---

# 113. OCR / Document Extraction Strategy

Tahap awal:

```text
1. Native text extraction jika PDF memiliki text layer
2. Vision/document AI jika scan/image
3. Structured extraction using AI schema
4. Human review jika confidence rendah
```

Jangan OCR semua PDF tanpa mengecek text layer.

---

# 114. Document Extraction Schema

Invoice:

```text
document_type
invoice_number
invoice_date
due_date

seller
buyer

line_items[]
subtotal
discount
tax
total

currency
bank_account
payment_reference
```

Receipt:

```text
merchant
date
items
subtotal
tax
total
payment_method
```

---

# 115. Data Lineage

Semua derived data menyimpan referensi origin.

Contoh:

```text
journal_line
→ accounting_treatment
→ source_transaction
→ bank_statement_line
→ import_batch
→ source_file
```

Ini wajib.

---

# 116. Import Batch Audit

```text
import_batches
import_rows
```

Metrics:

```text
total rows
valid
invalid
duplicates
imported
failed
```

User harus dapat download error rows.

---

# 117. Data Correction Philosophy

Raw source:

```text
immutable
```

Normalization:

```text
derived
```

User correction:

```text
override layer
```

Jangan mengganti `description_raw`.

Gunakan:

```text
description_raw
description_normalized
description_override
```

---

# 118. Soft Delete

Master data dapat soft-delete:

```text
deleted_at
```

Journal posted tidak menggunakan delete.

---

# 119. Currency

MVP dapat default:

```text
IDR
```

Tetapi schema sejak awal multi-currency.

Simpan:

```text
original amount
original currency
exchange rate
base currency amount
```

---

# 120. Localization

Default:

```text
Bahasa Indonesia
IDR
DD/MM/YYYY
Asia/Jakarta configurable
```

Arsitektur i18n disiapkan untuk:

```text
English
```

Jangan hardcode label langsung di domain.

---

# 121. Number Formatting

Gunakan:

```text
Rp 1.250.000
```

bukan:

```text
Rp1,250,000
```

untuk locale Indonesia.

Nilai negatif konsisten:

```text
(Rp 1.250.000)
```

atau:

```text
-Rp 1.250.000
```

pilih via company report setting.

---

# 122. Export

Reports:

```text
PDF
XLSX
CSV
```

Journal / transaction:

```text
XLSX
CSV
```

PDF harus menyertakan:

```text
company
report name
period
scenario
generated time
generated by
```

---

# 123. Print Layout

Report official menggunakan layout formal terpisah dari dashboard.

Jangan screenshot dashboard untuk laporan.

---

# 124. Home / Login

Login clean.

Tidak banyak marketing content di aplikasi internal.

Jika SaaS public, marketing website terpisah:

```text
/
features
pricing
security
login
register
```

App:

```text
/app
```

atau subdomain:

```text
app.domain.com
```

---

# 125. Onboarding Company

Wizard:

```text
1. Create Company
2. Basic Information
3. Fiscal Year
4. Base Currency
5. Chart of Accounts
6. Opening Balance
7. Bank Accounts
8. Import Initial Data
9. Invite Team
10. Ready
```

---

# 126. COA Templates

Provide:

```text
General Services
Trading
Project-Based
Professional Services
```

Tetapi accountant dapat custom.

---

# 127. Accounting Policy Configuration

Company settings:

```text
capitalization threshold
default useful life
fiscal year
report basis
approval thresholds
account mappings
default tax mappings
cash flow mappings
AI confidence thresholds
period lock policy
```

---

# 128. Tax

Jangan membuat tax engine penuh di MVP kecuali requirement sudah jelas.

Siapkan:

```text
tax_codes
tax_rates
tax_mappings
tax_journal_config
```

Scenario dapat memiliki:

```text
Tax Adjustment
```

Tetapi seluruh perhitungan pajak harus configurable dan diverifikasi sesuai aturan yang berlaku saat implementasi.

---

# 129. Internal Controls

System control:

```text
segregation of duties
maker-checker
approval
period lock
audit trail
reversal
role limitation
large transaction alert
duplicate alert
document requirement
```

Contoh:

User yang membuat journal dapat dikonfigurasi tidak dapat approve journal yang sama.

---

# 130. Fraud / Risk Signals

Optional:

```text
same bank account used by multiple vendors
new vendor + large payment
payment split near approval limit
duplicate invoice number
after-hours manual journal
backdated journal
frequent reversal
missing source document
unusual account usage
```

Jangan menyebutnya otomatis fraud.

Label:

```text
Risk Signal
```

---

# 131. AI Chat Layout

Desktop:

```text
right side panel
```

Mobile:

```text
full-screen bottom sheet
```

AI answer cards dapat berisi:

```text
metric
chart
transaction links
recommended actions
```

---

# 132. AI Action Safety

AI Copilot tidak boleh langsung:

```text
post journal
delete
reopen period
approve payment
change account policy
```

tanpa explicit user action dan permission.

AI dapat menyiapkan draft.

---

# 133. Prompt Management

Prompt tidak tersebar di source files.

Struktur:

```text
packages/ai/prompts/
  classify-transaction.ts
  extract-invoice.ts
  recommend-treatment.ts
  explain-variance.ts
```

Setiap prompt:

```text
name
version
schema
system instructions
examples
```

---

# 134. AI Schema Validation

Pipeline:

```text
AI response
 ↓
Zod parse
 ↓
business validation
 ↓
confidence check
 ↓
persist
```

Jika schema invalid:

```text
retry controlled
```

Jika tetap gagal:

```text
needs_manual_review
```

---

# 135. Background AI Batch

Saat import 10.000 transaksi:

Jangan request AI 10.000 kali sekaligus.

Pipeline:

```text
normalize
rule match
historical map
group similar
AI only unresolved
rate limit
batch worker
```

---

# 136. Similar Transaction Learning

Fingerprint:

```text
company
normalized vendor
normalized description tokens
direction
amount range
```

Jika pola historis stabil:

```text
suggest previous account
```

Tetap simpan confidence.

---

# 137. User Activity Dashboard

Admin dapat melihat:

```text
pending review
approval backlog
unreconciled
AI correction rate
period close readiness
missing documents
```

---

# 138. Month-End Closing Center

Checklist:

```text
Bank reconciliation complete
Unclassified transactions = 0
Draft journals reviewed
AR reviewed
AP reviewed
Prepaid reviewed
Accrual reviewed
Assets depreciated
Budget variance reviewed
Period close approval
```

Status progress.

---

# 139. Close Readiness Score

Contoh:

```text
87% Ready to Close
```

Breakdown:

```text
Bank 100%
Journals 95%
Documents 81%
AR/AP 90%
Assets 100%
```

Bukan accounting result, hanya workflow readiness.

---

# 140. Reports Home

Cards:

```text
Financial
Operational
Budget
Asset
Receivable
Payable
Scenario
Audit
```

Favorite reports.

Recent reports.

---

# 141. Dashboard KPI

Default:

```text
Revenue
Expense
Net Profit
Cash
AR
AP
Budget Utilization
Pending Review
```

KPI configurable.

---

# 142. Date / Period Selector

Global selector:

```text
This Month
Last Month
Quarter
Year
Custom
```

Company fiscal year aware.

---

# 143. Comparison

Reports support:

```text
previous month
previous year
budget
scenario
```

---

# 144. Charts

Charts hanya jika membantu keputusan.

Gunakan:

```text
line → trends
bar → comparison
stacked bar → composition
waterfall → profit/variance explanation
donut → limited composition
```

Hindari pie chart dengan banyak kategori.

---

# 145. Empty States

Contoh:

```text
Belum ada transaksi.

Upload rekening koran atau import data untuk memulai.
[Upload Data]
```

Jangan tampilkan tabel kosong tanpa guidance.

---

# 146. Error Recovery

Import failure:

```text
show exact row
show reason
allow fix mapping
retry only failed rows
```

AI failure:

```text
transaction remains safe
status AI_FAILED
manual classification available
retry available
```

---

# 147. Feature Flags

Gunakan simple DB/config feature flags untuk:

```text
ai_auto_classification
scenario_reporting
tax
whatsapp
advanced_risk
pwa
```

Tidak harus memakai SaaS feature flag provider awal.

---

# 148. Analytics

Product analytics boleh dipakai untuk UI usage.

Jangan kirim nilai transaksi sensitif ke product analytics.

Event contoh:

```text
page_view
import_started
import_completed
review_completed
report_opened
```

---

# 149. Privacy

AI request harus dikirim seminimal mungkin.

Jika hanya perlu:

```text
description
amount
vendor
```

jangan kirim seluruh ledger perusahaan.

PII minimization.

---

# 150. Retention Policy

Company dapat menentukan retention:

```text
documents
AI logs
audit logs
exports
```

Audit/journal retention mengikuti policy/regulatory requirement yang diputuskan implementer/client.

---

# 151. Development Conventions

TypeScript:

```text
strict: true
no implicit any
no unchecked indexed access where practical
```

Naming:

```text
camelCase TypeScript
snake_case database
PascalCase components
```

---

# 152. Domain Service Example

```text
postJournal()
reverseJournal()
classifyTransaction()
createScenarioAdjustment()
calculateProfitLoss()
reconcileBankItem()
```

Jangan menulis accounting logic di React component.

---

# 153. Repository Pattern

Repository cukup tipis.

Jangan membuat abstraction berlebihan.

Contoh:

```text
JournalRepository
TransactionRepository
ReportRepository
```

Domain rules berada di domain service.

---

# 154. Validation Layers

```text
UI validation
API schema validation
domain validation
database constraints
```

Contoh balance journal harus diverifikasi di domain, bukan UI saja.

---

# 155. Database Constraints

Gunakan:

```text
foreign keys
unique
check
not null
```

Contoh:

```text
debit >= 0
credit >= 0
```

Journal balance divalidasi transactionally oleh domain service.

---

# 156. Search / Filter URL State

Filter laporan/transaksi disimpan di URL:

```text
?period=2026-08
&status=review
&source=bank
```

Sehingga shareable dan browser back bekerja.

---

# 157. Command Palette

`Cmd/Ctrl + K`

Commands:

```text
Ask AI
Upload File
Create Journal
Search Transaction
Open Dashboard
Open P&L
Open Scenario
Switch Company
```

---

# 158. Keyboard Productivity

Desktop accounting users perlu cepat.

```text
j/k move rows
enter open
a approve
e edit
s split
esc close
```

Shortcut tidak aktif saat sedang mengetik di input.

---

# 159. Bulk Review

Untuk transaksi berulang:

```text
Select 50
AI suggests same category
Preview
Apply
Approve
```

Tampilkan summary sebelum apply.

---

# 160. Reason Codes

Standard reason codes:

```text
ACCOUNT_RECLASSIFICATION
CAPITALIZATION
PREPAID_RECOGNITION
ACCRUAL
PROJECT_REALLOCATION
CORRECTION
AUDIT_ADJUSTMENT
TAX_ADJUSTMENT
OTHER
```

Other wajib mengisi text.

---

# 161. Scenario Variance Explanation

AI dapat menjelaskan dari structured data.

Example:

```text
Laba Scenario B lebih tinggi Rp90 juta karena:
- Rp90 juta biaya pengembangan dikapitalisasi.
- Tidak ada perubahan kas.
- Aset meningkat Rp90 juta.
```

AI tidak menghitung angka sendiri jika angka tersedia dari engine.

Engine menghitung → AI menjelaskan.

---

# 162. Accounting Calculation Policy

Semua angka:

```text
calculated by deterministic code / SQL
```

AI hanya:

```text
classification
recommendation
narration
analysis
```

---

# 163. MVP Scope

## MVP 1 — Foundation

Wajib:

```text
Auth
Multi-company
RBAC
Company settings
Chart of Accounts
Fiscal period
Audit framework
```

## MVP 2 — Raw Data

```text
File upload
Excel/CSV import
Bank statement import
Transaction Inbox
Duplicate detection
```

## MVP 3 — AI

```text
Document extraction
Transaction classification
Confidence
AI review
Rule engine
Feedback
```

## MVP 4 — Accounting

```text
Candidate Journal
Journal Review
Approval
Posting
Reversal
General Ledger
Trial Balance
P&L
Balance Sheet
```

## MVP 5 — Intelligence

```text
Budget
Scenario Reporting
AI Copilot
Variance Analysis
```

## MVP 6 — Advanced

```text
Assets
Depreciation
Bank Reconciliation
AR/AP
Closing Center
```

---

# 164. Recommended Build Order

```text
01 Project skeleton
02 Auth
03 Tenant/company
04 RBAC/RLS
05 COA
06 Periods
07 Source transaction schema
08 Import framework
09 Transaction inbox
10 Document storage
11 AI adapter
12 AI classification
13 Rule engine
14 Candidate journal
15 Journal review
16 Posting engine
17 General ledger
18 Financial reports
19 Bank reconciliation
20 Budget
21 Scenario overlay
22 AI copilot
23 Asset module
24 Closing center
25 Mobile optimization
26 PWA
27 hardening
```

---

# 165. Phase 0 — Repository Bootstrap

Tasks:

```text
[ ] Initialize pnpm workspace
[ ] Configure Next.js
[ ] Configure TypeScript strict
[ ] Configure Tailwind
[ ] Configure shadcn/ui
[ ] Configure ESLint
[ ] Configure Prettier
[ ] Configure environment validation
[ ] Configure Docker Compose
[ ] PostgreSQL
[ ] Redis
[ ] MinIO
[ ] Worker
[ ] Health check
[ ] CI basic
```

---

# 166. Phase 1 — Identity & Company

```text
[ ] Better Auth
[ ] login
[ ] forgot password
[ ] email verification
[ ] organization
[ ] company
[ ] invite member
[ ] role
[ ] permission
[ ] RLS
[ ] company switcher
[ ] audit login
```

---

# 167. Phase 2 — Accounting Foundation

```text
[ ] fiscal year
[ ] accounting period
[ ] chart of accounts
[ ] account hierarchy
[ ] dimensions
[ ] projects
[ ] cost centers
[ ] currencies
[ ] opening balance
```

---

# 168. Phase 3 — Import Center

```text
[ ] file uploader
[ ] S3 adapter
[ ] import batch
[ ] CSV parser
[ ] XLSX parser
[ ] mapping UI
[ ] preview
[ ] validation
[ ] duplicate detection
[ ] worker import
[ ] error report
```

---

# 169. Phase 4 — Transaction Inbox

```text
[ ] list
[ ] filters
[ ] responsive mobile cards
[ ] detail drawer
[ ] bulk selection
[ ] party assignment
[ ] project assignment
[ ] source document
[ ] history
```

---

# 170. Phase 5 — AI Pipeline

```text
[ ] OpenAI adapter
[ ] structured schemas
[ ] prompt registry
[ ] AI worker queue
[ ] transaction classifier
[ ] document extraction
[ ] confidence
[ ] prediction persistence
[ ] retry
[ ] feedback
[ ] usage/cost metrics
```

---

# 171. Phase 6 — Rules

```text
[ ] rule schema
[ ] conditions
[ ] action
[ ] priority
[ ] simulation
[ ] execution log
[ ] create rule from corrected AI result
```

---

# 172. Phase 7 — Accounting Treatment

```text
[ ] treatment selector
[ ] account suggestion
[ ] split
[ ] allocation validation
[ ] dimensions
[ ] journal preview
```

---

# 173. Phase 8 — Journals

```text
[ ] candidate journal
[ ] journal editor
[ ] approval
[ ] posting
[ ] reversal
[ ] numbering
[ ] attachments
[ ] drilldown
[ ] period validation
[ ] audit
```

---

# 174. Phase 9 — Reports

```text
[ ] trial balance
[ ] general ledger
[ ] P&L
[ ] balance sheet
[ ] cash flow
[ ] drilldown
[ ] PDF
[ ] Excel
[ ] comparisons
```

---

# 175. Phase 10 — Scenario

```text
[ ] scenarios
[ ] baseline
[ ] scenario adjustments
[ ] scenario journal
[ ] side-by-side reports
[ ] variance
[ ] live impact
[ ] freeze
[ ] approval
[ ] scenario audit
```

---

# 176. Phase 11 — Budget

```text
[ ] budgets
[ ] budget version
[ ] monthly allocation
[ ] project/cost center dimensions
[ ] revisions
[ ] actual calculation
[ ] cash vs recognition
[ ] variance alert
```

---

# 177. Phase 12 — Assets

```text
[ ] asset register
[ ] category
[ ] acquisition
[ ] depreciation
[ ] monthly posting
[ ] disposal
[ ] report
```

---

# 178. Phase 13 — Copilot

```text
[ ] chat UI
[ ] controlled financial tools
[ ] streaming answer
[ ] source links
[ ] scenario query
[ ] variance query
[ ] anomaly explanation
[ ] permissions
[ ] audit
```

---

# 179. Phase 14 — Mobile / PWA

```text
[ ] mobile bottom navigation
[ ] transaction cards
[ ] touch-friendly review
[ ] camera capture
[ ] upload progress
[ ] AI bottom sheet
[ ] report mobile view
[ ] PWA manifest
[ ] installable
```

---

# 180. Phase 15 — Production Hardening

```text
[ ] rate limiting
[ ] MFA
[ ] file security
[ ] malware scanning
[ ] database backups
[ ] restore test
[ ] monitoring
[ ] alerting
[ ] load test
[ ] query review
[ ] penetration checklist
[ ] audit review
```

---

# 181. Environment Variables

Contoh:

```text
APP_URL=
NODE_ENV=

DATABASE_URL=
REDIS_URL=

AUTH_SECRET=

S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY=
S3_SECRET_KEY=

OPENAI_API_KEY=
OPENAI_MODEL_FAST=
OPENAI_MODEL_REASONING=
OPENAI_MODEL_VISION=

RESEND_API_KEY=
EMAIL_FROM=

SENTRY_DSN=

ENCRYPTION_KEY=
```

Gunakan env schema validation saat startup.

---

# 182. Secrets

Production secrets:

```text
secret manager / protected environment variables
```

Jangan commit `.env`.

Sediakan:

```text
.env.example
```

tanpa secret.

---

# 183. Recommended Libraries

Core:

```text
next
react
typescript
zod
drizzle-orm
postgres
better-auth
bullmq
ioredis
```

UI:

```text
tailwindcss
shadcn/ui
lucide-react
react-hook-form
@hookform/resolvers
@tanstack/react-table
recharts
```

Data:

```text
exceljs
papaparse
date-fns
decimal.js
```

Storage:

```text
@aws-sdk/client-s3
@aws-sdk/s3-request-presigner
```

AI:

```text
openai
zod
```

Testing:

```text
vitest
playwright
```

Monitoring:

```text
@sentry/nextjs
OpenTelemetry packages as required
```

Jangan memasang package sebelum dibutuhkan.

---

# 184. Decimal Rule

Walaupun PostgreSQL menggunakan `numeric`, di JavaScript jangan melakukan:

```ts
0.1 + 0.2
```

untuk accounting.

Gunakan:

```text
Decimal
```

atau string decimal hingga masuk ke DB/domain calculation.

---

# 185. Date Rule

Financial date berbeda dari timestamp.

Gunakan:

```text
transaction_date → DATE
journal_date → DATE
invoice_date → DATE
```

Untuk event:

```text
created_at → TIMESTAMPTZ
```

---

# 186. Audit Table

```text
audit_events
```

Fields:

```text
id
tenant_id
company_id
actor_user_id
action
entity_type
entity_id
before_json
after_json
reason
request_id
ip_hash
user_agent
created_at
```

Untuk data besar, archive policy dapat diterapkan.

---

# 187. Soft Approval Concurrency

Saat dua reviewer membuka transaksi yang sama:

Gunakan:

```text
version
updated_at
```

optimistic locking.

Jika version berubah:

```text
"Data telah diubah pengguna lain. Muat ulang sebelum menyimpan."
```

---

# 188. Concurrency Critical Posting

Journal posting harus:

```text
lock journal
check current status
validate period
validate lines
validate balance
assign sequence
insert ledger effect
mark posted
audit
commit
```

dalam DB transaction.

---

# 189. Journal Number

Format configurable:

```text
JV/2026/08/000123
```

Gunakan database-safe sequence.

Jangan generate nomor hanya di browser.

---

# 190. Financial Statement Configuration

P&L dan Balance Sheet sebaiknya berasal dari account grouping/mapping, bukan hardcoded account codes.

Company dapat mengatur presentation structure.

---

# 191. Report Formula Engine

Later support:

```text
Gross Profit
EBITDA
EBIT
Current Ratio
Working Capital
```

Formula memakai account groups, bukan AI.

---

# 192. Scenario Formula

Scenario adjustment tidak mengubah source cash unless explicitly a cash scenario.

Bedakan:

```text
Accounting Scenario
Cash Forecast Scenario
```

MVP fokus Accounting Scenario.

---

# 193. Forecast Future Module

Future:

```text
cash forecast
AI forecast
sales forecast
expense forecast
```

Jangan campur dengan accounting scenario MVP.

---

# 194. Bank API Future

Adapter:

```text
BankConnector
```

Functions:

```text
syncAccounts()
syncTransactions()
```

Import file tetap tersedia sebagai fallback.

---

# 195. Accounting Integration Future

Adapters:

```text
Xero
QuickBooks
Accurate
Jurnal
ERP
POS
Payroll
```

Gunakan integration layer.

---

# 196. Email Invoice Ingestion Future

Dedicated address:

```text
invoice+companycode@domain.com
```

Inbound email:

```text
receive
extract attachments
create document
run AI
match transaction
```

---

# 197. WhatsApp Future

WhatsApp hanya sebagai channel:

```text
notification
receipt submission
approval link
```

Jangan mengirim full confidential financial report melalui WA secara default.

---

# 198. Security Tests

```text
cross-tenant access
IDOR
role escalation
signed URL expiry
file type spoofing
SQL injection
XSS
CSRF
rate limit
session fixation
approval bypass
closed period bypass
journal mutation
```

---

# 199. Definition of Done — Feature

Feature selesai jika:

```text
[ ] functional
[ ] authorization
[ ] validation
[ ] audit event
[ ] loading state
[ ] empty state
[ ] error state
[ ] mobile responsive
[ ] unit/integration test
[ ] documentation
[ ] no TypeScript error
[ ] no critical lint error
```

---

# 200. Definition of Done — MVP

MVP dianggap usable ketika flow berikut end-to-end berjalan:

```text
1. User login
2. Create/select company
3. Configure COA
4. Import bank Excel/CSV
5. Transactions masuk Inbox
6. Duplicate checked
7. Rules applied
8. AI classifies unresolved transactions
9. Reviewer approves/edits/splits
10. Candidate journals generated
11. Journal approved
12. Journal posted
13. General ledger updated
14. P&L and Balance Sheet generated
15. Drilldown to source works
16. Scenario created
17. Adjustment entered
18. Scenario report compared against official
19. Audit trail records all steps
20. Mobile can review critical transactions
```

---

# 201. Acceptance Scenario A — Bank Import

Given:

```text
User uploads BCA statement.xlsx
```

Expected:

```text
File stored privately
Batch created
Rows parsed
Duplicates checked
Transactions created
Rules executed
AI queued for unresolved
Progress displayed
Errors downloadable
Audit event generated
```

---

# 202. Acceptance Scenario B — AI Review

Given:

```text
Payment PT ABC Rp12.500.000
```

AI:

```text
Account: Peralatan Kantor
Confidence: 91%
```

Reviewer changes to:

```text
Aset Komputer
```

Expected:

```text
new treatment stored
AI feedback stored
audit stores before/after
candidate journal updated
source transaction unchanged
```

---

# 203. Acceptance Scenario C — Posted Journal Correction

Given:

```text
Journal already posted
```

Expected:

```text
Edit disabled
Delete disabled
Reverse available with permission
Reversal journal created
New correction journal may be created
Audit links all journals
```

---

# 204. Acceptance Scenario D — Scenario

Official:

```text
Expense Rp120 jt
```

Scenario:

```text
Expense Rp30 jt
Asset Rp90 jt
```

Expected:

```text
Official journal unchanged
Scenario adjustment balanced
Scenario P&L changes
Scenario Balance Sheet changes
Cash unchanged
Variance drilldown shows Rp90 jt adjustment
```

---

# 205. Acceptance Scenario E — Cross Tenant Security

User Company A requests Company B journal ID.

Expected:

```text
404/403
no data leak
audit security event if appropriate
```

---

# 206. AI Coding Agent Instructions

Agent wajib:

1. Membaca PLAN.md sebelum coding.
2. Mengimplementasikan berdasarkan phase.
3. Tidak membuat fitur di luar phase aktif tanpa kebutuhan dependency.
4. Tidak mengubah accounting invariants.
5. Menulis migration untuk setiap perubahan database.
6. Menulis test untuk accounting engine.
7. Menjaga tenant/company isolation.
8. Menggunakan decimal-safe arithmetic.
9. Tidak mengedit posted journal.
10. Tidak membuat AI auto-post pada MVP.
11. Tidak menaruh business rules di UI.
12. Menjaga raw source immutable.
13. Menambahkan audit pada sensitive action.
14. Membuat layout responsive.
15. Menjalankan lint, typecheck, test, dan build sebelum menyatakan phase selesai.

---

# 207. Initial Agent Prompt

Gunakan prompt berikut di coding agent:

```text
Build the application strictly following PLAN.md.

Start from Phase 0 only.

Architecture rules:
- TypeScript end-to-end
- Next.js App Router
- PostgreSQL + Drizzle
- Redis + BullMQ
- modular monolith
- domain logic separated from UI
- immutable raw financial source
- immutable posted journals
- double-entry validation
- tenant/company isolation
- audit trail for financial actions
- responsive desktop/mobile UI
- AI may suggest but may not auto-post in MVP

Do not skip migrations or tests.

At the end of each phase:
1. run lint
2. run typecheck
3. run unit tests
4. run integration tests relevant to the phase
5. run build
6. update implementation checklist
7. document assumptions
```

---

# 208. Prioritas Teknis

Urutan prioritas:

```text
1. Accounting correctness
2. Data integrity
3. Security
4. Auditability
5. User productivity
6. AI usefulness
7. Performance
8. Visual polish
```

AI dan tampilan tidak boleh mengalahkan integritas ledger.

---

# 209. MVP yang Disarankan untuk Demo Pertama

Agar cepat terlihat powerful:

```text
Dashboard
Transaction Inbox
Excel/Bank Import
AI Classification
Transaction Detail Drawer
Split Transaction
Candidate Journal
Journal Review
P&L
Balance Sheet
Scenario A/B/C
AI Explanation
Audit Trail
```

Dengan ini konsep utama produk sudah terlihat tanpa harus membangun semua modul ERP.

---

# 210. Recommended Demo Story

Demo:

```text
1. Upload rekening koran.
2. 100 transaksi masuk.
3. 73 dikenali rule/history.
4. 27 dianalisis AI.
5. 7 butuh review.
6. User membuka satu transaksi Rp120 jt.
7. AI menyarankan beberapa treatment.
8. User memilih treatment resmi.
9. Journal candidate terbentuk.
10. User approve dan post.
11. Laporan official berubah.
12. Buat Scenario Management.
13. Rp90 jt direklasifikasi menjadi aset.
14. Bandingkan laba dan neraca.
15. Ask AI: "Kenapa laba Scenario B lebih tinggi?"
16. AI menjelaskan menggunakan angka dari accounting engine.
17. Klik penjelasan → drilldown sampai transaksi dan dokumen.
```

Ini adalah cerita produk yang paling jelas menunjukkan nilai aplikasi.

---

# 211. Hal yang Jangan Dibangun Terlebih Dahulu

Tunda:

```text
microservices
Kafka
Kubernetes
data warehouse
machine learning custom model
full HRIS
full tax engine
full procurement
full CRM
offline-first ledger
blockchain
custom OCR engine
native iOS/Android
```

Sampai ada kebutuhan nyata.

---

# 212. Scale-Up Path

Jika usage meningkat:

Stage 1:

```text
1 app
1 worker
1 Postgres
1 Redis
```

Stage 2:

```text
multiple web replicas
multiple workers
managed Postgres
managed Redis
CDN/object storage
```

Stage 3:

Pisahkan hanya bottleneck:

```text
AI/document processing service
report worker
integration worker
```

Ledger tetap transactional di PostgreSQL.

---

# 213. Final Architecture Decision

Rekomendasi final:

```text
Frontend + Backend
Next.js 16.3+ / TypeScript

Runtime
Node.js 24 LTS

Database
PostgreSQL 18

ORM
Drizzle

Queue
Redis + BullMQ

UI
Tailwind CSS 4 + shadcn/ui/Base UI

Authentication
Better Auth

Authorization
RBAC + PostgreSQL RLS

AI
OpenAI Responses API + Structured Outputs

Storage
Private S3-compatible object storage

Testing
Vitest + Playwright

Monitoring
Sentry + OpenTelemetry

Deployment
Docker + Nginx/Caddy + CI/CD
```

Ini memberi kombinasi terbaik antara:

```text
kecepatan development
kemudahan maintenance
security
auditability
AI integration
financial correctness
mobile responsiveness
future scalability
```

tanpa membuat arsitektur terlalu kompleks pada fase awal.

---

# 214. North Star

Setiap fitur harus mendukung prinsip:

> **Raw financial data masuk satu kali, dipahami secara otomatis, diverifikasi manusia ketika diperlukan, dicatat secara benar, dapat ditelusuri kembali ke sumber, dan dapat dianalisis dalam berbagai skenario tanpa merusak buku resmi.**

