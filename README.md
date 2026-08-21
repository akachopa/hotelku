# Neraca — Accounting Intelligence Platform

Platform akuntansi otomatis berbasis AI. Data keuangan mentah (rekening koran, invoice, payroll, nota) diekstrak, diklasifikasi, direview, dan diposting sebagai jurnal berimbang tanpa merusak buku resmi.

## Prinsip

- Data mentah immutable
- Double-entry wajib seimbang sebelum posting
- Jurnal `POSTED` tidak bisa diubah (hanya reversal)
- AI hanya menyarankan, tidak auto-post
- Skenario overlay tidak menyalin buku resmi
- Isolasi tenant/company

Spesifikasi lengkap ada di [PLAN.md](./PLAN.md).

## Stack

TypeScript, Next.js 16 App Router, Drizzle ORM, PostgreSQL (atau PGlite untuk lokal), Redis/BullMQ, Better-auth-compatible session, Tailwind CSS 4.

## Menjalankan lokal

```bash
pnpm install
cp .env.example .env
pnpm db:seed
pnpm dev
```

Tanpa PostgreSQL, aplikasi memakai PGlite di `.data/ledger`.

Demo:

- Email: `owner@solusi.digital`
- Password: `Demo1234!`
- Perusahaan: PT Solusi Digital Indonesia

Docker (Postgres, Redis, MinIO, Mailpit):

```bash
docker compose -f docker/docker-compose.yml up -d
```

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Web app |
| `pnpm dev:worker` | Worker antrian |
| `pnpm test` | Tes invariant akuntansi |
| `pnpm typecheck` | TypeScript |
| `pnpm build` | Production build |
