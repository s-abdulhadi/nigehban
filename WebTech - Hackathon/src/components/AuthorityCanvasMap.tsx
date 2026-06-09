import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export const AuthorityCanvasMap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { lowBandwidthMode } = useApp();

  const pts = [
    { x: 0.4, y: 0.4, col: 'rgba(239,68,68,', label: 'P1' },
    { x: 0.6, y: 0.3, col: 'rgba(245,158,11,', label: 'P2' },
    { x: 0.25, y: 0.65, col: 'rgba(239,68,68,', label: 'P3' },
    { x: 0.7, y: 0.6, col: 'rgba(245,158,11,', label: 'P4' },
    { x: 0.5, y: 0.75, col: 'rgba(34,197,94,', label: 'OK' },
    { x: 0.15, y: 0.3, col: 'rgba(34,197,94,', label: 'OK' }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || 500);
    let height = (canvas.height = 340);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const parentWidth = entry.contentRect.width;
        if (parentWidth > 0) {
          width = canvas.width = parentWidth;
          height = canvas.height = 340;
        }
      }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Background
      ctx.fillStyle = '#0d1e30';
      ctx.fillRect(0, 0, width, height);

      // Grid Lines
      ctx.strokeStyle = 'rgba(0,212,255,0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 35) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 35) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw active dispatch nodes
      pts.forEach((p) => {
        const sx = p.x * width;
        const sy = p.y * height;

        if (!lowBandwidthMode) {
          const pulse = 0.1 + 0.06 * Math.sin(Date.now() * 0.002 + sx);
          const radius = 45 * (1 + pulse);
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
          g.addColorStop(0, p.col + '0.5)');
          g.addColorStop(1, p.col + '0)');

          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }

        // Dot
        ctx.beginPath();
        ctx.arc(sx, sy, 7, 0, Math.PI * 2);
        ctx.fillStyle = p.col + '1)';
        ctx.fill();

        // Label
        ctx.fillStyle = '#e8f0f8';
        ctx.font = '600 8px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, sx, sy + 3);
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

  return <canvas ref={canvasRef} id="dash-canvas" className="w-full h-[340px] block" />;
};
