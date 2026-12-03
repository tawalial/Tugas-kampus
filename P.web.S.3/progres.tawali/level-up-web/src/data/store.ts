export type Category = "study" | "fitness" | "career" | "personal";
export type Mission = {
  id: number; title: string; description: string; category: Category;
  xp: number; completed: boolean; createdAt: string;
};

export const missions: Mission[] = [
  {id:1,title:"Belajar dasar HTML",description:"Memahami struktur halaman web",category:"study",xp:20,completed:false,createdAt:new Date().toISOString()},
  {id:2,title:"Merapikan meja belajar",description:"Membuat tempat belajar lebih nyaman",category:"personal",xp:10,completed:true,createdAt:new Date().toISOString()}
];

export const profile = {name:"Player 1",totalXp:10};
export const calculateLevel = (xp:number) => Math.floor(xp / 100) + 1;
export const xpToNextLevel = (xp:number) => 100 - (xp % 100);
