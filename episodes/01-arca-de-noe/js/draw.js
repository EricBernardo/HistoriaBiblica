// Biblioteca de desenho "cartoon flat": tudo é feito só com formas
// geométricas (círculos, elipses, retângulos arredondados), sem imagens
// externas — fácil de reaproveitar (ex.: fila de animais em pares).

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, w, h, topColor, bottomColor) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, topColor);
  g.addColorStop(1, bottomColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawGround(ctx, w, h, groundY, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, groundY, w, h - groundY);
}

export function drawCloud(ctx, x, y, scale = 1, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, 40 * scale, 22 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 35 * scale, y - 10 * scale, 32 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 35 * scale, y - 6 * scale, 28 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStormCloud(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.fillStyle = '#5a6577';
  ctx.beginPath();
  ctx.ellipse(x, y, 55 * scale, 28 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 45 * scale, y - 8 * scale, 40 * scale, 24 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 45 * scale, y - 4 * scale, 36 * scale, 22 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSun(ctx, x, y, r, t) {
  ctx.save();
  const pulse = 1 + Math.sin(t * 0.0015) * 0.04;
  ctx.fillStyle = 'rgba(246, 196, 83, 0.25)';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.8 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6c453';
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRainbow(ctx, cx, cy, radius, progress) {
  const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'];
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, progress));
  colors.forEach((c, i) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - i * 11, Math.PI, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
}

export function drawRain(ctx, w, groundY, drops, intensity) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 210, 240, 0.55)';
  ctx.lineWidth = 2;
  for (const d of drops) {
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 4, d.y + 16);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWater(ctx, w, h, waterY, t) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, waterY, 0, h);
  grad.addColorStop(0, '#2e86ab');
  grad.addColorStop(1, '#1b4f72');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, waterY);
  for (let x = 0; x <= w; x += 20) {
    ctx.lineTo(x, waterY + Math.sin((x + t * 0.05) * 0.02) * 6);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawArk(ctx, x, y, scale, t, bob = true) {
  const bobY = bob ? Math.sin(t * 0.0015) * 6 : 0;
  ctx.save();
  ctx.translate(x, y + bobY);
  ctx.scale(scale, scale);

  // Casco
  ctx.fillStyle = '#8B5E34';
  ctx.beginPath();
  ctx.moveTo(-180, 40);
  ctx.quadraticCurveTo(-200, 90, -140, 100);
  ctx.lineTo(140, 100);
  ctx.quadraticCurveTo(200, 90, 180, 40);
  ctx.closePath();
  ctx.fill();

  // Cabine
  ctx.fillStyle = '#A9744F';
  roundRect(ctx, -140, -40, 280, 80, 14);
  ctx.fill();

  // Telhado
  ctx.fillStyle = '#6E4A2E';
  ctx.beginPath();
  ctx.moveTo(-150, -40);
  ctx.lineTo(0, -85);
  ctx.lineTo(150, -40);
  ctx.closePath();
  ctx.fill();

  // Janelas
  ctx.fillStyle = '#F6C453';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(i * 45, -5, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function faceFeatures(ctx, size, mood = 'happy') {
  // olhos
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(-size * 0.22, -size * 0.05, size * 0.14, size * 0.17, 0, 0, Math.PI * 2);
  ctx.ellipse(size * 0.22, -size * 0.05, size * 0.14, size * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(-size * 0.2, -size * 0.02, size * 0.07, 0, Math.PI * 2);
  ctx.arc(size * 0.24, -size * 0.02, size * 0.07, 0, Math.PI * 2);
  ctx.fill();
  // boca
  ctx.strokeStyle = '#6a3a2a';
  ctx.lineWidth = Math.max(2, size * 0.04);
  ctx.beginPath();
  if (mood === 'worried') {
    ctx.arc(0, size * 0.32, size * 0.14, Math.PI * 1.15, Math.PI * 1.85, true);
  } else {
    ctx.arc(0, size * 0.18, size * 0.16, Math.PI * 0.15, Math.PI * 0.85);
  }
  ctx.stroke();
}

// --- Personagens humanos (estilo "blob" redondinho) ---
export function drawPerson(ctx, { x, y, t = 0, scale = 1, bodyColor, headColor, accentColor, beard = false, headwear = null, mood = 'happy', wave = false }) {
  const bob = Math.sin(t * 0.0025 + x) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // sombra
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 108, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // pernas
  ctx.fillStyle = accentColor;
  const legSwing = wave ? Math.sin(t * 0.01) * 6 : 0;
  roundRect(ctx, -28 + legSwing, 70, 20, 40, 8); ctx.fill();
  roundRect(ctx, 8 - legSwing, 70, 20, 40, 8); ctx.fill();

  // corpo (túnica)
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(-42, 70);
  ctx.quadraticCurveTo(-50, 0, -30, -40);
  ctx.quadraticCurveTo(0, -55, 30, -40);
  ctx.quadraticCurveTo(50, 0, 42, 70);
  ctx.closePath();
  ctx.fill();

  // faixa/sash
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-30, -10);
  ctx.lineTo(30, 30);
  ctx.stroke();

  // braços
  ctx.fillStyle = bodyColor;
  const armSwing = Math.sin(t * 0.003 + x) * 8;
  roundRect(ctx, -58, -20 + armSwing, 18, 55, 9); ctx.fill();
  roundRect(ctx, 40, -20 - armSwing, 18, 55, 9); ctx.fill();

  // cabeça
  ctx.fillStyle = headColor;
  ctx.beginPath();
  ctx.arc(0, -70, 36, 0, Math.PI * 2);
  ctx.fill();

  if (beard) {
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.ellipse(0, -48, 26, 22, 0, 0, Math.PI);
    ctx.fill();
  }

  if (headwear === 'scarf') {
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.ellipse(0, -92, 38, 20, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, -38, -96, 76, 18, 9);
    ctx.fill();
  }
  if (headwear === 'hair') {
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(0, -96, 30, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(0, -70);
  faceFeatures(ctx, 42, mood);
  ctx.restore();

  ctx.restore();
}

// --- Luz divina (nunca representada como figura humana) ---
export function drawDivineLight(ctx, x, y, t, intensity = 1) {
  const pulse = 0.85 + Math.sin(t * 0.004) * 0.15;
  ctx.save();
  ctx.globalAlpha = intensity;
  const grad = ctx.createRadialGradient(x, y, 10, x, y, 180 * pulse);
  grad.addColorStop(0, 'rgba(255, 244, 214, 0.95)');
  grad.addColorStop(0.4, 'rgba(246, 196, 83, 0.55)');
  grad.addColorStop(1, 'rgba(246, 196, 83, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, 180 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // partículas subindo
  for (let i = 0; i < 6; i++) {
    const phase = (t * 0.001 + i * 0.7) % 3;
    const py = y + 60 - phase * 60;
    const px = x + Math.sin(phase * 4 + i) * 30;
    ctx.globalAlpha = intensity * (1 - phase / 3);
    ctx.fillStyle = '#fff4d6';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- Animais (reaproveitável para a fila "dois a dois") ---
export function drawAnimal(ctx, { x, y, t = 0, scale = 1, type = 'generic', bodyColor = '#d9a441', spotColor = '#8B5E34', mood = 'happy', facingLeft = false }) {
  const bob = Math.sin(t * 0.004 + x) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  if (facingLeft) ctx.scale(-scale, scale); else ctx.scale(scale, scale);

  // sombra
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 52, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // pernas (caminhada simples)
  const walk = Math.sin(t * 0.008 + x) * 10;
  ctx.fillStyle = spotColor;
  roundRect(ctx, -26 + walk, 20, 12, 30, 6); ctx.fill();
  roundRect(ctx, 14 - walk, 20, 12, 30, 6); ctx.fill();

  // corpo
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  if (type === 'zebra') {
    ctx.fillStyle = '#2b2b2b';
    for (let i = -3; i <= 3; i++) {
      ctx.save();
      ctx.translate(i * 10, 0);
      ctx.rotate(0.3);
      ctx.fillRect(-3, -26, 6, 52);
      ctx.restore();
    }
    // juba
    ctx.fillStyle = '#8E44AD';
    roundRect(ctx, -34, -34, 20, 16, 6);
    ctx.fill();
  }

  // pescoço/cabeça
  if (type === 'giraffe') {
    ctx.fillStyle = bodyColor;
    roundRect(ctx, -10, -70, 22, 62, 10);
    ctx.fill();
    ctx.fillStyle = spotColor;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-2 + (i % 2) * 10, -60 + i * 16, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(2, -78, 22, 0, Math.PI * 2);
    ctx.fill();
    // chifrinhos
    ctx.fillStyle = spotColor;
    roundRect(ctx, -6, -98, 6, 14, 3); ctx.fill();
    roundRect(ctx, 10, -98, 6, 14, 3); ctx.fill();
    ctx.save();
    ctx.translate(2, -78);
    faceFeatures(ctx, 30, mood);
    ctx.restore();
  } else {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(30, -14, 26, 0, Math.PI * 2);
    ctx.fill();
    if (type === 'zebra') {
      ctx.fillStyle = '#2b2b2b';
      ctx.beginPath();
      ctx.arc(16, -14, 4, 0, Math.PI * 2);
      ctx.arc(26, -24, 4, 0, Math.PI * 2);
      ctx.fill();
      // orelhas
      roundRect(ctx, 14, -40, 8, 14, 3); ctx.fill();
      roundRect(ctx, 34, -40, 8, 14, 3); ctx.fill();
    }
    ctx.save();
    ctx.translate(30, -14);
    faceFeatures(ctx, 28, mood);
    ctx.restore();
  }

  ctx.restore();
}

export function drawDove(ctx, x, y, t, holdingBranch = false) {
  ctx.save();
  ctx.translate(x, y);
  const flap = Math.sin(t * 0.02) * 14;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-18, -4 + flap * 0.1, 14, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(18, -4 - flap * 0.1, 14, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6c453';
  ctx.beginPath();
  ctx.moveTo(14, -1);
  ctx.lineTo(24, 0);
  ctx.lineTo(14, 3);
  ctx.closePath();
  ctx.fill();
  if (holdingBranch) {
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, 2);
    ctx.lineTo(34, 8);
    ctx.stroke();
    ctx.fillStyle = '#4caf50';
    for (const [dx, dy] of [[26, 3], [30, 6], [34, 8]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 4, 2, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
