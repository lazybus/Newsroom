import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { NextResponse, type NextRequest } from "next/server";

import { requireUser } from "@/lib/auth/require-user";
import { buildProofreadingSystemPrompt } from "@/lib/proofreading/prompts";
import { proofreadRequestSchema, proofreadResponseSchema } from "@/lib/proofreading/schemas";
import { editorialRoles } from "@/lib/permissions/roles";

const MODEL = "gpt-4o-mini";
const HOURLY_LIMIT = 120;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = proofreadRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid proofread request" }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "OPENAI_API_KEY is not configured" }, { status: 503 });
  }

  const { response, context } = await requireUser(request, {
    organizationId: parsed.data.organizationId,
    allowedRoles: editorialRoles,
  });

  if (response || !context) {
    return response;
  }

  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await context.supabase
    .from("ai_usage_events")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", context.organizationId)
    .eq("user_id", context.user.id)
    .eq("feature", "proofread")
    .gte("created_at", oneHourAgo);

  if ((count ?? 0) >= HOURLY_LIMIT) {
    return NextResponse.json({ error: "Proofreading rate limit exceeded" }, { status: 429 });
  }

  const { data: rules, error: rulesError } = await context.supabase
    .from("style_guide_rules")
    .select("*")
    .eq("organization_id", context.organizationId)
    .eq("enabled", true)
    .order("severity", { ascending: true });

  if (rulesError) {
    return NextResponse.json({ error: rulesError.message }, { status: 400 });
  }

  const result = await generateObject({
    model: openai(MODEL),
    schema: proofreadResponseSchema,
    system: buildProofreadingSystemPrompt(rules ?? []),
    prompt: `Content type: ${parsed.data.contentType}\n\n${parsed.data.content}`,
    temperature: 0.2,
  });

  const { data: run, error: runError } = await context.supabase
    .from("proofreading_runs")
    .insert({
      organization_id: context.organizationId,
      story_id: parsed.data.storyId,
      story_version_id: parsed.data.storyVersionId,
      requested_by: context.user.id,
      content_type: parsed.data.contentType,
      model: MODEL,
      summary: result.object.summary,
    })
    .select("id")
    .single();

  if (runError || !run) {
    return NextResponse.json({ error: runError?.message ?? "Unable to save proofread run" }, { status: 400 });
  }

  if (result.object.issues.length > 0) {
    const { error: issuesError } = await context.supabase.from("proofreading_issues").insert(
      result.object.issues.map((issue) => ({
        run_id: run.id,
        organization_id: context.organizationId,
        rule_id: issue.ruleId,
        severity: issue.severity,
        original_text: issue.originalText,
        suggestion: issue.suggestion,
        explanation: issue.explanation,
        confidence: issue.confidence,
        position: { lineNumber: issue.lineNumber, column: issue.column, ruleName: issue.ruleName },
      })),
    );

    if (issuesError) {
      return NextResponse.json({ error: issuesError.message }, { status: 400 });
    }
  }

  await context.supabase.from("ai_usage_events").insert({
    organization_id: context.organizationId,
    user_id: context.user.id,
    feature: "proofread",
    model: MODEL,
    input_tokens: result.usage?.inputTokens ?? 0,
    output_tokens: result.usage?.outputTokens ?? 0,
  });

  return NextResponse.json({ ...result.object, runId: run.id });
}