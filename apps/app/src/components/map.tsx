import { useEffect, useRef } from "react";
import L from "leaflet";
import { t } from "@/lib/i18n";

export type Pin = { key: string; lat: number; lon: number; name: string; star?: boolean };
export type View = { lat: number; lon: number; zoom: number };
export type Bounds = { south: number; west: number; north: number; east: number };

/** Real map: OpenStreetMap tiles with Leaflet. */
export default function ClinicMap({ pins, view, me, selected, onMove, onSelect }: {
  pins: Pin[]; view: View; me: { lat: number; lon: number } | null; selected: string | null; onMove: (b: Bounds) => void; onSelect: (key: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const meLayer = useRef<L.LayerGroup | null>(null);
  const cb = useRef({ onMove, onSelect });
  cb.current = { onMove, onSelect };

  useEffect(() => {
    const m = L.map(box.current!, { zoomControl: false, minZoom: 6, maxZoom: 18, preferCanvas: true, maxBounds: [[32, 123], [39.5, 133]] });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
    L.control.zoom({ position: "bottomright" }).addTo(m);
    m.attributionControl.setPrefix(false);
    layer.current = L.layerGroup().addTo(m);
    meLayer.current = L.layerGroup().addTo(m);
    const report = () => { const b = m.getBounds(); cb.current.onMove({ south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() }); };
    m.on("moveend", report);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current!);
    return () => { ro.disconnect(); m.off("moveend", report); m.remove(); map.current = null; };
  }, []);

  useEffect(() => { map.current?.setView([view.lat, view.lon], view.zoom, { animate: false }); }, [view]);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    for (const p of pins) {
      const on = p.key === selected;
      L.circleMarker([p.lat, p.lon], { radius: on ? 11 : p.star ? 9 : 6.5, color: "#fff", weight: 2, fillColor: on ? "#c81e1e" : p.star ? "#0048b4" : "#037f8c", fillOpacity: 1 })
        .bindTooltip(p.name, { direction: "top", offset: [0, -6] })
        .on("click", () => cb.current.onSelect(p.key))
        .addTo(g);
    }
  }, [pins, selected]);

  useEffect(() => {
    meLayer.current?.clearLayers();
    if (!me || !meLayer.current) return;
    L.circleMarker([me.lat, me.lon], { radius: 18, stroke: false, fillColor: "#2563eb", fillOpacity: 0.2, interactive: false }).addTo(meLayer.current);
    L.circleMarker([me.lat, me.lon], { radius: 7, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1, interactive: false }).addTo(meLayer.current);
  }, [me]);

  return <div ref={box} role="region" aria-label={t("Map of clinics")} className="size-full" />;
}
