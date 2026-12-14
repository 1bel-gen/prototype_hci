// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): canvas text helpers (new file)
//
// canvas-text — draw rich text (any Unicode: ä ö ü ß € §) onto a <canvas> and show it in 3D.
//
// Why: the bundled MSDF font (public/fonts/Roboto-msdf.*) only contains ASCII characters,
// so German text ("Bürgeramt", "Bußgeld", "1.000 €") cannot be drawn with A-Frame's `text`.
// A canvas uses the system fonts instead, and lets us draw coloured highlight boxes, too.
const THREE = AFRAME.THREE;

/** A plane mesh (width x height metres) showing a canvas of `px` pixels per metre. */
export function canvasPlane(width, height, { px = 1800, lit = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * px);
  canvas.height = Math.round(height * px);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  // lit = reacts to scene lights and to hover-highlight's emissive tint (paper);
  // not lit = always full brightness (a display in the glasses).
  const material = lit
    ? new THREE.MeshStandardMaterial({
        map: texture,
        emissiveMap: texture, // a little self-light so the paper is readable in a dim room
        emissive: '#ffffff',
        emissiveIntensity: 0.35,
        roughness: 0.9,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  const ctx = canvas.getContext('2d');
  return { mesh, canvas, ctx, texture, redraw: () => (texture.needsUpdate = true) };
}

/** Splits `text` into lines that fit `maxWidth` with the current ctx.font. Keeps "\n". */
export function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text).split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Draws wrapped text at (x, y) (top-left). Returns the y below the last line. */
export function drawWrapped(ctx, text, x, y, maxWidth, lineHeight) {
  ctx.textBaseline = 'top';
  for (const line of wrapLines(ctx, text, maxWidth)) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

/** Rounded rectangle path (fill or stroke it afterwards). */
export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// End of AI-generated code
