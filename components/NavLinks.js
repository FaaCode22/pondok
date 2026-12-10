"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "motion/react";

const IKON = {
  beranda: (<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>),
  santri: (<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>),
  izin: (<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 15l2 2 4-4" /></>),
  pengguna: (<><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" /></>),
  ujian: (<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
  uang: (<><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 12h.01M18 12h.01" /></>),
  transaksi: (<><path d="M17 1l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 23l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></>),
  notif: (<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>),
  setuju: (<><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M8 12l2.7 2.7L16 9.5" /></>),
  laporan: (<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>),
  akun: (<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" /></>),
};

export function NavIkon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {IKON[name] || IKON.beranda}
    </svg>
  );
}

export default function NavLinks({ links, className = "menu", badgeClass = "pill", variant = "menu" }) {
  const path = usePathname() || "";

  if (variant === "side-dock") {
    return (
      <MotionConfig reducedMotion="user">
        <nav className="side-dock" aria-label="Menu utama">
          {links.map((l, i) => {
            const base = l.href.split("#")[0];
            const hasHash = l.href.includes("#");
            const aktif = hasHash
              ? false
              : i === 0
                ? path === base
                : path === base || path.startsWith(base + "/");
            return (
              <Link
                key={l.href + l.label}
                href={l.href}
                className={aktif ? "aktif" : ""}
                aria-label={l.label}
                aria-current={aktif ? "page" : undefined}
              >
                {aktif && (
                  <motion.span
                    layoutId="side-dock-active-pill"
                    className="side-dock-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                  />
                )}
                <span className="side-dock-ico"><NavIkon name={l.icon} /></span>
                {l.badge ? <span className="side-dock-badge">{l.badge}</span> : null}
                <span className="side-dock-tip" aria-hidden="true">{l.label}</span>
              </Link>
            );
          })}
        </nav>
      </MotionConfig>
    );
  }

  return (
    <nav className={className} aria-label="Menu utama">
      {links.map((l, i) => {
        const base = l.href.split("#")[0];
        const hasHash = l.href.includes("#");
        const aktif = hasHash
          ? false
          : i === 0
            ? path === base
            : path === base || path.startsWith(base + "/");
        return (
          <Link key={l.href + l.label} href={l.href} className={aktif ? "aktif" : ""} aria-current={aktif ? "page" : undefined}>
            <NavIkon name={l.icon} />
            <span>{l.label}</span>
            {l.badge ? <span className={badgeClass}>{l.badge}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
