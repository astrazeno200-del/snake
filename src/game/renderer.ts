import {
  Vec2,
  Serpent,
  FoodOrb,
  PowerUpItem,
  Particle,
  FloatingText,
} from '../types';
import { ARENA_RADIUS } from './engine';
import { drawSerpentBody, drawSerpentHead } from './serpentArtist';

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;
  private width: number = 800;
  private height: number = 600;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  public clear(): void {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  public render(
    cameraPos: Vec2,
    zoom: number,
    serpents: Serpent[],
    foodOrbs: FoodOrb[],
    powerUps: PowerUpItem[],
    particles: Particle[],
    floatingTexts: FloatingText[],
    time: number
  ): void {
    const ctx = this.ctx;
    const cx = this.width / 2;
    const cy = this.height / 2;

    ctx.save();
    // Fill background deep cosmic void
    ctx.fillStyle = '#050209';
    ctx.fillRect(0, 0, this.width, this.height);

    // Apply Camera Transform with Zoomed Perspective
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cameraPos.x, -cameraPos.y);

    const halfW = (this.width / 2) / zoom;
    const halfH = (this.height / 2) / zoom;

    // Draw Space Grid Lines & Stars
    this.drawGrid(ctx, cameraPos, halfW, halfH);

    // Draw Arena Boundary (now far away at radius 7500)
    this.drawArenaBoundary(ctx, time);

    // Draw Food Orbs (Fast culling and zero shadowBlur)
    this.drawFoodOrbs(ctx, foodOrbs, cameraPos, halfW, halfH);

    // Draw Power Ups
    this.drawPowerUps(ctx, powerUps, time);

    // Viewport bounds with generous margin for serpent culling
    const margin = 220;
    const viewLeft = cameraPos.x - halfW - margin;
    const viewRight = cameraPos.x + halfW + margin;
    const viewTop = cameraPos.y - halfH - margin;
    const viewBottom = cameraPos.y + halfH + margin;

    // Draw Serpents (only visible ones!)
    for (const s of serpents) {
      if (s.dead) continue;

      // Quick bounding reach culling
      const sLen = s.segments.length;
      const reach = sLen * 14 + 100;
      if (
        s.head.x + reach < viewLeft ||
        s.head.x - reach > viewRight ||
        s.head.y + reach < viewTop ||
        s.head.y - reach > viewBottom
      ) {
        continue; // Offscreen! Skip all drawing
      }

      // Draw Articulated Rope Body
      drawSerpentBody(ctx, s.segments, s.species, s.isBoosting);

      // Draw Detailed Head
      const isProtected = s.spawnProtectionTime > 0;
      drawSerpentHead(
        ctx,
        s.head.x,
        s.head.y,
        16,
        s.angle,
        s.species,
        isProtected,
        s.currentEmoji
      );

      // Name & Score Tag above head
      ctx.font = 'bold 12px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = s.isPlayer ? '#22d3ee' : '#cbd5e1';
      ctx.fillText(`${s.name} (${s.score})`, s.head.x, s.head.y - 28);
    }

    // Draw Particles (Fast batch without per-particle save/restore/shadowBlur)
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Draw Floating Texts
    for (const ft of floatingTexts) {
      ctx.globalAlpha = ft.alpha;
      ctx.font = `bold ${ft.size || 15}px "Rajdhani", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1.0;

    ctx.restore();
  }

  private drawGrid(
    ctx: CanvasRenderingContext2D,
    cameraPos: Vec2,
    halfW: number,
    halfH: number
  ): void {
    const gridSize = 140;
    const startX = Math.floor((cameraPos.x - halfW - 140) / gridSize) * gridSize;
    const endX = Math.ceil((cameraPos.x + halfW + 140) / gridSize) * gridSize;
    const startY = Math.floor((cameraPos.y - halfH - 140) / gridSize) * gridSize;
    const endY = Math.ceil((cameraPos.y + halfH + 140) / gridSize) * gridSize;

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = startX; x <= endX; x += gridSize) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += gridSize) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();
  }

  private drawArenaBoundary(ctx: CanvasRenderingContext2D, time: number): void {
    // Primary energy forcefield ring
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = `hsl(${(time * 30) % 360}, 90%, 55%)`;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Outer warning perimeter hazard line
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS + 25, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
    ctx.lineWidth = 3;
    ctx.setLineDash([25, 25]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private drawFoodOrbs(
    ctx: CanvasRenderingContext2D,
    foodOrbs: FoodOrb[],
    cameraPos: Vec2,
    halfW: number,
    halfH: number
  ): void {
    const minX = cameraPos.x - halfW - 40;
    const maxX = cameraPos.x + halfW + 40;
    const minY = cameraPos.y - halfH - 40;
    const maxY = cameraPos.y + halfH + 40;

    for (const food of foodOrbs) {
      if (food.x < minX || food.x > maxX || food.y < minY || food.y > maxY) {
        continue;
      }

      if (food.isExpSoul) {
        // Golden EXP Soul: radiant star halo + gold core
        ctx.beginPath();
        ctx.arc(food.x, food.y, food.radius * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(food.x, food.y, food.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(
          food.x - food.radius * 0.28,
          food.y - food.radius * 0.28,
          food.radius * 0.35,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      } else {
        // Standard cosmic food: bright core + specular glint (60fps mobile hardware accelerated)
        ctx.beginPath();
        ctx.arc(food.x, food.y, food.radius, 0, Math.PI * 2);
        ctx.fillStyle = food.color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(
          food.x - food.radius * 0.28,
          food.y - food.radius * 0.28,
          food.radius * 0.35,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
    }
  }

  private drawPowerUps(
    ctx: CanvasRenderingContext2D,
    powerUps: PowerUpItem[],
    time: number
  ): void {
    for (const item of powerUps) {
      ctx.save();
      ctx.translate(item.x, item.y);

      // Floating bob
      const bob = Math.sin(time * 3 + item.x) * 5;
      ctx.translate(0, bob);

      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 18;

      // Outer glowing ring
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fill();

      // Icon Text
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      let icon = '⚡';
      if (item.type === 'eagle_eye') icon = '👁️';
      if (item.type === 'shield') icon = '🛡️';
      if (item.type === 'magnet') icon = '🧲';

      ctx.fillText(icon, 0, 0);

      ctx.restore();
    }
  }
}
