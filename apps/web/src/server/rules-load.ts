import { eq } from "drizzle-orm";
import { ruleActions, ruleConditions, rules, type Db } from "@neraca/database";
import type { Rule } from "@neraca/accounting";

export async function ruleRowsToEngine(db: Db, companyId: string): Promise<Rule[]> {
  const rows = await db.select().from(rules).where(eq(rules.companyId, companyId));
  const result: Rule[] = [];
  for (const rule of rows) {
    const conditions = await db.select().from(ruleConditions).where(eq(ruleConditions.ruleId, rule.id));
    const actions = await db.select().from(ruleActions).where(eq(ruleActions.ruleId, rule.id));
    result.push({
      id: rule.id,
      name: rule.name,
      priority: rule.priority,
      isActive: rule.isActive,
      skipAi: rule.skipAi,
      conditions,
      actions,
    });
  }
  return result;
}
