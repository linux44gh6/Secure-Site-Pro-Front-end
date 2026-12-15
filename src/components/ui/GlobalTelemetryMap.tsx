"use client";

import React, { useEffect, useRef, useState } from "react";
import { Activity, Globe, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { LivePulseDot } from "@/components/ui/MotionWidgets";
import { useApp } from "@/components/providers/AppProvider";

interface NodePoint {
  id: string;
  city: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  latency: number;
  checksPerMin: number;
  threatsBlocked: number;
  status: "emerald" | "amber" | "cyan";
}

const NODES: NodePoint[] = [
  { id: "us-w", city: "Oregon", country: "United States", region: "US-West", lat: 45.5152, lng: -122.6784, latency: 64, checksPerMin: 1120, threatsBlocked: 19, status: "emerald" },
  { id: "us-e", city: "Virginia", country: "United States", region: "US-East", lat: 38.9072, lng: -77.0369, latency: 38, checksPerMin: 1480, threatsBlocked: 42, status: "emerald" },
  { id: "sa-e", city: "São Paulo", country: "Brazil", region: "SA-East", lat: -23.5505, lng: -46.6333, latency: 146, checksPerMin: 640, threatsBlocked: 11, status: "cyan" },
  { id: "eu-w", city: "Dublin", country: "Ireland", region: "EU-West", lat: 53.3498, lng: -6.2603, latency: 36, checksPerMin: 1290, threatsBlocked: 28, status: "emerald" },
  { id: "eu-c", city: "Frankfurt", country: "Germany", region: "EU-Central", lat: 50.1109, lng: 8.6821, latency: 41, checksPerMin: 1180, threatsBlocked: 34, status: "amber" },
  { id: "ap-bd", city: "Dhaka", country: "Bangladesh", region: "South Asia", lat: 23.8103, lng: 90.4125, latency: 52, checksPerMin: 890, threatsBlocked: 16, status: "emerald" },
  { id: "ap-sg", city: "Singapore", country: "Singapore", region: "Asia-Pacific", lat: 1.3521, lng: 103.8198, latency: 98, checksPerMin: 1040, threatsBlocked: 23, status: "emerald" },
  { id: "ap-jp", city: "Tokyo", country: "Japan", region: "AP-Northeast", lat: 35.6762, lng: 139.6503, latency: 114, checksPerMin: 910, threatsBlocked: 15, status: "cyan" },
];

const STREAM_POOL = [
  { type: "ok", text: "HTTP 200 OK · 112ms · novahealth.org", region: "Dublin, Ireland" },
  { type: "shield", text: "WAF Blocked SQLi Probe · shop.apexcommerce.io", region: "Virginia, USA" },
  { type: "ok", text: "SSL/TLS 1.3 Verified · 142d left · apexcommerce.io", region: "Dhaka, Bangladesh" },
  { type: "warn", text: "Latency Spike 642ms · app.finpulse.com", region: "Frankfurt, Germany" },
  { type: "ok", text: "JSON Schema Passed · POST /v2/checkout/intent", region: "Oregon, USA" },
  { type: "shield", text: "DNSSEC & DMARC Verified · cloudcraft.dev", region: "Singapore" },
  { type: "warn", text: "File Checksum Drift · luminastudio.design", region: "Tokyo, Japan" },
  { type: "ok", text: "Core Web Vitals LCP 1.3s · cloudcraft.dev", region: "São Paulo, Brazil" },
];

export function GlobalTelemetryMap() {
  const { theme } = useApp();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const tileLayerRef = useRef<import("leaflet").TileLayer | null>(null);

  const [selectedNode, setSelectedNode] = useState<NodePoint>(NODES[5]); // Dhaka default focus in bar
  const [liveRtt, setLiveRtt] = useState<number>(NODES[5].latency);
  const [events, setEvents] = useState(() =>
    STREAM_POOL.slice(0, 4).map((e, i) => ({ ...e, id: i, ts: "Just now" }))
  );

  // Initialize Leaflet interactive map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [22, 18],
        zoom: 2,
        minZoom: 2,
        maxZoom: 10,
        worldCopyJump: true,
        zoomControl: true,
      });

      const tileUrl =
        theme === "dark"
          ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

      const tileLayer = L.tileLayer(tileUrl, {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(map);

      tileLayerRef.current = tileLayer;
      mapInstanceRef.current = map;

      // Connecting telemetry routes between global probe hubs
      const routes: [number, number][][] = [
        [[45.5152, -122.6784], [38.9072, -77.0369]],
        [[38.9072, -77.0369], [53.3498, -6.2603]],
        [[38.9072, -77.0369], [-23.5505, -46.6333]],
        [[53.3498, -6.2603], [50.1109, 8.6821]],
        [[50.1109, 8.6821], [23.8103, 90.4125]],
        [[23.8103, 90.4125], [1.3521, 103.8198]],
        [[1.3521, 103.8198], [35.6762, 139.6503]],
      ];

      routes.forEach((coords) => {
        L.polyline(coords, {
          color: "#06b6d4",
          weight: 1.5,
          opacity: 0.45,
          dashArray: "5, 6",
        }).addTo(map);
      });

      // Add pulsing live node markers with direct city/country pill badges
      NODES.forEach((node) => {
        const dotColor =
          node.status === "amber" ? "#f59e0b" : node.status === "cyan" ? "#06b6d4" : "#10b981";

        const icon = L.divIcon({
          className: "custom-ssp-marker",
          html: `
            <div style="display:flex;align-items:center;gap:6px;transform:translate(-6px,-6px);white-space:nowrap;">
              <span style="position:relative;display:inline-flex;width:12px;height:12px;">
                <span style="position:absolute;inset:-4px;border-radius:9999px;background:${dotColor};opacity:0.35;animation:radarPing 2.2s infinite;"></span>
                <span style="position:relative;width:12px;height:12px;border-radius:9999px;background:${dotColor};border:2px solid #ffffff;box-shadow:0 0 10px ${dotColor};"></span>
              </span>
              <span style="background:rgba(12,20,39,0.88);color:#f8fafc;border:1px solid rgba(56,189,248,0.35);padding:1px 6px;border-radius:6px;font-size:10px;font-weight:600;backdrop-filter:blur(4px);box-shadow:0 2px 8px rgba(0,0,0,0.35);">
                ${node.city} · <span style="color:${dotColor};font-family:monospace;">${node.latency}ms</span>
              </span>
            </div>
          `,
          iconSize: [120, 20],
          iconAnchor: [6, 6],
        });

        const marker = L.marker([node.lat, node.lng], { icon }).addTo(map);
        marker.bindPopup(`
          <div style="min-width:170px;font-size:12px;line-height:1.5;">
            <div style="font-weight:700;font-size:13px;color:#38bdf8;">${node.city}, ${node.country}</div>
            <div style="color:#94a3b8;font-size:11px;margin-bottom:6px;">Region: ${node.region}</div>
            <div style="display:flex;justify-content:space-between;"><span>Avg Latency:</span><strong style="color:#10b981;">${node.latency} ms</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Checks/min:</span><strong>${node.checksPerMin.toLocaleString()}</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Threats Blocked:</span><strong style="color:#f59e0b;">${node.threatsBlocked}</strong></div>
          </div>
        `);

        marker.on("click", () => {
          setSelectedNode(node);
          setLiveRtt(node.latency);
          map.flyTo([node.lat, node.lng], 5, { duration: 1.1 });
        });
      });
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch map tile theme dynamically when user toggles light/dark mode
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const url =
      theme === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
    tileLayerRef.current.setUrl(url);
  }, [theme]);

  // Live streaming telemetry feed + subtle RTT jitter
  useEffect(() => {
    let counter = 4;
    const interval = setInterval(() => {
      const next = STREAM_POOL[counter % STREAM_POOL.length];
      counter += 1;
      const now = new Date();
      const timeStr = now.toTimeString().slice(0, 8);
      setEvents((prev) => [{ ...next, id: counter, ts: timeStr }, ...prev.slice(0, 4)]);
      setLiveRtt((prev) => Math.max(18, prev + Math.floor(Math.random() * 7) - 3));
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  const focusNode = (node: NodePoint) => {
    setSelectedNode(node);
    setLiveRtt(node.latency);
    mapInstanceRef.current?.flyTo([node.lat, node.lng], 5, { duration: 1.1 });
  };

  const resetView = () => {
    mapInstanceRef.current?.flyTo([22, 18], 2, { duration: 1.0 });
  };

  return (
    <div className="surface-card p-5 grid gap-5 lg:grid-cols-5 overflow-hidden">
      {/* Real Interactive Live World Map */}
      <div className="lg:col-span-3 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-500" />
            <h2 className="text-sm font-bold">Live Global Probe Network & Threat Map</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              <LivePulseDot color="emerald" /> 8 Live Regions
            </span>
            <button
              onClick={resetView}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1 text-[11px] text-slate-500 hover:text-blue-500"
              title="Reset world view"
            >
              <RotateCcw className="h-3 w-3" /> World
            </button>
          </div>
        </div>

        {/* Quick Country / Area Jump Pills */}
        <div className="flex flex-wrap gap-1.5">
          {NODES.map((n) => (
            <button
              key={n.id}
              onClick={() => focusNode(n)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border transition-colors ${
                selectedNode.id === n.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-slate-200 dark:border-slate-800 text-slate-500 hover:border-cyan-500/50 hover:text-cyan-400"
              }`}
            >
              {n.city}, {n.country === "United States" ? "USA" : n.country}
            </button>
          ))}
        </div>

        <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-72 sm:h-80" />

          {/* Selected Country / Node Live Telemetry Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/95 px-4 py-2 text-xs">
            <span className="font-semibold text-white">
              {selectedNode.city}, {selectedNode.country}{" "}
              <span className="text-slate-400 font-normal">({selectedNode.region})</span>
            </span>
            <span className="font-mono text-cyan-400">
              Live RTT: {liveRtt}ms · {selectedNode.checksPerMin.toLocaleString()} checks/min · {selectedNode.threatsBlocked} blocked
            </span>
          </div>
        </div>
      </div>

      {/* Live Streaming Telemetry Feed */}
      <div className="lg:col-span-2 flex flex-col justify-between space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-500" /> Live Telemetry Stream
          </h3>
          <span className="font-mono text-[10px] text-slate-400">AUTO-STREAMING</span>
        </div>

        <div className="space-y-2 flex-1">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="animate-fade-up rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-3.5 py-2.5 text-xs flex items-start justify-between gap-2"
            >
              <div className="flex items-start gap-2 min-w-0">
                {ev.type === "warn" ? (
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck
                    className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${
                      ev.type === "shield" ? "text-cyan-400" : "text-emerald-500"
                    }`}
                  />
                )}
                <div className="min-w-0">
                  <p className="font-medium truncate text-slate-800 dark:text-slate-200">{ev.text}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{ev.region}</p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-slate-500 shrink-0">{ev.ts}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
