import OpenAI from "openai";
import { HeuristicProvider } from "./heuristic";
import { classificationSchema, invoiceExtractionSchema, type AIProvider, type Classification, type InvoiceExtraction } from "../schemas/classification";
import { CLASSIFY_PROMPT, EXTRACT_PROMPT, TREATMENT_PROMPT } from "../schemas/classification";

export class OpenAIProvider implements AIProvider {
  private fallback = new HeuristicProvider();
  private client: OpenAI | null;

  constructor() {
    const key = process.env.OPENAI_API_KEY;
    this.client = key ? new OpenAI({ apiKey: key }) : null;
  }

  private model(kind: "fast" | "reasoning" | "vision") {
    if (kind === "reasoning") return process.env.OPENAI_MODEL_REASONING || "gpt-4.1";
    if (kind === "vision") return process.env.OPENAI_MODEL_VISION || "gpt-4.1-mini";
    return process.env.OPENAI_MODEL_FAST || "gpt-4.1-mini";
  }

  private async json<T>(system: string, user: string, kind: "fast" | "reasoning"): Promise<unknown> {
    if (!this.client) throw new Error("NO_OPENAI");
    const response = await this.client.responses.create({
      model: this.model(kind),
      input: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });
    const text = response.output_text;
    return JSON.parse(text);
  }

  async classifyTransaction(input: Parameters<AIProvider["classifyTransaction"]>[0]): Promise<Classification> {
    if (!this.client) return this.fallback.classifyTransaction(input);
    try {
      const raw = await this.json(
        CLASSIFY_PROMPT.system,
        JSON.stringify(input),
        "fast",
      );
      return classificationSchema.parse(raw);
    } catch {
      return this.fallback.classifyTransaction(input);
    }
  }

  async extractDocument(input: { text: string }): Promise<InvoiceExtraction> {
    if (!this.client) return this.fallback.extractDocument(input);
    try {
      const raw = await this.json(EXTRACT_PROMPT.system, input.text, "fast");
      return invoiceExtractionSchema.parse(raw);
    } catch {
      return this.fallback.extractDocument(input);
    }
  }

  async recommendTreatment(input: Parameters<AIProvider["recommendTreatment"]>[0]): Promise<Classification> {
    if (!this.client) return this.fallback.recommendTreatment(input);
    try {
      const raw = await this.json(TREATMENT_PROMPT.system, JSON.stringify(input), "reasoning");
      return classificationSchema.parse(raw);
    } catch {
      return this.fallback.recommendTreatment(input);
    }
  }

  async explainDecision(input: { question: string; facts: Record<string, string> }): Promise<string> {
    if (!this.client) return this.fallback.explainDecision(input);
    try {
      const raw = await this.json(
        "Jelaskan varians laporan memakai fakta yang diberikan. Jangan menghitung ulang.",
        JSON.stringify(input),
        "fast",
      );
      return typeof raw === "string" ? raw : JSON.stringify(raw);
    } catch {
      return this.fallback.explainDecision(input);
    }
  }

  async answerFinancialQuestion(input: { question: string; facts: string }): Promise<string> {
    if (!this.client) return this.fallback.answerFinancialQuestion(input);
    return this.fallback.answerFinancialQuestion(input);
  }
}

export function getAIProvider(): AIProvider {
  return process.env.OPENAI_API_KEY ? new OpenAIProvider() : new HeuristicProvider();
}
