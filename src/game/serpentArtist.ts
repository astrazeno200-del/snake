import { SpeciesConfig, SerpentSegment } from '../types';

export interface ShowcaseOptions {
  segmentCount?: number;
  baseRadius?: number;
}

/**
 * Draw high-detail rope-textured serpent head with expressive reptilian slit eyes,
 * glowing crown horns/visor, venomous fangs, and illuminated energy spine.
 */
export function drawSerpentHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  species: SpeciesConfig,
  isInvulnerable: boolean,
  emoji?: { emoji: string; timer: number }
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Invulnerability shield / spawn protection aura
  if (isInvulnerable) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.6, 0, Math.PI * 2);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.fill();
    ctx.restore();
  }

  // 1. Neck Flange / Hood Base (Flared viper/rope hood)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-radius * 0.4, 0, radius * 0.9, radius * 1.15, 0, 0, Math.PI * 2);
  const hoodGrad = ctx.createRadialGradient(-radius * 0.4, 0, 2, -radius * 0.4, 0, radius * 1.2);
  hoodGrad.addColorStop(0, species.secondaryColor);
  hoodGrad.addColorStop(0.7, '#070512');
  hoodGrad.addColorStop(1, species.glowColor);
  ctx.fillStyle = hoodGrad;
  ctx.fill();

  // Hood rope braid ribs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.2;
  for (let r = -1; r <= 1; r += 2) {
    ctx.beginPath();
    ctx.moveTo(-radius * 0.7, r * radius * 0.3);
    ctx.quadraticCurveTo(-radius * 0.3, r * radius * 1.0, 0, r * radius * 0.75);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Sculpted Head Shape
  ctx.beginPath();
  const grad = ctx.createRadialGradient(-radius * 0.2, -radius * 0.2, radius * 0.2, 0, 0, radius * 1.35);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, species.primaryColor);
  grad.addColorStop(0.8, species.secondaryColor);
  grad.addColorStop(1, '#05020a');
  ctx.fillStyle = grad;

  switch (species.headStyle) {
    case 'dragon':
      // Elongated snout with horns & beard barbs
      ctx.moveTo(radius * 1.45, 0);
      ctx.quadraticCurveTo(radius * 0.7, -radius * 0.85, -radius * 0.3, -radius * 0.9);
      ctx.lineTo(-radius * 1.0, -radius * 1.45); // Horn tip L
      ctx.lineTo(-radius * 0.65, -radius * 0.65);
      ctx.lineTo(-radius * 0.9, 0);
      ctx.lineTo(-radius * 0.65, radius * 0.65);
      ctx.lineTo(-radius * 1.0, radius * 1.45); // Horn tip R
      ctx.lineTo(-radius * 0.3, radius * 0.9);
      ctx.quadraticCurveTo(radius * 0.7, radius * 0.85, radius * 1.45, 0);
      break;

    case 'cyber':
      // Angular Mecha Chassis
      ctx.moveTo(radius * 1.5, 0);
      ctx.lineTo(radius * 0.6, -radius * 0.95);
      ctx.lineTo(-radius * 0.7, -radius * 0.9);
      ctx.lineTo(-radius * 1.1, -radius * 0.4);
      ctx.lineTo(-radius * 0.8, 0);
      ctx.lineTo(-radius * 1.1, radius * 0.4);
      ctx.lineTo(-radius * 0.7, radius * 0.9);
      ctx.lineTo(radius * 0.6, radius * 0.95);
      ctx.closePath();
      break;

    case 'hydra':
      // Tri-Crest flared fins
      ctx.moveTo(radius * 1.35, 0);
      ctx.quadraticCurveTo(radius * 0.6, -radius * 1.15, -radius * 0.5, -radius * 1.2);
      ctx.lineTo(-radius * 0.95, -radius * 0.5);
      ctx.lineTo(-radius * 0.65, 0);
      ctx.lineTo(-radius * 0.95, radius * 0.5);
      ctx.quadraticCurveTo(-radius * 0.5, radius * 1.2, radius * 0.6, radius * 1.15);
      ctx.closePath();
      break;

    case 'alien':
      // Bio-luminescent carapace with temple nodes
      ctx.ellipse(radius * 0.15, 0, radius * 1.3, radius * 0.9, 0, 0, Math.PI * 2);
      break;

    case 'solar':
    case 'phantom':
      // Aerodynamic razor diamond
      ctx.moveTo(radius * 1.6, 0);
      ctx.lineTo(radius * 0.1, -radius * 0.95);
      ctx.lineTo(-radius * 0.9, -radius * 0.6);
      ctx.lineTo(-radius * 0.5, 0);
      ctx.lineTo(-radius * 0.9, radius * 0.6);
      ctx.lineTo(radius * 0.1, radius * 0.95);
      ctx.closePath();
      break;

    case 'viper':
    default:
      // Diamond Viper Head with venom cheek flare
      ctx.moveTo(radius * 1.45, 0);
      ctx.quadraticCurveTo(radius * 0.6, -radius * 1.05, -radius * 0.65, -radius * 0.8);
      ctx.quadraticCurveTo(-radius * 0.9, 0, -radius * 0.65, radius * 0.8);
      ctx.quadraticCurveTo(radius * 0.6, radius * 1.05, radius * 1.45, 0);
      break;
  }
  ctx.fill();

  // Edge rim light
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 3. Central Skull Spine Ridge & Rope Weave Accent on Head
  ctx.beginPath();
  ctx.moveTo(radius * 1.15, 0);
  ctx.lineTo(-radius * 0.7, 0);
  ctx.strokeStyle = species.glowColor;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 8;
  ctx.stroke();

  // Snout nostril pits
  ctx.fillStyle = '#06030c';
  ctx.beginPath();
  ctx.arc(radius * 1.05, -radius * 0.18, 1.4, 0, Math.PI * 2);
  ctx.arc(radius * 1.05, radius * 0.18, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // 4. Detailed Reptilian Eyes with Slit Pupils & Specular Glint
  const eyeOffsetX = radius * 0.42;
  const eyeOffsetY = radius * 0.5;
  const eyeRadius = Math.max(3.2, radius * 0.26);

  [-1, 1].forEach((dir) => {
    const ey = dir * eyeOffsetY;

    // Sclera / Eye Socket
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(eyeOffsetX, ey, eyeRadius * 1.1, eyeRadius * 0.85, dir * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#06020c';
    ctx.fill();
    ctx.strokeStyle = species.glowColor;
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // Glowing Iris
    const irisGrad = ctx.createRadialGradient(eyeOffsetX, ey, 0.5, eyeOffsetX, ey, eyeRadius * 0.9);
    irisGrad.addColorStop(0, '#ffffff');
    irisGrad.addColorStop(0.4, species.glowColor);
    irisGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(eyeOffsetX, ey, eyeRadius * 0.82, 0, Math.PI * 2);
    ctx.fill();

    // Slit Pupil
    ctx.fillStyle = '#050209';
    ctx.beginPath();
    ctx.ellipse(eyeOffsetX, ey, eyeRadius * 0.2, eyeRadius * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular Highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeOffsetX + 1.2, ey - 1.2, eyeRadius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Optional Reaction Emoji Speech Bubble
  if (emoji && emoji.timer > 0) {
    ctx.save();
    ctx.rotate(-angle); // Keep upright
    ctx.translate(0, -radius * 2.4);
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji.emoji, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw continuous, articulated rope-textured serpent body:
 * - Alternating helical rope weave fibers
 * - Overlapping armored scale plates
 * - Continuous glowing spine cord
 * - Volumetric cylindrical lighting (dark rim, bright top ridge)
 * - Fiery plasma surge when boosting
 */
export function drawSerpentBody(
  ctx: CanvasRenderingContext2D,
  segments: SerpentSegment[],
  species: SpeciesConfig,
  isBoosting: boolean
): void {
  const len = segments.length;
  if (len < 2) return;

  ctx.save();

  // 1. FIRST PASS: Continuous dark under-body shadow & outer contour
  ctx.beginPath();
  ctx.moveTo(segments[0].x, segments[0].y);
  for (let i = 1; i < len; i++) {
    ctx.lineTo(segments[i].x, segments[i].y);
  }
  ctx.strokeStyle = '#04020a';
  ctx.lineWidth = segments[0].radius * 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // 2. SECOND PASS: Energy perimeter rim aura
  ctx.strokeStyle = isBoosting ? '#ffffff' : species.glowColor;
  ctx.lineWidth = segments[0].radius * 1.95;
  ctx.stroke();

  // 3. THIRD PASS: Inner Body Scales (Alternating Primary / Secondary Armor Plates)
  for (let i = len - 1; i >= 0; i--) {
    const seg = segments[i];
    const progress = i / len;
    const chestTaper = 1 - Math.sin(progress * Math.PI) * 0.15;
    const tailTaper = 1 - progress * 0.55;
    const rad = seg.radius * Math.min(chestTaper, tailTaper);

    ctx.beginPath();
    ctx.arc(seg.x, seg.y, rad * 0.9, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? species.primaryColor : species.secondaryColor;
    ctx.fill();
  }

  // 4. FOURTH PASS: High-Performance Continuous Helical Rope Fiber Braids
  // Left braid fiber cord
  ctx.beginPath();
  for (let i = 0; i < len; i++) {
    const seg = segments[i];
    const segAngle = seg.angle ?? 0;
    const offset = (i % 2 === 0 ? 0.65 : 0.15) * seg.radius;
    const bx = seg.x - Math.sin(segAngle) * offset;
    const by = seg.y + Math.cos(segAngle) * offset;
    if (i === 0) ctx.moveTo(bx, by);
    else ctx.lineTo(bx, by);
  }
  ctx.strokeStyle = isBoosting ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.38)';
  ctx.lineWidth = Math.max(1.2, segments[0].radius * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Right braid fiber cord
  ctx.beginPath();
  for (let i = 0; i < len; i++) {
    const seg = segments[i];
    const segAngle = seg.angle ?? 0;
    const offset = (i % 2 === 1 ? -0.65 : -0.15) * seg.radius;
    const bx = seg.x - Math.sin(segAngle) * offset;
    const by = seg.y + Math.cos(segAngle) * offset;
    if (i === 0) ctx.moveTo(bx, by);
    else ctx.lineTo(bx, by);
  }
  ctx.strokeStyle = isBoosting ? species.glowColor : 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = Math.max(1.2, segments[0].radius * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // 5. FIFTH PASS: Bioluminescent Spinal Conduit Line
  ctx.beginPath();
  ctx.moveTo(segments[0].x, segments[0].y);
  for (let i = 1; i < len; i++) {
    ctx.lineTo(segments[i].x, segments[i].y);
  }
  ctx.strokeStyle = isBoosting ? '#ffffff' : species.glowColor;
  ctx.lineWidth = isBoosting ? 3.5 : 2.0;
  ctx.stroke();

  // 6. SIXTH PASS: Glowing Spinal Energy Nodes
  ctx.fillStyle = isBoosting ? '#ffffff' : species.glowColor;
  for (let i = 0; i < len; i += 3) {
    const seg = segments[i];
    ctx.beginPath();
    ctx.arc(seg.x, seg.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 7. SEVENTH PASS: Tail tip barb
  const tailSeg = segments[len - 1];
  const tailAngle = tailSeg.angle ?? 0;
  const tipLen = tailSeg.radius * 1.6;
  ctx.beginPath();
  ctx.moveTo(tailSeg.x - Math.sin(tailAngle) * 4, tailSeg.y + Math.cos(tailAngle) * 4);
  ctx.lineTo(tailSeg.x - Math.cos(tailAngle) * tipLen, tailSeg.y - Math.sin(tailAngle) * tipLen);
  ctx.lineTo(tailSeg.x + Math.sin(tailAngle) * 4, tailSeg.y - Math.cos(tailAngle) * 4);
  ctx.closePath();
  ctx.fillStyle = species.glowColor;
  ctx.fill();

  ctx.restore();
}

/**
 * Render the live showcase serpent on Home & Shop screens with dynamic rope wave animation
 */
export function renderShowcaseSerpent(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  species: SpeciesConfig,
  time: number,
  options: ShowcaseOptions = {}
): void {
  ctx.clearRect(0, 0, width, height);

  const segmentCount = options.segmentCount || 24;
  const baseRadius = options.baseRadius || 17;

  const centerY = height / 2;
  const startX = width * 0.84;
  const endX = width * 0.16;
  const length = startX - endX;

  const segments: SerpentSegment[] = [];

  for (let i = 0; i < segmentCount; i++) {
    const t = i / (segmentCount - 1);
    const x = startX - t * length;
    const wave = Math.sin(time * 2.2 + t * 4.8) * (height * 0.22);
    const y = centerY + wave;

    let angle = 0;
    if (i > 0) {
      const prev = segments[i - 1];
      angle = Math.atan2(prev.y - y, prev.x - x);
    }

    segments.push({
      x,
      y,
      radius: baseRadius * (1 - t * 0.42),
      angle,
    });
  }

  // Draw rope body
  drawSerpentBody(ctx, segments, species, false);

  // Draw sculpted head
  if (segments.length > 0) {
    const head = segments[0];
    const headAngle = Math.atan2(Math.sin(time * 2.2) * 0.35, 1);
    drawSerpentHead(ctx, head.x, head.y, baseRadius * 1.25, headAngle, species, false);
  }
}
