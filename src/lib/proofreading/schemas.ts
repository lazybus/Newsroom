import { z } from "zod";

export const proofreadRequestSchema = z.object({
  organizationId: z.uuid(),
  storyId: z.uuid().optional().nullable(),
  storyVersionId: z.uuid().optional().nullable(),
  contentType: z.enum(["story", "headline", "caption", "summary"]).default("story"),
  content: z.string().min(1).max(50000),
});

export const proofreadIssueSchema = z.object({
  ruleId: z.uuid().nullable(),
  ruleName: z.string(),
  severity: z.enum(["critical", "warning", "suggestion"]),
  lineNumber: z.number().int().min(1),
  column: z.number().int().min(1),
  originalText: z.string(),
  suggestion: z.string(),
  explanation: z.string(),
  confidence: z.number().min(0).max(1),
});

export const proofreadResponseSchema = z.object({
  issues: z.array(proofreadIssueSchema),
  summary: z.object({
    totalIssues: z.number().int().min(0),
    critical: z.number().int().min(0),
    warnings: z.number().int().min(0),
    suggestions: z.number().int().min(0),
    overallAssessment: z.string(),
  }),
});

export type ProofreadResponse = z.infer<typeof proofreadResponseSchema>;