'use strict';
const moonFiles={
'index.html':`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Lunar Ridge</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <canvas id="sky" aria-label="Moon over a lake"></canvas>
  <script src="src/landscape.js"></script>
  <script src="src/main.js"></script>
</body>
</html>
`,
'style.css':`body {
  margin: 0;
  background: #10152e;
  overflow: hidden;
}
canvas {
  display: block;
  width: 100vw;
  height: 100vh;
  cursor: crosshair;
}
`,
'src/main.js':`// Lunar Ridge · interactive night sky
const canvas = document.querySelector('#sky');
const ctx = canvas.getContext('2d');

const scene = {
  moon: '#a4ffe9',
  horizon: '#4abcbc',
  stars: 160,
  meteors: false,
  speed: 0.6
};

// Tap the sky to move the moon
let moonX = 0.56;
canvas.onclick = event => {
  moonX = event.clientX / innerWidth;
};

function render(time) {
  const scale = Math.min(devicePixelRatio, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;

  if (!w || !h) {
    requestAnimationFrame(render);
    return;
  }
  if (canvas.width !== Math.round(w * scale) ||
      canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paintScene(ctx, scene, w, h, moonX, time * 0.001);
  requestAnimationFrame(render);
}

requestAnimationFrame(render);
console.log('Lunar Ridge ready. Tap to move the moon.');
`,
'src/landscape.js':`function paintScene(c, scene, w, h, position, t) {
  let seed = 41;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const moon = position * w, level = h * 0.73;
  const radius = Math.min(h * 0.142, w * 0.13);
  const { sin, cos, PI } = Math;
  const time = t * scene.speed;

  function wash(y, height, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + height);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    c.fillStyle = g;
    c.fillRect(0, y, w, height);
  }
  function disk(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * PI);
    c.fill();
  }

  wash(0, h, '#0a1029', '#313966', scene.horizon, '#0c1329');
  for (let i = 0; i < scene.stars; i++) {
    c.globalAlpha = 0.55 + sin(time * 3 + i) * 0.4;
    const x = rand() * w, y = rand() * level, r = rand() * 1.1;
    disk(x, y, r, 'white');
    if (i % 16 === 0) {
      c.fillRect(x - 3, y, 6, 0.7);
      c.fillRect(x, y - 3, 0.7, 6);
    }
  }
  c.globalAlpha = 1;
  if (scene.meteors) {
    for (let i = 1; i <= 6; i++) {
      const x = (w + 150) * (1 - (time * 0.46 + i * 0.37) % 1);
      const y = i * h / 12 - x * 0.16 + 20;
      const tail = c.createLinearGradient(x, y, x + 90, y - 34);
      tail.addColorStop(0, '#ffffff');
      tail.addColorStop(1, 'transparent');
      c.strokeStyle = tail;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 90, y - 34);
      c.stroke();
    }
  }

  const y = h * 0.36;
  const glow = c.createRadialGradient(moon, y, radius, moon, y, radius * 4);
  glow.addColorStop(0, scene.moon + '77');
  glow.addColorStop(1, scene.moon + '00');
  disk(moon, y, radius * 4, glow);
  disk(moon, y, radius, scene.moon);
  c.save();
  c.clip();
  for (let i = 0; i < 22; i++) {
    disk(moon + (rand() - 0.5) * radius * 2,
      y + (rand() - 0.5) * radius * 2, rand() * radius / 4, '#56889815');
  }
  c.restore();

  // Mist and distant mountain ranges
  for (let i = 0; i < 36; i++) {
    c.fillStyle = '#efe8ff15';
    c.fillRect((rand() * (w + 140) + 6 * time) % (w + 140) - 140,
      h * (0.37 + 0.22 * rand()), rand() * 140, rand() * 2);
  }
  for (let i = 0; i < 3; i++) {
    const color = ['#495885', '#272f5f', '#121e40'][i];
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, h);
    for (let k = 0; k <= 190; k++) {
      const u = k / 190;
      const ridge = Math.abs(u - 0.52) * 0.62;
      const jag = sin(u * 31 + i * 2) * 0.067 + cos(u * 73 - i) * 0.025;
      c.lineTo(u * w, (0.61 + i * 0.09 - ridge + jag - rand() * 0.04) * h);
    }
    c.lineTo(w, h);
    c.fill();
  }
  wash(level, h - level, '#407388', '#213455', '#0a132d');
  for (let i = 0; i < 300; i++) {
    const d = rand();
    c.fillStyle = i % 3 === 0 ? scene.moon + '77' : '#b8edff22';
    let x = i % 3 ? rand() * w : moon + (rand() - 0.5) * (d + 0.2) * 110;
    c.fillRect(x + 5 * sin(i + time * 3), level + d * (h - level), rand() * 25, 1);
  }

  function pine(x, bottom, size) {
    c.fillRect(x - size / 60, bottom - size, size / 30, size);
    for (let j = 0; j < 8; j++) {
      const top = bottom - size * (1 - j * 0.09);
      const spread = size * (0.05 + j * 0.016);
      c.beginPath();
      c.moveTo(x, top);
      c.lineTo(x - spread, top + size * 0.26);
      c.lineTo(x, top + size * 0.22);
      c.lineTo(x + spread, top + size * 0.26);
      c.fill();
    }
  }
  for (let side = 0; side < 2; side++) {
    c.save();
    if (side) { c.translate(w, 0); c.scale(-1, 1); }
    for (let layer = 0; layer < 2; layer++) {
      c.fillStyle = layer ? '#070d1d' : '#101b31';
      for (let k = 0; k < 85; k++) {
        const u = k / 85, x = w * u * (layer ? 0.35 : 0.45);
        const base = h * (0.69 + 0.16 * layer + u * 0.13 + 0.025 * sin(u * 6));
        c.fillRect(x, base, w / 120, h * (layer ? 0.6 : 0.17) * (1 - u));
        pine(x, base + 4, (1 - u) * h * (0.08 + rand() * (layer ? 0.62 : 0.25)));
      }
    }
    c.restore();
  }
}
`,
'README.md':`# Lunar Ridge

Run index.html and click the sky to move the moon.
Edit the scene in src/main.js to change the palette, star
count or meteor shower. The drawings live in src/landscape.js.
Everything runs locally, with no external dependencies.
`};
const emptyFiles={'index.html':'<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My page</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Hello, world!</h1>\n  <script src="main.js"></script>\n</body>\n</html>\n','style.css':'body {\n  background: #101621;\n  color: #78efcc;\n  font: 18px system-ui;\n  padding: 1rem;\n}\n','main.js':"console.log('Ready');\n"};
