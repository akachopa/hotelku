import { createDb } from "./client";

const db = await createDb();
console.log("Migrasi database selesai.");
void db;
