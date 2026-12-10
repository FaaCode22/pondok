"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronRight, KeyRound, LogOut, Moon, Search, Sun, X } from "lucide-react";
import { NavIkon } from "./NavLinks";
import "@fontsource-variable/manrope";

export interface ShellLink {
  href: string;
  label: string;
  icon: string;
  badge?: number;
}

const PONDOK_BG = "/images/pondok-bg.jpg";

function isLinkActive(pathname: string, href: string, index: number) {
  const base = href.split("#")[0];
  if (href.includes("#")) return false;
  if (index === 0) return pathname === base;
  return pathname === base || pathname.startsWith(base + "/");
}

function promptForPath(pathname: string, links: ShellLink[]) {
  const found = links.find((l, i) => isLinkActive(pathname, l.href, i));
  if (!found) return "Cari menu atau halaman pondok.";
  const label = found.label.toLowerCase();
  if (label.includes("beranda") || label.includes("anak")) return "Tampilkan ringkasan hari ini.";
  if (label.includes("santri")) return "Kelola dan cari data santri.";
  if (label.includes("izin") || label.includes("persetujuan")) return "Tinjau pengajuan dan status izin.";
  if (label.includes("ujian")) return "Lihat jadwal pekan ujian pondok.";
  if (label.includes("pengguna")) return "Kelola akun dan hak akses pengguna.";
  if (label.includes("uang") || label.includes("keuangan")) return "Pantau saldo dan arus uang saku.";
  if (label.includes("transaksi")) return "Filter dan periksa riwayat transaksi.";
  if (label.includes("notifikasi")) return "Baca pemberitahuan terbaru.";
  return `Buka ${found.label}.`;
}

