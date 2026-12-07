<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { api, clearToken, getToken, saveToken } from "./lib/api";

type Mission = { id: string; title: string; description: string; category: string; xp: number; completed: boolean; createdAt: string };
type Profile = { id: string; name: string; email: string; totalXp: number; level: number; xpInLevel: number; xpToNextLevel: number; completedMissions: number; totalMissions: number };
const token = ref(getToken());
const profile = ref<Profile | null>(null);
const missions = ref<Mission[]>([]);
const loading = ref(false);
const error = ref("");
const success = ref("");
const mode = ref<"login" | "register">("login");
const authForm = ref({ name: "", email: "", password: "" });
const missionForm = ref({ title: "", description: "", category: "study", xp: 20 });
const filter = ref("all");
const visibleMissions = computed(() => filter.value === "all" ? missions.value : missions.value.filter((m) => filter.value === "done" ? m.completed : !m.completed));
const progress = computed(() => profile.value ? profile.value.xpInLevel : 0);
const categories: Record<string, string> = { study: "Belajar", fitness: "Kebugaran", career: "Karier", personal: "Pribadi" };

function notify(message: string, isError = false) { error.value = isError ? message : ""; success.value = isError ? "" : message; window.setTimeout(() => { error.value = ""; success.value = ""; }, 3500); }
async function loadDashboard() {
  const [p, m] = await Promise.all([api<{data: Profile}>("/api/profile"), api<{data: Mission[]}>("/api/missions")]);
  profile.value = p.data; missions.value = m.data;
}
async function submitAuth() {
  loading.value = true; error.value = "";
  try {
    const path = mode.value === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload = mode.value === "login" ? { email: authForm.value.email, password: authForm.value.password } : authForm.value;
    const result = await api<{token: string; user: {name: string}}>(path, { method: "POST", body: JSON.stringify(payload) });
    saveToken(result.token); token.value = result.token; await loadDashboard(); notify(`Selamat datang, ${result.user.name}!`);
  } catch (e) { notify(e instanceof Error ? e.message : "Tidak dapat masuk", true); }
  finally { loading.value = false; }
}
async function createMission() {
  loading.value = true;
  try { await api("/api/missions", { method: "POST", body: JSON.stringify(missionForm.value) }); missionForm.value = { title: "", description: "", category: "study", xp: 20 }; await loadDashboard(); notify("Misi baru berhasil ditambahkan!"); }
  catch (e) { notify(e instanceof Error ? e.message : "Gagal membuat misi", true); }
  finally { loading.value = false; }
}
async function completeMission(mission: Mission) {
  try { await api(`/api/missions/${mission.id}/complete`, { method: "PATCH" }); await loadDashboard(); notify(`Misi selesai! +${mission.xp} XP`); }
  catch (e) { notify(e instanceof Error ? e.message : "Gagal menyelesaikan misi", true); }
}
async function deleteMission(mission: Mission) {
  if (!window.confirm(`Hapus misi “${mission.title}”?`)) return;
  try { await api(`/api/missions/${mission.id}`, { method: "DELETE" }); await loadDashboard(); notify("Misi dihapus."); }
  catch (e) { notify(e instanceof Error ? e.message : "Gagal menghapus misi", true); }
}
function logout() { clearToken(); token.value = null; profile.value = null; missions.value = []; authForm.value = { name: "", email: "", password: "" }; }
onMounted(async () => { if (token.value) { try { await loadDashboard(); } catch { logout(); } } });
</script>

