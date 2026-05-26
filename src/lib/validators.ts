import { z } from "zod";

export const createProjectSchema = z.object({
  partnerAName: z.string().trim().max(60).optional().or(z.literal("")),
  partnerBName: z.string().trim().max(60).optional().or(z.literal("")),
  ownerName: z.string().trim().max(40).optional().or(z.literal("")),
  region: z.string().trim().max(20).optional().or(z.literal("")),
});

export type CreateProjectForm = z.infer<typeof createProjectSchema>;
