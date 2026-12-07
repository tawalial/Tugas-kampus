import { z } from "zod";

export const createMissionSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(80),
  description: z.string().trim().max(300).default(""),
  category: z.enum(["study", "fitness", "career", "personal"]),
  xp: z.number().int().min(5).max(100).default(20),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z.string().trim().email().max(120),
  password: z.string().min(8, "Password minimal 8 karakter").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(100),
});
