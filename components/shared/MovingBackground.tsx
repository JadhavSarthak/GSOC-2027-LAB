"use client";

import React, { useEffect, useRef } from "react";

type Vec3 = [number, number, number];
type Edge = [number, number];

const CUBE_VERTS: Vec3[] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];

const CUBE_EDGES: Edge[] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

const OCTA_VERTS: Vec3[] = [
  [0, -1.35, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, 1.35, 0],
];

const OCTA_EDGES: Edge[] = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1],
];

const TETRA_VERTS: Vec3[] = [
  [0, -1.2, 0],
  [1.05, 0.7, 0.6],
  [-1.05, 0.7, 0.6],
  [0, 0.7, -1.1],
];

const TETRA_EDGES: Edge[] = [
  [0, 1], [0, 2], [0, 3],
  [1, 2], [2, 3], [3, 1],
];

interface FloatingShape {
  x: number;
  y: number;
  z: number;
  size: number;
  rx: number;
  ry: number;
  vrx: number;
  vry: number;
  vx: number;
  vy: number;
  kind: "cube" | "octa" | "tetra";
  accent: boolean;
}

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  accent: boolean;
}

interface PulseRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  speed: number;
}

export function MovingBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // 1. 3D Wireframe Polyhedra (cubes, octahedra, tetrahedra)
    const kinds: FloatingShape["kind"][] = ["octa", "cube", "tetra"];
    const shapes: FloatingShape[] = Array.from({ length: 22 }, (_, i) => ({
      x: (Math.random() - 0.5) * width * 1.15,
      y: (Math.random() - 0.5) * height * 1.15,
      z: 200 + Math.random() * 500,
      size: 20 + Math.random() * 36,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 0.011,
      vry: (Math.random() - 0.5) * 0.013,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      kind: kinds[i % kinds.length],
      accent: i % 3 === 0,
    }));

    // 2. Constellation / Neural Mesh Nodes
    const nodes: MeshNode[] = Array.from({ length: 36 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: i % 4 === 0 ? 2.4 : 1.6,
      accent: i % 4 === 0,
    }));

    // 3. Expanding Radar / Orbital Pulse Rings
    const rings: PulseRing[] = [
      { x: width * 0.82, y: height * 0.24, r: 10, maxR: 150, speed: 0.55 },
      { x: width * 0.16, y: height * 0.76, r: 75, maxR: 140, speed: 0.45 },
    ];

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / width - 0.5) * 2;
      mouseY = (e.clientY / height - 0.5) * 2;
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;

    const project = (
      v: Vec3,
      shape: FloatingShape,
      parallaxX: number,
      parallaxY: number
    ): [number, number] => {
      const cosX = Math.cos(shape.rx);
      const sinX = Math.sin(shape.rx);
      const cosY = Math.cos(shape.ry);
      const sinY = Math.sin(shape.ry);

      const x1 = v[0] * cosY - v[2] * sinY;
      const z1 = v[0] * sinY + v[2] * cosY;
      const y2 = v[1] * cosX - z1 * sinX;
      const z2 = v[1] * sinX + z1 * cosX;

      const fov = 420;
      const dist = shape.z + z2 * shape.size;
      const scale = fov / Math.max(80, dist);

      const px = width / 2 + (shape.x + x1 * shape.size - parallaxX * 55) * scale;
      const py = height / 2 + (shape.y + y2 * shape.size - parallaxY * 55) * scale;
      return [px, py];
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const accentColor = isDark ? "rgba(255, 122, 26, 0.38)" : "rgba(255, 107, 0, 0.34)";
      const neutralColor = isDark ? "rgba(180, 180, 180, 0.22)" : "rgba(17, 17, 17, 0.16)";
      const linkColor = isDark ? "rgba(255, 122, 26, 0.12)" : "rgba(17, 17, 17, 0.08)";

      targetX += (mouseX - targetX) * 0.06;
      targetY += (mouseY - targetY) * 0.06;

      // A. Draw expanding radar / orbital pulse rings
      for (const ring of rings) {
        if (!reducedMotion) {
          ring.r += ring.speed;
          if (ring.r > ring.maxR) ring.r = 8;
        }
        const alpha = (1 - ring.r / ring.maxR) * 0.28;
        ctx.strokeStyle = isDark
          ? `rgba(255, 122, 26, ${alpha})`
          : `rgba(255, 107, 0, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(
          ring.x - targetX * 18,
          ring.y - targetY * 18,
          ring.r,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // B. Draw constellation mesh nodes & connecting lines
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        const nx = n.x - targetX * 12;
        const ny = n.y - targetY * 12;

        ctx.fillStyle = n.accent ? accentColor : neutralColor;
        ctx.fillRect(nx - n.r / 2, ny - n.r / 2, n.r, n.r);

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const mx = m.x - targetX * 12;
          const my = m.y - targetY * 12;
          const dx = nx - mx;
          const dy = ny - my;
          const distSq = dx * dx + dy * dy;
          if (distSq < 19000) {
            ctx.strokeStyle = linkColor;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(nx, ny);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }
      }

      // C. Draw 3D wireframe polyhedra
      for (const s of shapes) {
        if (!reducedMotion) {
          s.rx += s.vrx;
          s.ry += s.vry;
          s.x += s.vx;
          s.y += s.vy;

          const boundX = width * 0.65;
          const boundY = height * 0.65;
          if (s.x > boundX) s.x = -boundX;
          if (s.x < -boundX) s.x = boundX;
          if (s.y > boundY) s.y = -boundY;
          if (s.y < -boundY) s.y = boundY;
        }

        const verts =
          s.kind === "cube"
            ? CUBE_VERTS
            : s.kind === "octa"
            ? OCTA_VERTS
            : TETRA_VERTS;
        const edges =
          s.kind === "cube"
            ? CUBE_EDGES
            : s.kind === "octa"
            ? OCTA_EDGES
            : TETRA_EDGES;
        const projected = verts.map((v) => project(v, s, targetX, targetY));

        ctx.strokeStyle = s.accent ? accentColor : neutralColor;
        ctx.lineWidth = s.accent ? 1.4 : 1;
        ctx.beginPath();
        for (const [a, b] of edges) {
          ctx.moveTo(projected[a][0], projected[a][1]);
          ctx.lineTo(projected[b][0], projected[b][1]);
        }
        ctx.stroke();

        if (s.accent) {
          ctx.fillStyle = accentColor;
          for (const [px, py] of projected) {
            ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. Drifting technical dot-grid */}
      <div
        className="absolute -inset-[64px] animate-bg-drift opacity-35 dark:opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(var(--border-control) 1.1px, transparent 1.1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* 2. Sweeping diagonal grid lines */}
      <div
        className="absolute -inset-[120px] animate-bg-sweep opacity-[0.05] dark:opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(120deg, var(--primary) 0px, var(--primary) 1px, transparent 1px, transparent 140px)",
        }}
      />

      {/* 3. Horizontal HUD scanline */}
      <div className="absolute left-0 right-0 h-[1px] bg-[var(--primary)]/40 animate-scanline" />

      {/* 4. Interactive 3D wireframe polyhedra + constellation mesh + radar rings */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
