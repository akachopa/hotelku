# Assumptions

- Tanpa `DATABASE_URL`, runtime memakai PGlite di `.data/ledger`.
- Tanpa `OPENAI_API_KEY`, klasifikasi memakai heuristic/rule engine.
- Tanpa Redis, job berjalan inline di request (worker idle).
- Tanpa MinIO/S3, file disimpan di `.data/storage`.
- Demo user: `owner@solusi.digital` / `Demo1234!`
- AI tidak pernah auto-post.
- RLS SQL penuh ditunda ke PostgreSQL production; isolasi company wajib di application layer dan sudah diuji.
