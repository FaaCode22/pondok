"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Users,
} from "lucide-react";

export interface FernlyDashboardProps {
  accent?: string;
  workspaceName?: string;
  userName?: string;
  theme?: "light" | "dark";
  className?: string;
}

type View = "dashboard" | "tasks" | "calendar" | "settings";
type Status = "Diajukan" | "Diproses" | "Selesai";

type Task = { id: number; title: string; status: Status; due: string; tag: string };

const tasks: Task[] = [
  { id: 1, title: "Izin pulang menunggu persetujuan", status: "Diajukan", due: "Hari ini", tag: "Perizinan" },
  { id: 2, title: "Saldo uang saku menipis", status: "Diproses", due: "Hari ini", tag: "Keuangan" },
  { id: 3, title: "Pekan ujian semester", status: "Diajukan", due: "Besok", tag: "Akademik" },
  { id: 4, title: "Konfirmasi kepulangan santri", status: "Selesai", due: "Selesai", tag: "Keamanan" },
];

const nav = [
  { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
  { id: "tasks" as const, label: "Tugas", icon: ClipboardList },
  { id: "calendar" as const, label: "Kalender", icon: CalendarDays },
  { id: "settings" as const, label: "Pengaturan", icon: Settings },
];

const easing = [0.22, 1, 0.36, 1] as const;

export default function FernlyDashboard({
  accent = "#0b7d5e",
  workspaceName = "Pondok Pesantren Uniq Mama Ghufron",
  userName = "Pengurus Pondok",
  theme: initialTheme = "light",
  className = "",
}: FernlyDashboardProps) {
  const [view, setView] = useState<View>("dashboard");
  const [dark, setDark] = useState(initialTheme === "dark");
  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState(false);
  const filtered = useMemo(() => tasks.filter((task) => task.title.toLowerCase().includes(query.toLowerCase())), [query]);
  const rootStyle = { "--fp-accent": accent } as CSSProperties;

  const content = view === "dashboard" ? (
    <Dashboard tasks={filtered} />
  ) : view === "tasks" ? (
    <TaskBoard tasks={filtered} />
  ) : view === "calendar" ? (
    <Calendar />
  ) : (
    <SettingsPanel accent={accent} dark={dark} />
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className={`fp-root ${dark ? "fp-dark" : ""} ${className}`} style={rootStyle}>
        <style>{styles}</style>
        <aside className="fp-sidebar">
          <div className="fp-brand"><span className="fp-brand-mark">PM</span><span>{workspaceName}</span></div>
          <p className="fp-nav-label">Menu utama</p>
          <nav className="fp-nav">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = item.id === view;
              return <button key={item.id} className={active ? "active" : ""} onClick={() => setView(item.id)}><Icon size={19} /><span>{item.label}</span>{item.id === "tasks" && <b>3</b>}</button>;
            })}
          </nav>
          <div className="fp-sprint"><CheckCircle2 size={19} /><strong>Aktivitas pondok</strong><p>3 hal menunggu tindak lanjut hari ini.</p><div><i /></div><button onClick={() => setView("tasks")}>Buka tugas <ChevronRight size={16} /></button></div>
        </aside>

        <main className="fp-main">
          <header className="fp-header">
            <button className="fp-mobile-menu" aria-label="Buka menu" onClick={() => setOpenMenu(!openMenu)}><Menu size={21} /></button>
            <label className="fp-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari data pondok" /></label>
            <div className="fp-head-actions">
              <button aria-label="Ganti tema" onClick={() => setDark(!dark)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
              <button aria-label="Notifikasi" className="fp-notification"><Bell size={19} /><i /></button>
              <button className="fp-user" onClick={() => setView("settings")}><span>{userName.split(" ").map((word) => word[0]).join("").slice(0, 2)}</span><b>{userName}</b></button>
            </div>
          </header>
          <section className="fp-content">
            <AnimatePresence mode="wait">
              <motion.div key={view} initial={{ opacity: 0, y: 16, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(3px)" }} transition={{ duration: .45, ease: easing }}>
                {content}
              </motion.div>
            </AnimatePresence>
          </section>
        </main>

        <AnimatePresence>
          {openMenu && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fp-mobile-nav">
            {nav.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => { setView(item.id); setOpenMenu(false); }}><Icon size={19} />{item.label}</button>; })}
          </motion.div>}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

