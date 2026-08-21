import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";

const connectionUrl = process.env.REDIS_URL;

const jobs = [
  "document.extract",
  "import.parse",
  "import.commit",
  "transaction.classify",
  "transaction.create_candidate",
  "report.generate",
  "scenario.recalculate",
  "asset.depreciate",
  "notification.send",
  "email.send",
];

async function main() {
  if (!connectionUrl) {
    console.log("REDIS_URL kosong. Worker berjalan dalam mode inline (job diproses di request).");
    setInterval(() => undefined, 60_000);
    return;
  }
  const connection = new IORedis(connectionUrl, { maxRetriesPerRequest: null });
  for (const name of jobs) {
    new Queue(name, { connection });
    new Worker(
      name,
      async (job) => {
        console.log(`job ${name}`, job.id, job.data);
      },
      {
        connection,
      },
    );
  }
  console.log("Worker BullMQ siap:", jobs.join(", "));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
