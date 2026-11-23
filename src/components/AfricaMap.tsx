import { useEffect, useRef, useState } from "react";
import map from "@/data/africa-map.json";
import { Button } from "@/components/ui/button";
import type { MasteryBand } from "@/quiz/learnerMap";

type Props = {
  highlight?: Record<string, "target" | "correct" | "wrong">;
  onSelect?: ((code: string) => void) | undefined;
  disabled?: boolean | undefined;
  masteryBands?: Record<string, MasteryBand>;
  countryLabels?: Record<string, string>;
  onInspect?: (code: string) => void;
};

const MIN = 1, MAX = 8;

export function AfricaMap({ highlight = {}, onSelect, disabled, masteryBands, countryLabels, onInspect }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const drag = useRef<{ sx: number; sy: number; x: number; y: number; moved: boolean } | null>(null);

  const zoomAt = (next: number, px: number, py: number) => {
    const v = viewRef.current;
    const k = Math.min(MAX, Math.max(MIN, next));
    const r = k / v.k;
    const nextView = { k, x: px - (px - v.x) * r, y: py - (py - v.y) * r };
    viewRef.current = nextView;
    setView(nextView);
  };
  const toSvg = (cx: number, cy: number) => {
    const matrix = ref.current?.getScreenCTM();
    if (!matrix) return [0, 0];
    const point = new DOMPoint(cx, cy).matrixTransform(matrix.inverse());
    return [point.x, point.y];
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const [px = 0, py = 0] = toSvg(e.clientX, e.clientY);
      zoomAt(viewRef.current.k * Math.exp(-dy * 0.002), px, py);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const select = (code: string) => {
    if (drag.current?.moved) return;
    if (onInspect) { onInspect(code); return; }
    if (disabled) return;
    onSelect?.(code);
  };
  const cls = (code: string) => `country ${highlight[code] ?? ""} ${masteryBands ? `mastery-${masteryBands[code] ?? "unseen"}` : ""} ${onSelect && !disabled ? "clickable" : ""} ${onInspect ? "inspectable" : ""}`;
  const inspectProps = (code: string) => onInspect ? {
    role: "button", tabIndex: 0, "aria-label": countryLabels?.[code],
    onPointerEnter: () => { if (!drag.current) onInspect(code); },
    onFocus: () => onInspect(code),
    onKeyDown: (event: React.KeyboardEvent<SVGElement>) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onInspect(code); }
    },
  } : {};

  return (
    <div className="map-frame">
      <svg
        ref={ref}
        viewBox={`0 0 ${map.width} ${map.height}`}
        className="map-svg"
        role={onInspect ? "group" : "img"}
        aria-label={onInspect ? "Your learning map of Africa" : "Map of Africa"}
        onPointerDown={(e) => { drag.current = { sx: e.clientX, sy: e.clientY, x: view.x, y: view.y, moved: false }; }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || e.buttons === 0) return;
          const rect = ref.current?.getBoundingClientRect();
          if (!rect) return;
          const s = map.width / rect.width;
          const dx = (e.clientX - d.sx) * s, dy = (e.clientY - d.sy) * s;
          if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
          if (d.moved) setView((v) => ({ ...v, x: d.x + dx, y: d.y + dy }));
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {map.background.map((d, i) => <path key={i} d={d} className="country-bg" style={{ strokeWidth: 0.6 / view.k }} />)}
          {map.countries.map((c) => (
            <path key={c.code} d={c.d} className={cls(c.code)} style={{ strokeWidth: 0.6 / view.k }}
              {...inspectProps(c.code)} onClick={() => select(c.code)} />
          ))}
          {map.countries.filter((c) => c.small).map((c) => (
            <circle key={`h-${c.code}`} cx={c.cx} cy={c.cy} r={(onInspect ? 24 : 12) / Math.sqrt(view.k)}
              className={`hit-ring ${highlight[c.code] ?? ""} ${masteryBands ? `mastery-ring mastery-${masteryBands[c.code] ?? "unseen"}` : ""}`} style={{ strokeWidth: 1.2 / view.k }}
              {...inspectProps(c.code)} onClick={() => select(c.code)} />
          ))}
        </g>
      </svg>
      <div className="map-controls">
        <Button variant="outline" size="icon" title="Zoom in" aria-label="Zoom in" onClick={() => zoomAt(view.k * 1.6, map.width / 2, map.height / 2)}>+</Button>
        <Button variant="outline" size="icon" title="Zoom out" aria-label="Zoom out" onClick={() => zoomAt(view.k / 1.6, map.width / 2, map.height / 2)}>−</Button>
        <Button variant="outline" size="icon" title="Reset view" aria-label="Reset view" onClick={() => setView({ k: 1, x: 0, y: 0 })}>⟲</Button>
      </div>
    </div>
  );
}
