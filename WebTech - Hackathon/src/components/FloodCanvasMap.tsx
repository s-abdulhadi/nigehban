import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export const FloodCanvasMap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { lowBandwidthMode } = useApp();

  const floodZones = [
    { name: 'Gulistan-e-Johar', risk: 83, x: 0.45, y: 0.35, r: 90 },
    { name: 'Korangi Town', risk: 91, x: 0.7, y: 0.55, r: 100 },
    { name: 'Lyari Riverbed', risk: 75, x: 0.25, y: 0.6, r: 80 },
    { name: 'DHA Phase 8', risk: 52, x: 0.75, y: 0.28, r: 65 },
    { name: 'North Nazimabad', risk: 68, x: 0.3, y: 0.25, r: 70 }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || 500);
    let height = (canvas.height = 360);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const parentWidth = entry.contentRect.width;
        if (parentWidth > 0) {
          width = canvas.width = parentWidth;
          height = canvas.height = 360;
        }
      }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const riskColor = (r: number) => {
      if (r >= 80) return 'rgba(239,68,68,'; // Critical Red
      if (r >= 65) return 'rgba(245,158,11,'; // High Warning Orange
      return 'rgba(34,197,94,';              // Moderate Success Green
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Background
      ctx.fillStyle = '#0a1825';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = 'rgba(0,212,255,0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw Glowing Areas
      floodZones.forEach((z) => {
        const sx = z.x * width;
        const sy = z.y * height;
        const col = riskColor(z.risk);

        if (!lowBandwidthMode) {
          const p = 0.1 + 0.07 * Math.sin(Date.now() * 0.0015 + sx);
          const radius = z.r * (1 + p);
          
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
          g.addColorStop(0, col + '0.7)');
          g.addColorStop(0.5, col + '0.3)');
          g.addColorStop(1, col + '0)');

          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }

        // Center solid dot
        ctx.beginPath();
        ctx.arc(sx, sy, 12, 0, Math.PI * 2);
        ctx.fillStyle = col + '1)';
        ctx.fill();

        // Percentage label in center
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 8px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(z.risk + '%', sx, sy + 3);
      });

      if (!lowBandwidthMode) {
        animationId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationId);
    };
  }, [lowBandwidthMode]);

  return <canvas ref={canvasRef} id="flood-canvas" className="w-full h-[360px] block" />;
};
