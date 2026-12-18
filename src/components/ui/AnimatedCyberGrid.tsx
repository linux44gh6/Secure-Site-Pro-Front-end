"use client";

import React, { useEffect, useRef } from "react";
import { useApp } from "@/components/providers/AppProvider";

interface GridBeam {
  axis: "h" | "v";
  trackIndex: number;
  pos: number;
  speed: number;
  length: number;
  color: string;
}

interface GlowingCell {
  col: number;
  row: number;
  phase: number;
  speed: number;
  maxAlpha: number;
  color: string;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const GRID_SIZE = 40;

export function AnimatedCyberGrid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Smoothly lerped cursor coordinates for buttery fluid glow
    const mouse = {
      targetX: -1000,
      targetY: -1000,
      x: -1000,
      y: -1000,
      active: false,
    };

    const palette =
      theme === "dark"
        ? ["#3b82f6", "#22d3ee", "#10b981", "#60a5fa"]
        : ["#2563eb", "#0891b2", "#059669", "#3b82f6"];

    let beams: GridBeam[] = [];
    let cells: GlowingCell[] = [];
    let waves: Shockwave[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(width / GRID_SIZE);
      const rows = Math.ceil(height / GRID_SIZE);

      beams = Array.from({ length: 18 }, (_, i) => {
        const axis: "h" | "v" = i % 2 === 0 ? "h" : "v";
        const dir = Math.random() > 0.5 ? 1 : -1;
        return {
          axis,
          trackIndex: axis === "h" ? Math.floor(Math.random() * rows) : Math.floor(Math.random() * cols),
          pos: Math.random() * (axis === "h" ? width : height),
          speed: dir * (0.65 + Math.random() * 1.1),
          length: 100 + Math.random() * 150,
          color: palette[i % palette.length],
        };
      });

      cells = Array.from({ length: 20 }, (_, i) => ({
        col: Math.floor(Math.random() * cols),
        row: Math.floor(Math.random() * rows),
        phase: Math.random() * Math.PI * 2,
        speed: 0.009 + Math.random() * 0.013,
        maxAlpha: theme === "dark" ? 0.08 : 0.055,
        color: palette[i % palette.length],
      }));
    };

