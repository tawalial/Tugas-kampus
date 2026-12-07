import { Hono } from "hono";
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { missions, users } from "./db/schema";
import { requestLogger } from "./middleware/requestLogger";
import { createMissionSchema, loginSchema, registerSchema } from "./schemas/missionSchema";
import { createToken, hashPassword, readToken, verifyPassword } from "./lib/security";

type Env = { Bindings: { DB: D1Database; JWT_SECRET: string }; Variables: { userId: string } };
const app = new Hono<Env>();
app.use("*", cors({ origin: ["http://localhost:5173"], allowHeaders: ["Content-Type", "Authorization"], allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"] }));
app.use("*", requestLogger);

const auth = async (c: any, next: () => Promise<void>) => {
  const header = c.req.header("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return c.json({ message: "Silakan masuk terlebih dahulu" }, 401);
  const userId = await readToken(token, c.env.JWT_SECRET || "");
  if (!userId) return c.json({ message: "Token tidak valid atau sudah kedaluwarsa" }, 401);
  c.set("userId", userId);
  await next();
};

app.get("/", (c) => c.json({ app: "LevelUp API", message: "Server LevelUp berjalan!", version: "2.0.0" }));

app.post("/api/auth/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return c.json({ message: "Data pendaftaran tidak valid", errors: z.flattenError(parsed.error).fieldErrors }, 400);
  const db = drizzle(c.env.DB);
  const email = parsed.data.email.toLowerCase();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).get();
  if (existing) return c.json({ message: "Email sudah terdaftar" }, 409);
  const id = crypto.randomUUID();
  await db.insert(users).values({ id, name: parsed.data.name, email, passwordHash: await hashPassword(parsed.data.password), createdAt: new Date().toISOString() });
  const token = await createToken(id, c.env.JWT_SECRET);
  return c.json({ message: "Akun berhasil dibuat", token, user: { id, name: parsed.data.name, email } }, 201);
});

app.post("/api/auth/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return c.json({ message: "Email atau password tidak valid", errors: z.flattenError(parsed.error).fieldErrors }, 400);
  const db = drizzle(c.env.DB);
  const email = parsed.data.email.toLowerCase();
  const user = await db.select().from(users).where(eq(users.email, email)).get();
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) return c.json({ message: "Email atau password salah" }, 401);
  const token = await createToken(user.id, c.env.JWT_SECRET);
  return c.json({ message: "Berhasil masuk", token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get("/api/profile", auth, async (c) => {
  const db = drizzle(c.env.DB);
  const userId = c.get("userId");
  const user = await db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(eq(users.id, userId)).get();
  if (!user) return c.json({ message: "Pengguna tidak ditemukan" }, 404);
  const stats = await db.select({ totalXp: sql<number>`coalesce(sum(case when ${missions.completed} = 1 then ${missions.xp} else 0 end), 0)`, completedMissions: sql<number>`coalesce(sum(case when ${missions.completed} = 1 then 1 else 0 end), 0)`, totalMissions: sql<number>`count(*)` }).from(missions).where(eq(missions.userId, userId)).get();
  const totalXp = Number(stats?.totalXp || 0);
  return c.json({ data: { ...user, totalXp, level: Math.floor(totalXp / 100) + 1, xpInLevel: totalXp % 100, xpToNextLevel: 100 - (totalXp % 100), completedMissions: Number(stats?.completedMissions || 0), totalMissions: Number(stats?.totalMissions || 0) } });
});

app.get("/api/missions", auth, async (c) => {
  const db = drizzle(c.env.DB);
  const data = await db.select().from(missions).where(eq(missions.userId, c.get("userId"))).orderBy(desc(missions.createdAt)).all();
  return c.json({ data, total: data.length });
});

app.post("/api/missions", auth, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = createMissionSchema.safeParse(body);
  if (!parsed.success) return c.json({ message: "Data misi tidak valid", errors: z.flattenError(parsed.error).fieldErrors }, 400);
  const db = drizzle(c.env.DB);
  const newMission = { id: crypto.randomUUID(), userId: c.get("userId"), ...parsed.data, completed: false, createdAt: new Date().toISOString(), completedAt: null };
  await db.insert(missions).values(newMission);
  return c.json({ message: "Misi berhasil dibuat", data: newMission }, 201);
});

app.patch("/api/missions/:id/complete", auth, async (c) => {
  const db = drizzle(c.env.DB);
  const userId = c.get("userId");
  const mission = await db.select().from(missions).where(and(eq(missions.id, c.req.param("id")), eq(missions.userId, userId))).get();
  if (!mission) return c.json({ message: "Misi tidak ditemukan" }, 404);
  if (mission.completed) return c.json({ message: "Misi ini sudah diselesaikan" }, 400);
  await db.update(missions).set({ completed: true, completedAt: new Date().toISOString() }).where(and(eq(missions.id, mission.id), eq(missions.userId, userId)));
  return c.json({ message: `Misi selesai! Kamu mendapatkan ${mission.xp} XP` });
});

app.delete("/api/missions/:id", auth, async (c) => {
  const db = drizzle(c.env.DB);
  const userId = c.get("userId");
  const mission = await db.select().from(missions).where(and(eq(missions.id, c.req.param("id")), eq(missions.userId, userId))).get();
  if (!mission) return c.json({ message: "Misi tidak ditemukan" }, 404);
  await db.delete(missions).where(and(eq(missions.id, mission.id), eq(missions.userId, userId)));
  return c.json({ message: "Misi berhasil dihapus" });
});

app.notFound((c) => c.json({ message: "Endpoint tidak ditemukan" }, 404));
app.onError((error, c) => { console.error(error); return c.json({ message: "Terjadi kesalahan pada server" }, 500); });
export default app;