function PageTitle({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return <div className="fp-title"><div><h1>{title}</h1><p>{sub}</p></div>{children}</div>;
}

function Dashboard({ tasks }: { tasks: Task[] }) {
  const stats = [["Santri aktif", "312", "156 putra, 156 putri"], ["Izin menunggu", "3", "Perlu keputusan petugas"], ["Di luar pondok", "8", "Belum dicatat kembali"], ["Saldo menipis", "14", "Perlu diberi notifikasi"]];
  return <>
    <PageTitle title="Dashboard" sub="Ringkasan perizinan dan uang saku santri hari ini."><button className="fp-primary"><Plus size={18} /> Buat izin</button></PageTitle>
    <div className="fp-stats">{stats.map(([label, value, sub], index) => <motion.article key={label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, delay: index * .07, ease: easing }} className={index === 0 ? "fp-stat hero" : "fp-stat"}><span>{label}</span><strong>{value}</strong><small>{sub}</small></motion.article>)}</div>
    <div className="fp-layout"><section className="fp-card fp-wide"><h2>Aktivitas perizinan</h2><p className="fp-muted">Pengajuan izin dalam tujuh hari terakhir</p><div className="fp-chart">{[42, 76, 54, 92, 68, 85, 57].map((height, index) => <motion.i key={index} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: .25 + index * .07, duration: .6, ease: easing }} style={{ height: `${height}%` }} />)}</div><div className="fp-chart-days"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span></div></section>
    <section className="fp-card"><h2>Perlu perhatian</h2>{tasks.slice(0, 3).map((task) => <div className="fp-row" key={task.id}><span className="fp-dot" /><div><strong>{task.title}</strong><small>{task.due}</small></div></div>)}</section>
    <section className="fp-card"><h2>Santri di luar</h2><div className="fp-people">{["Ahmad Fauzan", "Muhammad Ilham", "Siti Aisyah", "Nur Fatimah"].map((name, index) => <div key={name}><span>{name.split(" ").map((word) => word[0]).join("")}</span><p><b>{name}</b><small>{index < 2 ? "Izin pulang" : "Izin berobat"}</small></p></div>)}</div></section>
    <section className="fp-card fp-accent-card"><Users size={23} /><h2>Data terpusat</h2><p>Kelola izin, pelanggaran, saldo, dan notifikasi wali dalam satu sistem.</p><button>Pelajari ringkasan <ChevronRight size={16} /></button></section></div>
  </>;
}

function TaskBoard({ tasks }: { tasks: Task[] }) {
  const groups: Status[] = ["Diajukan", "Diproses", "Selesai"];
  return <><PageTitle title="Tugas & perizinan" sub="Pantau tindak lanjut pengajuan serta kebutuhan santri."><button className="fp-primary"><Plus size={18} /> Tambah tugas</button></PageTitle><div className="fp-board">{groups.map((group) => <section key={group}><header><span className="fp-dot" /><h2>{group}</h2><b>{tasks.filter((task) => task.status === group).length}</b></header>{tasks.filter((task) => task.status === group).map((task) => <motion.article layout key={task.id} whileHover={{ y: -3 }}><span>{task.tag}</span><h3>{task.title}</h3><small>{task.due}</small></motion.article>)}</section>)}</div></>;
}

function Calendar() {
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  return <><PageTitle title="Kalender pondok" sub="Jadwal izin, pekan ujian, serta kegiatan penting." /><section className="fp-card fp-calendar"><header><h2>Desember 2026</h2><div><button>‹</button><button>›</button></div></header><div className="fp-calendar-grid">{days.map((day) => <b key={day}>{day}</b>)}{Array.from({ length: 35 }, (_, i) => <button className={i === 8 ? "today" : ""} key={i}>{i + 1 <= 31 ? <><strong>{i + 1}</strong>{[8, 12, 15, 21].includes(i) && <span>Agenda</span>}</> : null}</button>)}</div></section></>;
}

function SettingsPanel({ accent, dark }: { accent: string; dark: boolean }) {
  return <><PageTitle title="Pengaturan" sub="Atur tampilan dan preferensi sistem." /><section className="fp-card fp-settings"><h2>Tampilan</h2><p>Dashboard memakai aksen hijau pondok dan mendukung tampilan {dark ? "gelap" : "terang"}.</p><div><span style={{ background: accent }} /><span style={{ background: "#1f4fa8" }} /><span style={{ background: "#b06d0a" }} /></div><button className="fp-logout"><LogOut size={17} /> Keluar</button></section></>;
}

