import { z } from "zod";

export const createMissionSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(80),
  description: z.string().trim().max(300).default(""),
  category: z.enum(["study", "fitness", "career", "personal"]),
  xp: z.number().int().min(5).max(100).default(20)
});