    resize();

    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      if (!mouse.active) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
      mouse.active = true;
    };

    const onMouseLeave = () => {
      mouse.active = false;
    };

    const onClick = (e: MouseEvent) => {
      if (prefersReducedMotion) return;
      // Snap shockwave origin to nearest 40px grid intersection
      const snapX = Math.round(e.clientX / GRID_SIZE) * GRID_SIZE + 0.5;
      const snapY = Math.round(e.clientY / GRID_SIZE) * GRID_SIZE + 0.5;
      waves.push({
        x: snapX,
        y: snapY,
        radius: 6,
        maxRadius: 280,
        alpha: 0.55,
        color: theme === "dark" ? "#22d3ee" : "#2563eb",
      });
      if (waves.length > 5) waves.shift();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("click", onClick, { passive: true });

    let rafId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate cursor position
      mouse.x += (mouse.targetX - mouse.x) * 0.14;
      mouse.y += (mouse.targetY - mouse.y) * 0.14;

      const cols = Math.ceil(width / GRID_SIZE);
      const rows = Math.ceil(height / GRID_SIZE);

      // 1. Crisp 40px x 40px architectural cyber grid
      ctx.strokeStyle =
        theme === "dark" ? "rgba(59, 130, 246, 0.085)" : "rgba(37, 99, 235, 0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += GRID_SIZE) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += GRID_SIZE) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // 2. Subtle breathing 40px grid cells
      for (const cell of cells) {
        if (!prefersReducedMotion) {
          cell.phase += cell.speed;
          if (cell.phase > Math.PI * 2) {
            cell.phase = 0;
            cell.col = Math.floor(Math.random() * cols);
            cell.row = Math.floor(Math.random() * rows);
          }
        }
        const alpha = Math.sin(cell.phase) * cell.maxAlpha;
        if (alpha > 0.004) {
          ctx.fillStyle = cell.color;
          ctx.globalAlpha = alpha;
          ctx.fillRect(cell.col * GRID_SIZE + 1, cell.row * GRID_SIZE + 1, GRID_SIZE - 1, GRID_SIZE - 1);
        }
      }
      ctx.globalAlpha = 1;

      // 3. Traveling data beams strictly along 40px tracks + intersection micro-sparks
      if (!prefersReducedMotion) {
        for (const beam of beams) {
          beam.pos += beam.speed;

          if (beam.axis === "h") {
            const y = beam.trackIndex * GRID_SIZE + 0.5;
            if (beam.speed > 0 && beam.pos - beam.length > width) {
              beam.pos = -beam.length;
              beam.trackIndex = Math.floor(Math.random() * rows);
            } else if (beam.speed < 0 && beam.pos + beam.length < 0) {
              beam.pos = width + beam.length;
              beam.trackIndex = Math.floor(Math.random() * rows);
            }

            const startX = beam.speed > 0 ? beam.pos - beam.length : beam.pos + beam.length;
            const endX = beam.pos;
            const grad = ctx.createLinearGradient(startX, y, endX, y);
            grad.addColorStop(0, "transparent");
            grad.addColorStop(0.75, beam.color + "55");
            grad.addColorStop(1, beam.color);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
            ctx.stroke();

            // Glowing packet head
            ctx.fillStyle = beam.color;
            ctx.beginPath();
            ctx.arc(endX, y, 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Micro-spark when passing a 40px grid intersection
            const mod = Math.abs(endX % GRID_SIZE);
            if (mod < 3 || mod > GRID_SIZE - 3) {
              const snapX = Math.round(endX / GRID_SIZE) * GRID_SIZE + 0.5;
              ctx.strokeStyle = beam.color + "aa";
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(snapX - 4, y);
              ctx.lineTo(snapX + 4, y);
              ctx.moveTo(snapX, y - 4);
              ctx.lineTo(snapX, y + 4);
              ctx.stroke();
            }
          } else {
            const x = beam.trackIndex * GRID_SIZE + 0.5;
            if (beam.speed > 0 && beam.pos - beam.length > height) {
              beam.pos = -beam.length;
              beam.trackIndex = Math.floor(Math.random() * cols);
            } else if (beam.speed < 0 && beam.pos + beam.length < 0) {
              beam.pos = height + beam.length;
              beam.trackIndex = Math.floor(Math.random() * cols);
            }

            const startY = beam.speed > 0 ? beam.pos - beam.length : beam.pos + beam.length;
            const endY = beam.pos;
            const grad = ctx.createLinearGradient(x, startY, x, endY);
            grad.addColorStop(0, "transparent");
            grad.addColorStop(0.75, beam.color + "55");
            grad.addColorStop(1, beam.color);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x, startY);
            ctx.lineTo(x, endY);
            ctx.stroke();

            ctx.fillStyle = beam.color;
            ctx.beginPath();
            ctx.arc(x, endY, 2.2, 0, Math.PI * 2);
            ctx.fill();

            const mod = Math.abs(endY % GRID_SIZE);
            if (mod < 3 || mod > GRID_SIZE - 3) {
              const snapY = Math.round(endY / GRID_SIZE) * GRID_SIZE + 0.5;
              ctx.strokeStyle = beam.color + "aa";
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(x - 4, snapY);
              ctx.lineTo(x + 4, snapY);
              ctx.moveTo(x, snapY - 4);
              ctx.lineTo(x, snapY + 4);
              ctx.stroke();
            }
          }
        }
      }

      // 4. Click-triggered expanding radar shockwaves along grid intersections
      waves = waves.filter((w) => w.alpha > 0.01);
      for (const w of waves) {
        w.radius += 4.2;
        w.alpha = Math.max(0, 0.55 * (1 - w.radius / w.maxRadius));

        ctx.strokeStyle = w.color;
        ctx.globalAlpha = w.alpha;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Highlight grid intersections touched by the wave front
        const minCol = Math.max(0, Math.floor((w.x - w.radius - 10) / GRID_SIZE));
        const maxCol = Math.min(cols, Math.ceil((w.x + w.radius + 10) / GRID_SIZE));
        const minRow = Math.max(0, Math.floor((w.y - w.radius - 10) / GRID_SIZE));
        const maxRow = Math.min(rows, Math.ceil((w.y + w.radius + 10) / GRID_SIZE));
        ctx.fillStyle = w.color;
        for (let c = minCol; c <= maxCol; c++) {
          for (let r = minRow; r <= maxRow; r++) {
            const gx = c * GRID_SIZE + 0.5;
            const gy = r * GRID_SIZE + 0.5;
            const dist = Math.hypot(gx - w.x, gy - w.y);
            if (Math.abs(dist - w.radius) < 12) {
              ctx.beginPath();
              ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // 5. Smooth cursor spotlight + active grid row/col guide + precision '+' crosshair + SOC HUD coords
      if (mouse.active) {
        const radius = 220;
        const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, radius);
        glow.addColorStop(0, theme === "dark" ? "rgba(34, 211, 238, 0.16)" : "rgba(37, 99, 235, 0.10)");
        glow.addColorStop(0.5, theme === "dark" ? "rgba(59, 130, 246, 0.05)" : "rgba(59, 130, 246, 0.03)");
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.fillRect(mouse.x - radius, mouse.y - radius, radius * 2, radius * 2);

        const snapCol = Math.round(mouse.x / GRID_SIZE);
        const snapRow = Math.round(mouse.y / GRID_SIZE);
        const snapX = snapCol * GRID_SIZE + 0.5;
        const snapY = snapRow * GRID_SIZE + 0.5;

        const hGrad = ctx.createLinearGradient(snapX - radius, snapY, snapX + radius, snapY);
        hGrad.addColorStop(0, "transparent");
        hGrad.addColorStop(0.5, theme === "dark" ? "rgba(34, 211, 238, 0.35)" : "rgba(37, 99, 235, 0.25)");
        hGrad.addColorStop(1, "transparent");
        ctx.strokeStyle = hGrad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(snapX - radius, snapY);
        ctx.lineTo(snapX + radius, snapY);
        ctx.stroke();

        const vGrad = ctx.createLinearGradient(snapX, snapY - radius, snapX, snapY + radius);
        vGrad.addColorStop(0, "transparent");
        vGrad.addColorStop(0.5, theme === "dark" ? "rgba(34, 211, 238, 0.35)" : "rgba(37, 99, 235, 0.25)");
        vGrad.addColorStop(1, "transparent");
        ctx.strokeStyle = vGrad;
        ctx.beginPath();
        ctx.moveTo(snapX, snapY - radius);
        ctx.lineTo(snapX, snapY + radius);
        ctx.stroke();

        // Precision '+' crosshair on snapped grid node
        ctx.strokeStyle = theme === "dark" ? "rgba(34, 211, 238, 0.9)" : "rgba(37, 99, 235, 0.78)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(snapX - 6, snapY);
        ctx.lineTo(snapX + 6, snapY);
        ctx.moveTo(snapX, snapY - 6);
        ctx.lineTo(snapX, snapY + 6);
        ctx.stroke();

        // Ultra-subtle SOC HUD coordinate tag next to snapped grid intersection
        ctx.font = "600 9px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = theme === "dark" ? "rgba(34, 211, 238, 0.55)" : "rgba(37, 99, 235, 0.45)";
        ctx.fillText(
          `NODE ${String(snapCol).padStart(2, "0")}:${String(snapRow).padStart(2, "0")}`,
          snapX + 9,
          snapY - 7
        );

        // Illuminate surrounding 40px intersections
        const minCol = Math.max(0, Math.floor((mouse.x - radius) / GRID_SIZE));
        const maxCol = Math.min(cols, Math.ceil((mouse.x + radius) / GRID_SIZE));
        const minRow = Math.max(0, Math.floor((mouse.y - radius) / GRID_SIZE));
        const maxRow = Math.min(rows, Math.ceil((mouse.y + radius) / GRID_SIZE));

        for (let c = minCol; c <= maxCol; c++) {
          for (let r = minRow; r <= maxRow; r++) {
            const gx = c * GRID_SIZE + 0.5;
            const gy = r * GRID_SIZE + 0.5;
            const dist = Math.hypot(gx - mouse.x, gy - mouse.y);
            if (dist < radius) {
              const intensity = 1 - dist / radius;
              ctx.fillStyle =
                theme === "dark"
                  ? `rgba(34, 211, 238, ${intensity * 0.72})`
                  : `rgba(37, 99, 235, ${intensity * 0.55})`;
              ctx.beginPath();
              ctx.arc(gx, gy, 1.8 * intensity + 0.6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("click", onClick);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