<template>
  <main class="shell">
    <header class="topbar"><a class="brand" href="#"><span class="brand-mark">L</span> LevelUp</a><span class="top-caption">YOUR PERSONAL GROWTH QUEST</span><button v-if="token" class="logout-btn" @click="logout">Keluar ↗</button></header>

    <section v-if="!token" class="auth-layout">
      <div class="hero-copy"><div class="eyebrow"><span class="pulse"></span> SMALL STEPS. BIG CHANGES.</div><h1>Naik level.<br /><span>Jadi versi terbaikmu.</span></h1><p>Ubah target harian menjadi misi kecil. Selesaikan satu per satu, kumpulkan XP, dan lihat perkembanganmu.</p><div class="hero-stats"><div><strong>+XP</strong><small>Setiap misi selesai</small></div><div><strong>LVL UP</strong><small>Setiap 100 XP</small></div></div></div>
      <form class="auth-card" @submit.prevent="submitAuth"><div class="card-kicker">PLAYER ACCESS</div><h2>{{ mode === 'login' ? 'Selamat datang kembali' : 'Buat akun LevelUp' }}</h2><p class="muted">{{ mode === 'login' ? 'Masuk dan lanjutkan progresmu.' : 'Mulai perjalanan pengembangan dirimu.' }}</p>
        <label v-if="mode === 'register'">Nama<input v-model="authForm.name" placeholder="Nama kamu" required minlength="2" /></label>
        <label>Email<input v-model="authForm.email" type="email" placeholder="nama@email.com" required /></label><label>Password<input v-model="authForm.password" type="password" placeholder="Minimal 8 karakter" required minlength="8" /></label>
        <button class="primary-btn full" :disabled="loading">{{ loading ? 'Memproses...' : mode === 'login' ? 'Masuk ke LevelUp →' : 'Daftar sekarang →' }}</button>
        <p class="switch-mode">{{ mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?' }} <button type="button" @click="mode = mode === 'login' ? 'register' : 'login'">{{ mode === 'login' ? 'Daftar' : 'Masuk' }}</button></p>
      </form>
    </section>

    <section v-else-if="profile" class="dashboard">
      <div class="welcome-row"><div><div class="eyebrow">MONDAY IS A STATE OF MIND</div><h1>Terus bertumbuh, <span>{{ profile.name }}.</span></h1><p class="muted">Satu misi kecil hari ini adalah progres.</p></div><div class="level-chip"><span>LEVEL</span><strong>{{ String(profile.level).padStart(2, '0') }}</strong></div></div>
      <div class="stats-grid"><article class="stat-card xp-card"><div class="stat-label">TOTAL EXPERIENCE</div><div class="stat-number">{{ profile.totalXp }} <small>XP</small></div><div class="progress-track"><div class="progress-fill" :style="{width: progress + '%'}"></div></div><div class="progress-note">{{ profile.xpToNextLevel }} XP menuju level berikutnya</div></article><article class="stat-card"><div class="stat-label">MISI SELESAI</div><div class="stat-number">{{ profile.completedMissions }}<small> / {{ profile.totalMissions }}</small></div><div class="stat-foot">Konsistensi membangun hasil</div></article><article class="stat-card"><div class="stat-label">LEVEL SAAT INI</div><div class="stat-number">{{ profile.level }}</div><div class="stat-foot">Terus kumpulkan pengalaman</div></article></div>
      <div class="content-grid"><section class="panel create-panel"><div class="panel-heading"><div><div class="card-kicker">NEW QUEST</div><h2>Buat misi baru</h2></div><span class="plus-icon">＋</span></div><form @submit.prevent="createMission"><label>Nama misi<input v-model="missionForm.title" placeholder="Contoh: Belajar JavaScript 30 menit" required minlength="3" maxlength="80" /></label><label>Deskripsi <span class="optional">(opsional)</span><textarea v-model="missionForm.description" placeholder="Apa yang ingin kamu capai?" rows="3" maxlength="300"></textarea></label><div class="form-row"><label>Kategori<select v-model="missionForm.category"><option value="study">Belajar</option><option value="fitness">Kebugaran</option><option value="career">Karier</option><option value="personal">Pribadi</option></select></label><label>Reward XP<select v-model.number="missionForm.xp"><option :value="10">10 XP</option><option :value="20">20 XP</option><option :value="30">30 XP</option><option :value="50">50 XP</option><option :value="100">100 XP</option></select></label></div><button class="primary-btn full" :disabled="loading">Tambahkan misi <span>＋</span></button></form></section>
        <section class="panel missions-panel"><div class="panel-heading"><div><div class="card-kicker">YOUR QUEST BOARD</div><h2>Daftar misi</h2></div><span class="count-pill">{{ missions.length }} MISI</span></div><div class="filters"><button v-for="f in [{id:'all',label:'Semua'},{id:'active',label:'Berjalan'},{id:'done',label:'Selesai'}]" :key="f.id" :class="{selected: filter === f.id}" @click="filter = f.id">{{ f.label }}</button></div><div v-if="visibleMissions.length" class="mission-list"><article v-for="mission in visibleMissions" :key="mission.id" class="mission-item" :class="{completed: mission.completed}"><button v-if="!mission.completed" class="check-btn" title="Tandai selesai" @click="completeMission(mission)">✓</button><span v-else class="check-btn checked">✓</span><div class="mission-info"><strong>{{ mission.title }}</strong><p>{{ mission.description || 'Tidak ada deskripsi' }}</p><div class="mission-meta"><span>{{ categories[mission.category] || mission.category }}</span><span>＋{{ mission.xp }} XP</span></div></div><button class="delete-btn" title="Hapus misi" @click="deleteMission(mission)">×</button></article></div><div v-else class="empty-state"><div class="empty-icon">✳</div><strong>Belum ada misi di sini</strong><p>Buat misi kecil pertamamu dan mulai kumpulkan XP.</p></div></section></div>
      <footer class="dashboard-footer"><span>LEVELUP / BUILD YOUR MOMENTUM</span><span>KEEP SHOWING UP ✦</span></footer>
    </section>
    <div v-else class="loading-state">Menyiapkan dashboard...</div>
    <div v-if="error || success" class="toast" :class="{danger: !!error}">{{ error || success }}</div>
  </main>
</template>
