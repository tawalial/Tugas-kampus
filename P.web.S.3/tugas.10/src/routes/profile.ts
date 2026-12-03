import { Hono } from "hono";
import { missions, profile, calculateLevel, xpToNextLevel } from "../data/store.js";

export const profileRoutes = new Hono();
profileRoutes.get("/", (c) => c.json({data:{
  ...profile,
  level:calculateLevel(profile.totalXp),
  xpToNextLevel:xpToNextLevel(profile.totalXp),
  completedMissions:missions.filter((m)=>m.completed).length
}}));
