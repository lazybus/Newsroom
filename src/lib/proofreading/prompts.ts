import type { Database } from "@/lib/supabase/database.types";

type StyleRule = Database["public"]["Tables"]["style_guide_rules"]["Row"];

export function buildProofreadingSystemPrompt(rules: StyleRule[]) {
  const ruleText = rules
    .map((rule) => {
      return [
        `Rule ID: ${rule.id}`,
        `Name: ${rule.name}`,
        `Category: ${rule.category}`,
        `Severity: ${rule.severity}`,
        rule.pattern ? `Pattern: ${rule.pattern}` : null,
        rule.replacement ? `Preferred replacement: ${rule.replacement}` : null,
        `Guidance: ${rule.guidance}`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");

  return `You are a house-style proofreading agent for a local publication company.

Only flag issues that are grounded in the supplied style guide rules. Do not invent rules. Prefer practical editorial suggestions over broad rewriting.

Style guide rules:
${ruleText || "No active rules are configured. Return no issues unless there is a critical clarity problem."}

Return structured JSON that matches the requested schema. Use ruleId when the issue maps to a specific rule. Use line and column positions when possible.`;
}