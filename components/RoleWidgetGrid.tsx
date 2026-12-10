"use client";

import { useMemo, type ReactNode } from "react";
import {
  DraggableWidgetGrid,
  type WidgetItem,
  type WidgetSize,
} from "@/components/ui/draggable-widget-grid";

export type RoleWidgetVariant = "default" | "hero" | "status-dark" | "compact";

export interface RoleWidget {
  id: string;
  size: WidgetSize;
  content: ReactNode;
  label?: string;
  variant?: RoleWidgetVariant;
}

const VARIANT_CLASS: Record<RoleWidgetVariant, string> = {
  default: "",
  hero: "is-hero geo-pattern",
  "status-dark": "is-status-dark",
  compact: "is-compact",
};

export default function RoleWidgetGrid({
  widgets,
  editable = true,
  maxColumns = 4,
  cellSize = 220,
  rowHeight,
  gap = 14,
  radius = 22,
}: {
  widgets: RoleWidget[];
  editable?: boolean;
  maxColumns?: number;
  cellSize?: number;
  rowHeight?: number;
  gap?: number;
  radius?: number;
}) {
  const items = useMemo<WidgetItem[]>(
    () => widgets.map(({ id, size, label }) => ({ id, size, label })),
    [widgets],
  );

  return (
    <DraggableWidgetGrid
      items={items}
      editable={editable}
      maxColumns={maxColumns}
      cellSize={cellSize}
      rowHeight={rowHeight}
      gap={gap}
      radius={radius}
      className="role-widget-grid"
      renderItem={(item) => {
        const widget = widgets.find((candidate) => candidate.id === item.id);
        const variantCls = widget?.variant ? VARIANT_CLASS[widget.variant] : "";
        return <div className={`role-widget-content ${variantCls}`}>{widget?.content}</div>;
      }}
    />
  );
}
