import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export const HeroCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { lowBandwidthMode } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.offsetHeight || 600);

    // Set up ResizeObserver to prevent visual distortion
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const parentWidth = entry.contentRect.width;
        const parentHeight = entry.contentRect.height;
        if (parentWidth > 0 && parentHeight > 0) {
          width = canvas.width = parentWidth;
          height = canvas.height = parentHeight;
        }
      }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    // Grid nodes particle pool
    const nodes: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      pulse: number;
    }> = [];

    for (let i = 0; i < 60; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 1,
        pulse: Math.random() * Math.PI * 2
      });
    }

    // Glowing hazard hotspots
    const spots = [
      { x: width * 0.3, y: height * 0.4, r: 80, color: 'rgba(239, 68, 68,' },
      { x: width * 0.6, y: height * 0.35, r: 60, color: 'rgba(245, 158, 11,' },
      { x: width * 0.5, y: height * 0.6, r: 100, color: 'rgba(0, 212, 255,' },
      { x: width * 0.2, y: height * 0.65, r: 50, color: 'rgba(239, 68, 68,' },
      { x: width * 0.75, y: height * 0.7, r: 70, color: 'rgba(245, 158, 11,' }
    ];

    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Low Bandwidth Mode Minimal Drawing
      if (lowBandwidthMode) {
        ctx.fillStyle = '#07111F';
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.02)';
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 100) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y < height; y += 100) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        return;
      }

      // Draw standard animated background grid
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw Hotspot Glowing Gradients
      spots.forEach((s) => {
        const pulse = 0.08 + 0.05 * Math.sin(frame * 0.02 + s.x);
        const radius = s.r * (1 + pulse * 3);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, radius);
        g.addColorStop(0, s.color + (pulse * 2).toFixed(2) + ')');
        g.addColorStop(1, s.color + '0)');
        ctx.beginPath();
        ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });

      // Draw Network Node Connections
      nodes.forEach((a, i) => {
        nodes.forEach((b, j) => {
          if (j <= i) return;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 120) {
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.06 * (1 - d / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        });
      });

      // Draw Nodes and Update Positions
      nodes.forEach((n) => {
        n.pulse += 0.04;
        const glow = 0.6 + 0.4 * Math.sin(n.pulse);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 255, ${glow * 0.7})`;
        ctx.fill();

        // Move
        n.x += n.vx;
        n.y += n.vy;

        // Bounce boundaries
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      });

      frame++;
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationId);
    };
  }, [lowBandwidthMode]);

  return <canvas ref={canvasRef} id="city-canvas" className="w-full h-full block" />;
};
