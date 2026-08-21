import { eq } from "drizzle-orm";
import { ROLE_PERMISSIONS, type Permission, type RoleName } from "@neraca/shared";
import { fingerprint, moneyString, normalizeDescription } from "@neraca/shared";
import { createDb } from "../client";
import { hashPassword, newId } from "../crypto";
import { IDS } from "../ids";
import * as s from "../schema/index";

const tenantId = IDS.tenant;
const companyId = IDS.company;
const userId = IDS.user;

const COA: Array<{
  code: string;
  name: string;
  accountType: string;
  normalBalance: string;
  cashFlowCategory?: string;
  reportGroup: string;
}> = [
  { code: "1001", name: "Kas", accountType: "ASSET", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "ASET_LANCAR" },
  { code: "1002", name: "Bank BCA", accountType: "ASSET", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "ASET_LANCAR" },
  { code: "1003", name: "Bank Mandiri", accountType: "ASSET", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "ASET_LANCAR" },
  { code: "1101", name: "Piutang Usaha", accountType: "ASSET", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "ASET_LANCAR" },
  { code: "1201", name: "Biaya Dibayar Dimuka", accountType: "ASSET", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "ASET_LANCAR" },
  { code: "1301", name: "Peralatan Kantor", accountType: "ASSET", normalBalance: "DEBIT", cashFlowCategory: "INVESTING", reportGroup: "ASET_TETAP" },
  { code: "1302", name: "Akumulasi Penyusutan Peralatan", accountType: "ASSET", normalBalance: "CREDIT", cashFlowCategory: "INVESTING", reportGroup: "ASET_TETAP" },
  { code: "1401", name: "Aset Takberwujud", accountType: "ASSET", normalBalance: "DEBIT", cashFlowCategory: "INVESTING", reportGroup: "ASET_TETAP" },
  { code: "2001", name: "Hutang Usaha", accountType: "LIABILITY", normalBalance: "CREDIT", cashFlowCategory: "OPERATING", reportGroup: "LIABILITAS" },
  { code: "2101", name: "Hutang Gaji", accountType: "LIABILITY", normalBalance: "CREDIT", cashFlowCategory: "OPERATING", reportGroup: "LIABILITAS" },
  { code: "3001", name: "Modal", accountType: "EQUITY", normalBalance: "CREDIT", reportGroup: "EKUITAS" },
  { code: "3101", name: "Laba Ditahan", accountType: "EQUITY", normalBalance: "CREDIT", reportGroup: "EKUITAS" },
  { code: "4001", name: "Pendapatan Jasa", accountType: "REVENUE", normalBalance: "CREDIT", cashFlowCategory: "OPERATING", reportGroup: "PENDAPATAN" },
  { code: "5001", name: "HPP", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "HPP" },
  { code: "6101", name: "Beban Gaji", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6102", name: "Beban Sewa", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6103", name: "Beban Listrik", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6104", name: "Beban Internet", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6105", name: "Beban Marketing", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6106", name: "Beban Transportasi", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6107", name: "Beban Perjalanan Dinas", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6108", name: "Beban Software", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6109", name: "Beban Jasa Profesional", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6110", name: "Beban Perlengkapan Kantor", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6111", name: "Beban Penyusutan", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
  { code: "6901", name: "Beban Pengembangan Sistem", accountType: "EXPENSE", normalBalance: "DEBIT", cashFlowCategory: "OPERATING", reportGroup: "BEBAN_OPERASIONAL" },
];

type TxSeed = {
  id?: string;
  date: string;
  bank: "bca" | "mandiri" | "kas";
  description: string;
  party?: string;
  amount: string;
  direction: "IN" | "OUT";
  account?: string;
  treatment?: string;
  confidence?: string;
  status: "POSTED" | "NEEDS_REVIEW" | "UNCLASSIFIED" | "AI_SUGGESTED";
  reason?: string;
};

const SAMPLE_TX: TxSeed[] = [
  { date: "2026-08-01", bank: "bca", description: "Pembayaran PT ABC", party: "PT ABC", amount: "12500000", direction: "OUT", account: "1301", treatment: "ASSET", confidence: "0.9100", status: "POSTED", reason: "Pembelian peralatan kantor dari vendor tetap." },
  { date: "2026-08-02", bank: "bca", description: "PLN BULAN JULI", party: "PLN", amount: "3250000", direction: "OUT", account: "6103", treatment: "EXPENSE", confidence: "0.9900", status: "POSTED", reason: "Rule: deskripsi mengandung PLN." },
  { date: "2026-08-03", bank: "mandiri", description: "PAYROLL AUG", party: "Payroll", amount: "48000000", direction: "OUT", account: "6101", treatment: "EXPENSE", confidence: "0.9800", status: "POSTED", reason: "Rule: payroll." },
  { date: "2026-08-04", bank: "bca", description: "META ADS", party: "Meta", amount: "7500000", direction: "OUT", account: "6105", treatment: "EXPENSE", confidence: "0.9600", status: "POSTED", reason: "Rule: iklan Meta." },
  { id: IDS.txDev, date: "2026-08-05", bank: "bca", description: "PENGEMBANGAN SOFTWARE PT ABC", party: "PT ABC", amount: "120000000", direction: "OUT", account: "6901", treatment: "EXPENSE", confidence: "0.6200", status: "POSTED", reason: "Pembayaran pengembangan sistem. Perlu keputusan kapitalisasi vs biaya." },
  { date: "2026-08-06", bank: "bca", description: "SEWA KANTOR AGUSTUS", party: "PT Sewa Gedung", amount: "15000000", direction: "OUT", account: "6102", treatment: "EXPENSE", confidence: "0.9700", status: "POSTED" },
  { date: "2026-08-07", bank: "bca", description: "BIZNET INTERNET", party: "Biznet", amount: "1850000", direction: "OUT", account: "6104", treatment: "EXPENSE", confidence: "0.9800", status: "POSTED" },
  { date: "2026-08-10", bank: "bca", description: "TRF DARI PT SINAR JAYA INVOICE 2408", party: "PT Sinar Jaya", amount: "85000000", direction: "IN", account: "4001", treatment: "REVENUE", confidence: "0.9400", status: "POSTED" },
  { date: "2026-08-12", bank: "mandiri", description: "TRF CV MAJU TERMIN 2", party: "CV Maju", amount: "42000000", direction: "IN", account: "4001", treatment: "REVENUE", confidence: "0.9000", status: "POSTED" },
  { date: "2026-08-14", bank: "bca", description: "GRAB TRANSPORT", party: "Grab", amount: "780000", direction: "OUT", account: "6106", treatment: "EXPENSE", confidence: "0.8800", status: "AI_SUGGESTED" },
  { date: "2026-08-15", bank: "bca", description: "NOTA ATK GRAMEDIA", party: "Gramedia", amount: "1250000", direction: "OUT", account: "6110", treatment: "EXPENSE", confidence: "0.8400", status: "AI_SUGGESTED" },
  { date: "2026-08-16", bank: "bca", description: "TIKET CGK DPS PERJALANAN PROYEK X", party: "Garuda", amount: "4200000", direction: "OUT", account: "6107", treatment: "EXPENSE", confidence: "0.7700", status: "NEEDS_REVIEW" },
  { date: "2026-08-18", bank: "bca", description: "PEMBAYARAN SERVER DIGITALOCEAN", party: "DigitalOcean", amount: "2100000", direction: "OUT", account: "6108", treatment: "EXPENSE", confidence: "0.8600", status: "AI_SUGGESTED" },
  { date: "2026-08-19", bank: "bca", description: "TRANSFER KE REKENING BARU UNKNOWN", party: "Unknown Vendor", amount: "27500000", direction: "OUT", status: "UNCLASSIFIED" },
  { date: "2026-08-20", bank: "kas", description: "Bensin operasional", party: "SPBU", amount: "450000", direction: "OUT", account: "6106", treatment: "EXPENSE", confidence: "0.8000", status: "NEEDS_REVIEW" },
];

export async function seedDemo(dbInstance?: Awaited<ReturnType<typeof createDb>>) {
  const db = dbInstance ?? (await createDb());
  const existing = await db.select().from(s.companies).where(eq(s.companies.id, companyId)).limit(1);
  if (existing[0]) {
    console.log("Seed demo sudah ada, dilewati.");
    return;
  }

  const passwordHash = hashPassword("Demo1234!");
  await db.insert(s.users).values({
    id: userId,
    email: "owner@solusi.digital",
    name: "Robbie Shugara",
    passwordHash,
    emailVerifiedAt: new Date(),
  });
  await db.insert(s.tenants).values({ id: tenantId, name: "Solusi Digital", slug: "solusi-digital" });
  await db.insert(s.tenantMembers).values({ id: newId(), tenantId, userId });
  await db.insert(s.companies).values({
    id: companyId,
    tenantId,
    name: "PT Solusi Digital Indonesia",
    legalName: "PT Solusi Digital Indonesia",
    npwp: "10.0.1.3-901.000",
    timezone: "Asia/Jakarta",
  });
  await db.insert(s.companySettings).values({ id: IDS.settings, tenantId, companyId });
  await db.insert(s.companyMembers).values({ id: newId(), tenantId, companyId, userId, role: "OWNER" });

  for (const role of Object.keys(ROLE_PERMISSIONS) as RoleName[]) {
    await db.insert(s.roles).values({ id: newId(), name: role, description: role });
  }
  for (const code of Object.keys(
    Object.fromEntries((Object.values(ROLE_PERMISSIONS).flat() as Permission[]).map((p) => [p, true])),
  ) as Permission[]) {
    await db.insert(s.permissions).values({ id: newId(), code, description: code });
  }

  await db.insert(s.currencies).values({ id: newId(), code: "IDR", name: "Rupiah", symbol: "Rp", precision: "0" });
  await db.insert(s.fiscalYears).values({
    id: IDS.fiscalYear,
    tenantId,
    companyId,
    name: "FY 2026",
    startDate: "2026-01-01",
    endDate: "2026-12-31",
  });
  for (let month = 1; month <= 12; month++) {
    const mm = String(month).padStart(2, "0");
    const last = new Date(Date.UTC(2026, month, 0)).getUTCDate();
    await db.insert(s.accountingPeriods).values({
      id: newId(),
      tenantId,
      companyId,
      fiscalYearId: IDS.fiscalYear,
      name: `2026-${mm}`,
      startDate: `2026-${mm}-01`,
      endDate: `2026-${mm}-${String(last).padStart(2, "0")}`,
      status: "OPEN",
    });
  }

  const accountByCode = new Map<string, string>();
  for (const account of COA) {
    const id = newId();
    accountByCode.set(account.code, id);
    await db.insert(s.chartOfAccounts).values({
      id,
      tenantId,
      companyId,
      ...account,
      isPostable: true,
      isActive: true,
    });
  }

  await db.insert(s.bankAccounts).values([
    { id: IDS.bankBca, tenantId, companyId, name: "BCA Operasional", bankName: "BCA", accountNumber: "1234567890", glAccountId: accountByCode.get("1002")! },
    { id: IDS.bankMandiri, tenantId, companyId, name: "Mandiri Payroll", bankName: "Mandiri", accountNumber: "9876543210", glAccountId: accountByCode.get("1003")! },
  ]);
  await db.insert(s.projects).values({ id: IDS.projectX, tenantId, companyId, code: "PRJ-X", name: "Project X" });
  await db.insert(s.departments).values({ id: IDS.deptOps, tenantId, companyId, code: "OPS", name: "Operasional" });
  await db.insert(s.costCenters).values({ id: IDS.costCenter, tenantId, companyId, code: "CC-01", name: "Head Office" });
  await db.insert(s.parties).values([
    { id: IDS.partyAbc, tenantId, companyId, name: "PT ABC", partyType: "VENDOR" },
    { id: IDS.partyPln, tenantId, companyId, name: "PLN", partyType: "GOVERNMENT" },
    { id: IDS.partyMeta, tenantId, companyId, name: "Meta Platforms", partyType: "VENDOR" },
    { id: newId(), tenantId, companyId, name: "PT Sinar Jaya", partyType: "CUSTOMER" },
    { id: newId(), tenantId, companyId, name: "CV Maju", partyType: "CUSTOMER" },
  ]);

  async function addRule(name: string, contains: string, accountCode: string, treatment: string, priority: number) {
    const ruleId = newId();
    await db.insert(s.rules).values({ id: ruleId, tenantId, companyId, name, priority, isActive: true, skipAi: true });
    await db.insert(s.ruleConditions).values({ id: newId(), ruleId, field: "description", operator: "contains", value: contains });
    await db.insert(s.ruleActions).values([
      { id: newId(), ruleId, action: "set_account", value: accountCode },
      { id: newId(), ruleId, action: "set_treatment", value: treatment },
    ]);
  }
  await addRule("PLN ke Beban Listrik", "PLN", "6103", "EXPENSE", 10);
  await addRule("Payroll", "PAYROLL", "6101", "EXPENSE", 10);
  await addRule("Meta Ads", "META ADS", "6105", "EXPENSE", 10);
  await addRule("Internet", "INTERNET", "6104", "EXPENSE", 20);
  await addRule("Sewa", "SEWA", "6102", "EXPENSE", 20);

  const openingId = newId();
  await db.insert(s.journalEntries).values({
    id: openingId,
    tenantId,
    companyId,
    journalNumber: "JV/2026/01/000001",
    journalDate: "2026-01-01",
    journalType: "OPENING",
    description: "Saldo awal",
    status: "POSTED",
    postedAt: new Date("2026-01-01T00:00:00Z"),
    postedBy: userId,
    createdBy: userId,
  });
  const openingLines: Array<[string, string, string]> = [
    ["1001", "50000000", "0"],
    ["1002", "200000000", "0"],
    ["1003", "150000000", "0"],
    ["1101", "80000000", "0"],
    ["1301", "20000000", "0"],
    ["3001", "0", "500000000"],
  ];
  let lineNo = 1;
  for (const [code, debit, credit] of openingLines) {
    await db.insert(s.journalLines).values({
      id: newId(),
      tenantId,
      companyId,
      journalEntryId: openingId,
      lineNo: lineNo++,
      accountId: accountByCode.get(code)!,
      debit: moneyString(debit),
      credit: moneyString(credit),
      baseDebit: moneyString(debit),
      baseCredit: moneyString(credit),
      description: "Saldo awal",
    });
  }

  const bankMap = { bca: IDS.bankBca, mandiri: IDS.bankMandiri, kas: null as string | null };
  let seq = 2;
  let postedDevJournalId = "";

  for (const tx of SAMPLE_TX) {
    const id = tx.id ?? newId();
    const bankId = bankMap[tx.bank];
    const counterparty = tx.party ?? "";
    const hash = fingerprint([companyId, tx.date, tx.amount, normalizeDescription(tx.description), tx.bank]);
    const suggestedAccountId = tx.account ? accountByCode.get(tx.account) : undefined;
    await db.insert(s.sourceTransactions).values({
      id,
      tenantId,
      companyId,
      sourceType: tx.bank === "kas" ? "CASH" : "BANK_STATEMENT",
      externalReference: `STMT-${tx.date}-${seq}`,
      transactionDate: tx.date,
      descriptionRaw: tx.description,
      descriptionNormalized: normalizeDescription(tx.description),
      counterpartyRaw: counterparty,
      currency: "IDR",
      amountOriginal: moneyString(tx.amount),
      amountBase: moneyString(tx.amount),
      direction: tx.direction,
      bankAccountId: bankId,
      dedupeHash: hash,
      processingStatus: "COMPLETED",
      classificationStatus:
        tx.status === "POSTED" ? "CLASSIFIED" : tx.status === "UNCLASSIFIED" ? "UNCLASSIFIED" : tx.status,
      reconciliationStatus: tx.status === "POSTED" ? "MATCHED" : "UNMATCHED",
      suggestedAccountId,
      suggestedTreatment: tx.treatment,
      confidence: tx.confidence,
      suggestionReason: tx.reason,
      requiresReview: tx.status !== "POSTED",
      createdBy: userId,
    });

    if (tx.account && tx.status !== "UNCLASSIFIED") {
      await db.insert(s.accountingTreatments).values({
        id: newId(),
        tenantId,
        companyId,
        sourceTransactionId: id,
        treatmentType: tx.treatment ?? "EXPENSE",
        accountId: suggestedAccountId!,
        amount: moneyString(tx.amount),
        percentage: moneyString("100"),
        reason: tx.reason,
        confidence: tx.confidence,
        decidedBy: userId,
        decisionSource: tx.status === "POSTED" ? "USER" : tx.confidence && Number(tx.confidence) >= 0.95 ? "RULE" : "AI",
        isOfficial: tx.status === "POSTED",
      });
    }

    if (tx.status === "POSTED" && tx.account) {
      const journalId = newId();
      if (id === IDS.txDev) postedDevJournalId = journalId;
      const mm = tx.date.slice(5, 7);
      const number = `JV/2026/${mm}/${String(seq).padStart(6, "0")}`;
      const cashAccount = tx.bank === "bca" ? "1002" : tx.bank === "mandiri" ? "1003" : "1001";
      await db.insert(s.journalEntries).values({
        id: journalId,
        tenantId,
        companyId,
        journalNumber: number,
        journalDate: tx.date,
        journalType: "STANDARD",
        sourceType: "BANK_STATEMENT",
        sourceId: id,
        description: tx.description,
        status: "POSTED",
        postedAt: new Date(`${tx.date}T04:00:00Z`),
        postedBy: userId,
        createdBy: userId,
      });
      const amount = moneyString(tx.amount);
      const lines =
        tx.direction === "OUT"
          ? [
              { account: tx.account, debit: amount, credit: "0" },
              { account: cashAccount, debit: "0", credit: amount },
            ]
          : [
              { account: cashAccount, debit: amount, credit: "0" },
              { account: tx.account, debit: "0", credit: amount },
            ];
      let n = 1;
      for (const line of lines) {
        await db.insert(s.journalLines).values({
          id: newId(),
          tenantId,
          companyId,
          journalEntryId: journalId,
          lineNo: n++,
          accountId: accountByCode.get(line.account)!,
          debit: moneyString(line.debit),
          credit: moneyString(line.credit),
          baseDebit: moneyString(line.debit),
          baseCredit: moneyString(line.credit),
          sourceTransactionId: id,
          description: tx.description,
        });
      }
    }

    if (tx.status !== "UNCLASSIFIED" && tx.account) {
      const candidateId = newId();
      await db.insert(s.journalCandidates).values({
        id: candidateId,
        tenantId,
        companyId,
        sourceTransactionId: id,
        suggestedTreatment: tx.treatment,
        confidence: tx.confidence,
        reason: tx.reason,
        status: tx.status === "POSTED" ? "APPROVED" : "REVIEW_REQUIRED",
      });
      const cashAccount = tx.bank === "bca" ? "1002" : tx.bank === "mandiri" ? "1003" : "1001";
      const amount = moneyString(tx.amount);
      const debitAccount = tx.direction === "OUT" ? tx.account : cashAccount;
      const creditAccount = tx.direction === "OUT" ? cashAccount : tx.account;
      await db.insert(s.journalCandidateLines).values([
        { id: newId(), candidateId, accountId: accountByCode.get(debitAccount)!, debit: amount, credit: "0.0000", description: tx.description },
        { id: newId(), candidateId, accountId: accountByCode.get(creditAccount)!, debit: "0.0000", credit: amount, description: tx.description },
      ]);
    }
    seq += 1;
  }

  await db.insert(s.scenarios).values([
    { id: IDS.scenarioB, tenantId, companyId, name: "Scenario B — Management", description: "Kapitalisasi pengembangan sistem Rp90 juta.", status: "DRAFT", createdBy: userId },
    { id: IDS.scenarioC, tenantId, companyId, name: "Scenario C — Tax", description: "Perlakuan konservatif sesuai pajak.", status: "DRAFT", createdBy: userId },
  ]);

  const adjId = newId();
  await db.insert(s.scenarioAdjustments).values({
    id: adjId,
    tenantId,
    companyId,
    scenarioId: IDS.scenarioB,
    sourceTransactionId: IDS.txDev,
    officialJournalId: postedDevJournalId || null,
    reasonCode: "CAPITALIZATION",
    reason: "Rp90 juta memenuhi kebijakan kapitalisasi aset takberwujud.",
  });
  const scJournalId = newId();
  await db.insert(s.scenarioJournalEntries).values({
    id: scJournalId,
    tenantId,
    companyId,
    scenarioId: IDS.scenarioB,
    adjustmentId: adjId,
    journalDate: "2026-08-05",
    description: "Reklasifikasi pengembangan sistem menjadi aset takberwujud",
  });
  await db.insert(s.scenarioJournalLines).values([
    { id: newId(), scenarioJournalId: scJournalId, accountId: accountByCode.get("1401")!, debit: moneyString("90000000"), credit: "0.0000", description: "Kapitalisasi aset takberwujud" },
    { id: newId(), scenarioJournalId: scJournalId, accountId: accountByCode.get("6901")!, debit: "0.0000", credit: moneyString("90000000"), description: "Reverse sebagian beban pengembangan" },
  ]);

  const budgetId = newId();
  await db.insert(s.budgets).values({ id: budgetId, tenantId, companyId, name: "Anggaran 2026", year: 2026, status: "APPROVED" });
  const budgetVersionId = newId();
  await db.insert(s.budgetVersions).values({ id: budgetVersionId, budgetId, name: "Original Budget", versionNo: 1, isCurrent: true });
  const monthly: Array<[string, string]> = [
    ["6101", "50000000"],
    ["6102", "15000000"],
    ["6103", "4000000"],
    ["6104", "2000000"],
    ["6105", "25000000"],
    ["6108", "5000000"],
    ["6901", "30000000"],
    ["4001", "150000000"],
  ];
  for (const [code, amount] of monthly) {
    await db.insert(s.budgetLines).values({
      id: newId(),
      tenantId,
      companyId,
      budgetVersionId,
      accountId: accountByCode.get(code)!,
      periodMonth: "2026-08",
      amount: moneyString(amount),
    });
  }

  const catId = newId();
  await db.insert(s.assetCategories).values({
    id: catId,
    tenantId,
    companyId,
    name: "Peralatan Kantor",
    defaultLifeMonths: 48,
    assetAccountId: accountByCode.get("1301")!,
    expenseAccountId: accountByCode.get("6111")!,
    accumAccountId: accountByCode.get("1302")!,
  });
  const assetId = newId();
  await db.insert(s.assets).values({
    id: assetId,
    tenantId,
    companyId,
    assetCode: "AST-0001",
    name: "Laptop Development",
    categoryId: catId,
    acquisitionDate: "2026-08-01",
    acquisitionCost: moneyString("12500000"),
    salvageValue: moneyString("500000"),
    usefulLifeMonths: 48,
    depreciationMethod: "STRAIGHT_LINE",
    location: "Jakarta",
    custodian: "IT",
    status: "ACTIVE",
    glAccountId: accountByCode.get("1301")!,
  });
  const monthlyDep = moneyString((12500000 - 500000) / 48);
  for (let m = 8; m <= 12; m++) {
    await db.insert(s.assetDepreciationSchedules).values({
      id: newId(),
      assetId,
      periodMonth: `2026-${String(m).padStart(2, "0")}`,
      amount: monthlyDep,
      posted: false,
    });
  }

  await db.insert(s.invoices).values({
    id: newId(),
    tenantId,
    companyId,
    number: "INV-2408-001",
    invoiceDate: "2026-08-01",
    dueDate: "2026-08-31",
    status: "PAID",
    subtotal: moneyString("85000000"),
    total: moneyString("85000000"),
    amountPaid: moneyString("85000000"),
  });
  await db.insert(s.bills).values({
    id: newId(),
    tenantId,
    companyId,
    number: "BILL-2408-ABC",
    vendorId: IDS.partyAbc,
    billDate: "2026-08-05",
    dueDate: "2026-08-20",
    status: "PAID",
    subtotal: moneyString("120000000"),
    total: moneyString("120000000"),
    amountPaid: moneyString("120000000"),
  });

  await db.insert(s.notifications).values([
    { id: newId(), tenantId, companyId, userId, title: "Transaksi perlu review", body: "3 transaksi menunggu keputusan akuntansi.", href: "/app/review" },
    { id: newId(), tenantId, companyId, userId, title: "Skenario Management siap dibandingkan", body: "Kapitalisasi Rp90 juta pada pengembangan sistem.", href: "/app/scenarios" },
  ]);
  await db.insert(s.auditEvents).values({
    id: newId(),
    tenantId,
    companyId,
    actorUserId: userId,
    action: "COMPANY_SEEDED",
    entityType: "company",
    entityId: companyId,
    afterJson: { name: "PT Solusi Digital Indonesia" },
    reason: "Demo seed",
  });

  console.log("Seed demo selesai. Login: owner@solusi.digital / Demo1234!");
}

const invoked = process.argv[1]?.includes("seeds/demo");
if (invoked) {
  seedDemo().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
