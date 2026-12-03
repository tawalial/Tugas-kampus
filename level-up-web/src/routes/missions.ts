import { Hono } from "hono";
import { createMissionSchema } from "../schemas/missionSchema.js";
import { missions, profile } from "../data/store.js";

export const missionRoutes = new Hono();

missionRoutes.get("/", (c) => c.json({data:missions,total:missions.length}));

missionRoutes.get("/:id", (c) => {
  const mission = missions.find((item) => item.id === Number(c.req.param("id")));
  if (!mission) return c.json({message:"Misi tidak ditemukan"},404);
  return c.json({data:mission});
});

missionRoutes.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  const result = createMissionSchema.safeParse(body);
  if (!result.success) return c.json({
    message:"Data misi tidak valid",
    errors:result.error.flatten().fieldErrors
  },400);

  const newMission = {
    id: missions.length ? Math.max(...missions.map((item)=>item.id))+1 : 1,
    ...result.data, completed:false, createdAt:new Date().toISOString()
  };
  missions.push(newMission);
  return c.json({message:"Misi berhasil dibuat",data:newMission},201);
});

missionRoutes.patch("/:id/complete", (c) => {
  const mission = missions.find((item)=>item.id===Number(c.req.param("id")));
  if (!mission) return c.json({message:"Misi tidak ditemukan"},404);
  if (mission.completed) return c.json({message:"Misi ini sudah diselesaikan"},400);
  mission.completed = true;
  profile.totalXp += mission.xp;
  return c.json({
    message:`Misi selesai! Kamu mendapatkan ${mission.xp} XP`,
    data:mission,totalXp:profile.totalXp
  });
});

missionRoutes.delete("/:id", (c) => {
  const index = missions.findIndex((item)=>item.id===Number(c.req.param("id")));
  if (index < 0) return c.json({message:"Misi tidak ditemukan"},404);
  const [deleted] = missions.splice(index,1);
  return c.json({message:"Misi berhasil dihapus",data:deleted});
});
