import { z } from "zod";

export const createProjectSchema = z.object({
  partnerAName: z.string().trim().max(60).optional().or(z.literal("")),
  partnerBName: z.string().trim().max(60).optional().or(z.literal("")),
  ownerName: z.string().trim().max(40).optional().or(z.literal("")),
  region: z.string().trim().max(20).optional().or(z.literal("")),
  /**
   * Wizard answers — a flat record of question id → string or string[].
   * We don't validate the inner shape here because the question set evolves;
   * the wizard library has its own runtime checks.
   */
  wizardAnswers: z
    .record(z.string(), z.union([z.string(), z.array(z.string())]))
    .optional(),
});

export type CreateProjectForm = z.infer<typeof createProjectSchema>;
