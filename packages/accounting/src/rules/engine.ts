import { normalizeDescription } from "@neraca/shared";

export type RuleCondition = { field: string; operator: string; value: string };
export type RuleAction = { action: string; value: string };
export type Rule = {
  id: string;
  name: string;
  priority: number;
  isActive: boolean;
  skipAi: boolean;
  conditions: RuleCondition[];
  actions: RuleAction[];
};

export type RuleContext = {
  description: string;
  amount: string;
  direction: string;
  party?: string | null;
  sourceType?: string;
};

function fieldValue(ctx: RuleContext, field: string) {
  if (field === "description") return ctx.description;
  if (field === "amount") return ctx.amount;
  if (field === "direction") return ctx.direction;
  if (field === "party") return ctx.party ?? "";
  if (field === "source") return ctx.sourceType ?? "";
  return "";
}

function matchCondition(ctx: RuleContext, condition: RuleCondition) {
  const raw = fieldValue(ctx, condition.field);
  const left = normalizeDescription(raw);
  const right = normalizeDescription(condition.value);
  switch (condition.operator) {
    case "contains":
      return left.includes(right);
    case "equals":
      return left === right;
    case "regex":
      return new RegExp(condition.value, "i").test(raw);
    case "gt":
      return Number(raw) > Number(condition.value);
    case "lt":
      return Number(raw) < Number(condition.value);
    default:
      return false;
  }
}

export function executeRules(rules: Rule[], ctx: RuleContext) {
  const sorted = [...rules].filter((rule) => rule.isActive).sort((a, b) => a.priority - b.priority);
  const matched: Rule[] = [];
  for (const rule of sorted) {
    if (rule.conditions.every((condition) => matchCondition(ctx, condition))) {
      matched.push(rule);
    }
  }
  const winner = matched[0];
  if (!winner) return { matched, winner: undefined, accountCode: undefined, treatment: undefined, skipAi: false };
  const accountCode = winner.actions.find((action) => action.action === "set_account")?.value;
  const treatment = winner.actions.find((action) => action.action === "set_treatment")?.value;
  return { matched, winner, accountCode, treatment, skipAi: winner.skipAi };
}

export function detectDuplicate(existingHashes: string[], hash: string) {
  return existingHashes.includes(hash) ? "DUPLICATE" : "UNIQUE";
}
