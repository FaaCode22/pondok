"use client";

import type { ReactNode } from "react";

export default function GlassyRoleDashboard({
  children,
}: {
  workspaceName?: string;
  title?: string;
  description?: string;
  children: ReactNode;
  navItems?: { href: string; label: string }[];
}) {
  return <>{children}</>;
}