const styles = `
.fp-root{--fp-accent:#0b7d5e;--fp-bg:#e9ebe9;--fp-card:#fdfdfc;--fp-text:#131a15;--fp-muted:#68736c;--fp-line:#e1e7e2;min-height:100vh;display:flex;gap:14px;padding:14px;background:var(--fp-bg);color:var(--fp-text);font-family:"Plus Jakarta Sans",system-ui,sans-serif}.fp-root.fp-dark{--fp-bg:#0d120f;--fp-card:#172019;--fp-text:#e8f0eb;--fp-muted:#9ca9a1;--fp-line:#29342c}.fp-sidebar,.fp-header,.fp-content{border-radius:26px;background:var(--fp-card)}.fp-sidebar{width:252px;min-height:calc(100vh - 28px);padding:22px 18px;display:flex;flex-direction:column}.fp-brand{display:flex;align-items:center;gap:12px;padding:0 8px;font-size:21px;font-weight:700;letter-spacing:-.04em}.fp-brand-mark{width:38px;height:38px;border-radius:13px;display:grid;place-items:center;color:#fff;background:var(--fp-accent);font-size:12px;letter-spacing:0}.fp-nav-label{margin:38px 9px 11px;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--fp-muted)}.fp-nav{display:grid;gap:4px}.fp-nav button,.fp-mobile-nav button{border:0;background:transparent;color:var(--fp-muted);font:inherit;cursor:pointer}.fp-nav button{display:flex;align-items:center;gap:13px;width:100%;padding:12px;border-radius:14px;text-align:left}.fp-nav button:hover,.fp-nav button.active{background:color-mix(in srgb,var(--fp-accent) 11%,transparent);color:var(--fp-text)}.fp-nav button.active{font-weight:700}.fp-nav b{margin-left:auto;padding:2px 7px;border-radius:7px;background:var(--fp-accent);color:#fff;font-size:11px}.fp-sprint{margin-top:auto;padding:18px;border-radius:20px;color:#eef8f1;background:linear-gradient(145deg,color-mix(in srgb,var(--fp-accent) 82%,#001b10),#041b10)}.fp-sprint strong{display:block;margin-top:13px}.fp-sprint p{font-size:12px;line-height:1.55;color:#b9d9c4}.fp-sprint>div{height:6px;overflow:hidden;border-radius:999px;background:#ffffff2e}.fp-sprint i{display:block;width:68%;height:100%;background:#fff;border-radius:inherit}.fp-sprint button{display:flex;align-items:center;gap:3px;border:0;background:transparent;color:#fff;padding:13px 0 0;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.fp-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:14px}.fp-header{display:flex;align-items:center;gap:12px;padding:12px 16px}.fp-search{max-width:420px;flex:1;display:flex;align-items:center;gap:10px;padding:0 15px;border-radius:999px;background:var(--fp-bg);color:var(--fp-muted)}.fp-search input{height:42px;width:100%;border:0;outline:0;background:transparent;color:var(--fp-text);font:inherit}.fp-head-actions{margin-left:auto;display:flex;align-items:center;gap:9px}.fp-head-actions>button:not(.fp-user),.fp-calendar header button{width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--fp-bg);color:var(--fp-text);cursor:pointer}.fp-notification{position:relative}.fp-notification i{position:absolute;right:10px;top:9px;width:7px;height:7px;border-radius:50%;background:#d65353;box-shadow:0 0 0 2px var(--fp-card)}.fp-user{border:0;background:transparent;color:var(--fp-text);display:flex;align-items:center;gap:9px;cursor:pointer;font:inherit}.fp-user span,.fp-people>div>span{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#f4c9b4;color:#31251f;font-size:12px;font-weight:700}.fp-user b{font-size:13px}.fp-content{flex:1;padding:28px;overflow:auto}.fp-title{display:flex;justify-content:space-between;gap:18px;align-items:end;margin-bottom:25px}.fp-title h1{margin:0;font-size:34px;letter-spacing:-.055em}.fp-title p,.fp-muted{color:var(--fp-muted);font-size:14px}.fp-primary{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:13px 18px;background:var(--fp-accent);color:#fff;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 10px 18px color-mix(in srgb,var(--fp-accent) 25%,transparent);transition:transform .25s}.fp-primary:hover{transform:translateY(-2px)}.fp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.fp-stat,.fp-card{background:var(--fp-card);border:1px solid var(--fp-line);border-radius:20px;box-shadow:0 7px 20px #06140b08}.fp-stat{min-height:154px;padding:20px;display:flex;flex-direction:column}.fp-stat span,.fp-stat small{color:var(--fp-muted);font-size:13px}.fp-stat strong{margin:auto 0 6px;font-size:43px;letter-spacing:-.06em}.fp-stat.hero{border:0;background:linear-gradient(145deg,var(--fp-accent),#063b2d);color:#fff}.fp-stat.hero span,.fp-stat.hero small{color:#cfebda}.fp-layout{display:grid;grid-template-columns:2fr 1fr;gap:14px;margin-top:14px}.fp-card{padding:20px}.fp-card h2{margin:0;font-size:17px;letter-spacing:-.03em}.fp-wide{min-height:285px}.fp-chart{height:150px;display:flex;align-items:end;gap:13px;margin-top:18px;padding:8px 4px}.fp-chart i{display:block;flex:1;transform-origin:bottom;border-radius:8px 8px 2px 2px;background:linear-gradient(#62bba0,var(--fp-accent))}.fp-chart-days{display:flex;justify-content:space-between;color:var(--fp-muted);font-size:11px}.fp-row{display:flex;gap:10px;align-items:start;margin-top:16px}.fp-dot{width:9px;height:9px;flex:none;margin-top:5px;border-radius:50%;background:#e4a633}.fp-row strong,.fp-people b{display:block;font-size:13px}.fp-row small,.fp-people small{display:block;margin-top:2px;color:var(--fp-muted);font-size:11px}.fp-people>div{display:flex;align-items:center;gap:10px;margin-top:13px}.fp-people>div>span{width:32px;height:32px;font-size:9px}.fp-people p{margin:0}.fp-accent-card{border:0;color:#f0f8f2;background:linear-gradient(145deg,#063b2d,#02231a)}.fp-accent-card p{color:#c6e8d4;font-size:13px;line-height:1.55}.fp-accent-card button{display:flex;align-items:center;gap:3px;border:0;padding:0;background:transparent;color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.fp-board{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.fp-board>section{min-height:470px;padding:14px;border:1px solid var(--fp-line);border-radius:20px;background:color-mix(in srgb,var(--fp-card) 65%,transparent)}.fp-board header{display:flex;align-items:center;gap:9px;padding:5px 4px 16px}.fp-board header b{margin-left:auto;border-radius:999px;padding:2px 8px;background:var(--fp-card);font-size:12px}.fp-board article{margin-bottom:10px;padding:15px;border-radius:15px;background:var(--fp-card);box-shadow:0 7px 18px #06140b12}.fp-board article>span{display:inline-block;padding:3px 8px;border-radius:999px;color:var(--fp-accent);background:color-mix(in srgb,var(--fp-accent) 12%,transparent);font-size:10px;font-weight:700}.fp-board h3{margin:11px 0 8px;font-size:14px;line-height:1.4}.fp-board small{color:var(--fp-muted);font-size:11px}.fp-calendar header{display:flex;align-items:center;justify-content:space-between}.fp-calendar header div{display:flex;gap:7px}.fp-calendar-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:20px}.fp-calendar-grid>b{padding:8px;text-align:center;color:var(--fp-muted);font-size:11px}.fp-calendar-grid>button{min-height:78px;padding:8px;border:0;border-radius:12px;background:var(--fp-bg);color:var(--fp-text);text-align:left;cursor:pointer}.fp-calendar-grid button.today{outline:2px solid var(--fp-accent);background:var(--fp-card)}.fp-calendar-grid strong{font-size:13px}.fp-calendar-grid span{display:block;margin-top:7px;padding:3px;border-radius:4px;color:var(--fp-accent);background:color-mix(in srgb,var(--fp-accent) 13%,transparent);font-size:9px}.fp-settings{max-width:680px}.fp-settings p{color:var(--fp-muted);font-size:14px}.fp-settings>div{display:flex;gap:12px;margin:22px 0}.fp-settings>div span{width:34px;height:34px;border-radius:50%;box-shadow:0 0 0 3px var(--fp-card),0 0 0 4px var(--fp-line)}.fp-logout{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:11px 15px;background:#fbeaea;color:#a33434;font:inherit;font-weight:700;cursor:pointer}.fp-mobile-menu,.fp-mobile-nav{display:none}@media(max-width:900px){.fp-root{padding:0;display:block}.fp-sidebar{display:none}.fp-main{min-height:100vh}.fp-header,.fp-content{border-radius:0}.fp-content{padding:22px}.fp-mobile-menu{display:grid;width:42px;height:42px;place-items:center;border:0;border-radius:50%;background:var(--fp-bg);color:var(--fp-text)}.fp-mobile-nav{display:grid;position:fixed;inset:68px 14px auto;z-index:9;padding:10px;border-radius:20px;background:var(--fp-card);box-shadow:0 20px 45px #0003}.fp-mobile-nav button{display:flex;gap:12px;align-items:center;padding:13px;border-radius:12px;text-align:left}.fp-user b{display:none}.fp-stats{grid-template-columns:repeat(2,1fr)}.fp-layout{grid-template-columns:1fr}.fp-board{overflow:auto;grid-template-columns:repeat(3,minmax(245px,1fr));padding-bottom:8px}}@media(max-width:520px){.fp-header{padding:10px}.fp-search{min-width:0}.fp-head-actions{gap:5px}.fp-head-actions>button:not(.fp-user){width:37px;height:37px}.fp-notification{display:none}.fp-content{padding:18px}.fp-title{align-items:start;flex-direction:column}.fp-title h1{font-size:29px}.fp-stats{grid-template-columns:1fr}.fp-stat{min-height:125px}.fp-stat strong{font-size:35px}.fp-calendar-grid>button{min-height:52px}.fp-calendar-grid span{display:none}}
`;
