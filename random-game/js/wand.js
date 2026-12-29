// Keep the native pointer hotspot at the centre of the inlay, including over dialogs.
const images = new Map();
const cursors = new Map();

function load(name) {
  if (!images.has(name)) {
    const image = new Image();
    image.src = new URL('../assets/img/' + name, import.meta.url);
    images.set(name, image.decode().then(() => image));
  }
  return images.get(name);
}

function draw(frame, strip, index, lit) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  ctx.scale(4, 4);
  ctx.drawImage(frame, 0, 0, 64, 50);
  ctx.save();
  ctx.translate(47, 16);
  const star = new Path2D();
  const corners = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 - 99) * Math.PI / 180;
    const r = i % 2 ? 6.7 : 10.1;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    star.lineTo(x, y);
    return [x, y];
  });
  star.closePath();
  ctx.clip(star);
  const size = strip.height;
  ctx.drawImage(strip, index * size, 0, size, size, -11, -11, 22, 22);
  corners.forEach(([x, y], i) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(x, y);
    ctx.lineTo(...corners[(i + 1) % 12]);
    ctx.fillStyle = i % 2 ? '#ffffff3a' : '#06153736';
    ctx.fill();
  });
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
    glow.addColorStop(0, '#ffffffed');
    glow.addColorStop(1, '#fffffd48');
    ctx.fillStyle = glow;
    ctx.fillRect(-11, -11, 22, 22);
  }
  ctx.restore();
  const small = document.createElement('canvas');
  small.width = 64;
  small.height = 50;
  const target = small.getContext('2d');
  target.imageSmoothingQuality = 'high';
  target.drawImage(canvas, 0, 0, 64, 50);
  return { icon: 'url(' + canvas.toDataURL() + ')', pointer: 'url(' + small.toDataURL() + ') 47 16, auto' };
}

let current;
export async function setWand(set, index) {
  // The neutral, unselected wand has a pale blue glass core.
  if (index === null) { set = 'crystal'; index = 0; }
  const id = set + index;
  if (current === id) return;
  current = id;
  if (!cursors.has(id)) {
    const [frame, strip] = await Promise.all([load('wand.png'), load(set + '.webp')]);
    cursors.set(id, [draw(frame, strip, index, false), draw(frame, strip, index, true)]);
  }
  if (current !== id) return;
  const [normal, lit] = cursors.get(id);
  const style = document.documentElement.style;
  style.setProperty('--wand', normal.icon);
  style.setProperty('--wand-lit', lit.icon);
  style.setProperty('--cursor', normal.pointer);
  style.setProperty('--cursor-lit', lit.pointer);
}