function Dock({
  links,
  side = false,
  className = "",
}: {
  links: ShellLink[];
  side?: boolean;
  className?: string;
}) {
  const pathname = usePathname() || "";
  const navRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = navRef.current;
    const indicator = markerRef.current;
    if (!container || !indicator) return;
    const adjust = () => {
      const current = container.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) {
        indicator.dataset.ready = "false";
        return;
      }
      indicator.style.width = `${current.offsetWidth}px`;
      indicator.style.height = `${current.offsetHeight}px`;
      indicator.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
      indicator.dataset.ready = "true";
    };
    const observer = new ResizeObserver(adjust);
    observer.observe(container);
    container.querySelectorAll("a").forEach((link) => observer.observe(link));
    adjust();
    return () => observer.disconnect();
  }, [pathname, links]);

  return (
    <nav
      ref={navRef}
      className={`${side ? "gd-dock gd-dock-side" : "gd-dock gd-dock-bottom"} ${className}`.trim()}
      aria-label={side ? "Menu samping" : "Menu utama"}
    >
      <span ref={markerRef} className="gd-dock-indicator" aria-hidden="true" />
      {links.map((l, i) => {
        const active = isLinkActive(pathname, l.href, i);
        return (
          <Link
            key={l.href + l.label}
            href={l.href}
            aria-label={l.label}
            aria-current={active ? "page" : undefined}
          >
            <span className="gd-dock-ico">
              <NavIkon name={l.icon} />
            </span>
            {!side && <span className="gd-dock-text">{l.label}</span>}
            {!side && <span className="gd-dock-short">{l.label}</span>}
            {l.badge ? <span className="gd-dock-badge">{l.badge}</span> : null}
            {side && (
              <span className="gd-dock-tip" aria-hidden="true">
                {l.label}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function QuickSearchDialog({
  links,
  onClose,
}: {
  links: ShellLink[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const labelId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    dialog?.querySelector("input")?.focus();
  }, []);

  const allItems: ShellLink[] = [
    ...links,
    { href: "/akun", label: "Ubah password", icon: "akun" },
  ];
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = allItems.filter((item) =>
    terms.every((t) => `${item.label} ${item.href}`.toLowerCase().includes(t)),
  );

  return (
    <dialog
      className="gd-dialog"
      ref={dialogRef}
      aria-labelledby={labelId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <section className="gd-dialog-inner">
        <header>
          <h2 id={labelId}>Navigasi Cepat</h2>
          <button
            type="button"
            className="gd-icon-button"
            aria-label="Tutup"
            onClick={() => dialogRef.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </header>
        <label className="gd-search gd-command-input">
          <Search aria-hidden="true" />
          <input
            type="search"
            aria-label="Cari halaman"
            placeholder="Cari menu atau halaman..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="gd-quick-list">
          {results.map((item) => (
            <button
              key={item.href + item.label}
              type="button"
              onClick={() => {
                onClose();
                router.push(item.href);
              }}
            >
              <span className="gd-quick-ico" aria-hidden="true">
                <NavIkon name={item.icon} />
              </span>
              <div>
                <strong>{item.label}</strong>
                <small>{item.href}</small>
              </div>
              <ChevronRight aria-hidden="true" />
            </button>
          ))}
          {results.length === 0 && (
            <p className="gd-empty" role="status">
              Menu tidak ditemukan.
            </p>
          )}
        </div>
      </section>
    </dialog>
  );
}

export default function GlassyShell({
  roleLabel,
  links,
  mobileLinks,
  mobileBellHref,
  mobileBellBadge = 0,
  logoutAction,
  children,
}: {
  roleLabel: string;
  links: ShellLink[];
  mobileLinks?: ShellLink[];
  mobileBellHref?: string;
  mobileBellBadge?: number;
  logoutAction: () => Promise<void>;
  children: ReactNode;
}) {
  const pathname = usePathname() || "";
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [searchOpen, setSearchOpen] = useState(false);

  const bottomMobileLinks =
    mobileLinks || [...links.slice(0, 3), { href: "/akun", label: "Akun", icon: "akun" }];

  return (
    <div
      className="gd-app gd-shell-app"
      data-theme={theme}
      style={{ "--gd-panel-frost": "14px" } as CSSProperties}
    >
      <img
        className="gd-background"
        src={PONDOK_BG}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
      />
      <div className="gd-surround">
        <header className="gd-top">
          <div className="gd-brand">
            <span className="gd-logo" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" />
            </span>
            <div>
              <strong>PONDOK PESANTREN UNIQ MAMA GHUFRON</strong>
              <small>{roleLabel}</small>
            </div>
          </div>

          <button
            type="button"
            className="gd-ask"
            aria-label="Cari menu"
            onClick={() => setSearchOpen(true)}
          >
            <span className="gd-orb" aria-hidden="true" />
            <span className="gd-prompt" key={pathname}>
              {promptForPath(pathname, links)}
            </span>
            <Search aria-hidden="true" className="gd-ask-search" />
          </button>

          <div className="gd-top-actions">
            <button
              type="button"
              className="gd-icon-button"
              title={theme === "light" ? "Mode gelap" : "Mode terang"}
              aria-label={theme === "light" ? "Mode gelap" : "Mode terang"}
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            </button>

            {mobileBellHref && (
              <Link
                href={mobileBellHref}
                className="gd-icon-button gd-notices"
                title="Notifikasi"
                aria-label="Notifikasi"
              >
                <Bell aria-hidden="true" />
                {mobileBellBadge > 0 && <i aria-hidden="true" />}
              </Link>
            )}

            <Link
              href="/akun"
              className="gd-icon-button"
              title="Ubah password"
              aria-label="Ubah password"
            >
              <KeyRound aria-hidden="true" />
            </Link>

            <form action={logoutAction} style={{ margin: 0 }}>
              <button
                type="submit"
                className="gd-icon-button"
                title="Keluar"
                aria-label="Keluar"
              >
                <LogOut aria-hidden="true" />
              </button>
            </form>
          </div>
        </header>

        <div className="gd-stage-wrap">
          <Dock links={links} side />
          <main className="gd-stage">
            <div className="gd-stage-scroll">
              <div className="wrap">{children}</div>
            </div>
          </main>
          <Dock links={bottomMobileLinks} className="gd-dock-mobile-only" />
        </div>
      </div>

      {searchOpen && (
        <QuickSearchDialog links={links} onClose={() => setSearchOpen(false)} />
      )}
    </div>
  );
}
