const volleys = [.23, .46, .69];
const flightDuration = .17;
const fillings = [
  ['#de754d', '#f8a47b', '#859a53'],
  ['#d1a24c', '#f5cb76', '#648856'],
  ['#f18b64', '#fbb79b', '#567d4b'],
];
const shots = volleys.flatMap((release, group) =>
  [0, 1].map(row => ({ release: release + row * .024, group, row })));

const clamp = value => Math.min(1, Math.max(0, value));

export function recoilAt(progress) {
  return 1 - clamp(Math.min(...volleys.map(release => Math.abs(progress - release))) / .065);
}

function sushi(context, x, y, radius, spin, flavor) {
  const [fish, highlight, vegetable] = fillings[flavor];
  context.save();
  context.translate(x, y);
  context.rotate(spin);
  context.scale(radius, radius);
  context.fillStyle = '#1a2621';
  context.beginPath();
  context.moveTo(-.98, -.38);
  context.lineTo(-.93, .44);
  context.bezierCurveTo(-.86, 1.0, .87, 1.0, .95, .45);
  context.lineTo(.98, -.38);
  context.closePath();
  context.fill();
  context.fillStyle = '#405046';
  context.beginPath();
  context.ellipse(0, -.35, 1, .72, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#f1dfbb';
  context.beginPath();
  context.ellipse(0, -.35, .85, .58, 0, 0, Math.PI * 2);
  context.fill();
  for (let i = 0; i < 12; i++) {
    const theta = i * Math.PI / 6;
    context.fillStyle = i % 2 ? '#e0c89b' : '#fff0cf';
    context.beginPath();
    context.ellipse(Math.cos(theta) * .7, -.35 + Math.sin(theta) * .45, .11, .046, theta + .7, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = fish;
  context.beginPath();
  context.ellipse(-.07, -.35, .44, .31, -.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = highlight;
  context.fillRect(-.28, -.49, .37, .095);
  context.fillStyle = vegetable;
  context.fillRect(.04, -.26, .34, .12);
  context.restore();
}

export function drawFlames(context, project, scale, progress, nozzle) {
  const heat = clamp((progress - .08) * 12) * clamp((.91 - progress) * 7);
  if (!heat) return;
  const kick = recoilAt(progress);
  const [mouthX, mouthY] = project(nozzle);
  const [floorX, floorY] = project([nozzle[0] - 172, nozzle[1], nozzle[2] - 8]);

  for (let i = 0; i < 6; i++) {
    const rear = i < 4;
    const x = rear ? floorX + (i - 1.5) * 29 * scale : mouthX - (5 - i) * 13 * scale;
    const y = rear ? floorY + 7 * scale : mouthY + 5 * scale;
    const flicker = Math.sin(i * 2.6 + progress * 54) * .19;
    const length = (rear ? 55 + 15 * (i % 2) : 38 + kick * 44) * scale * heat * (1 + flicker);
    const radius = length * .31;
    context.save();
    context.translate(x, y);
    context.rotate(rear ? .18 : .81);
    const flame = context.createLinearGradient(0, 0, 0, -length);
    flame.addColorStop(0, '#f3a636');
    flame.addColorStop(.42, '#ff8441');
    flame.addColorStop(1, '#d94a2a22');
    const tongue = new Path2D();
    tongue.moveTo(-radius, 0);
    tongue.bezierCurveTo(-radius * 1.2, -length * .41, radius * .27, -length * .56, radius * .06, -length);
    tongue.bezierCurveTo(radius * .86, -length * .69, radius * 1.3, -length * .21, radius, 0);
    tongue.quadraticCurveTo(0, radius * .65, -radius, 0);
    context.fillStyle = flame;
    context.fill(tongue);
    context.restore();
  }
}

export function createVolleyLayer(canvas) {
  const context = canvas?.getContext('2d');
  if (!context) return null;
  let drawn = false;

  function clear() {
    if (!drawn) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawn = false;
  }

  function draw(source, [mouthX, mouthY], progress) {
    clear();
    const active = shots.filter(shot => progress > shot.release && progress < shot.release + flightDuration);
    if (!active.length) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.4);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const bounds = source.getBoundingClientRect();
    const originX = bounds.left + mouthX;
    const originY = bounds.top + mouthY;
    const radius = Math.min(16, Math.max(7, width * .013));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const { release, group, row } of active) {
      const progressInAir = (progress - release) / flightDuration;
      const distance = width + radius * 2 - originX;
      const x = originX + distance * progressInAir;
      const y = originY - Math.sin(Math.PI * progressInAir) * (22 + group * 8) + progressInAir * (row ? 30 : -13);
      context.lineCap = 'round';
      context.lineWidth = Math.max(1, radius * .12);
      context.strokeStyle = '#f3b8749e';
      context.beginPath();
      context.moveTo(x - Math.min(radius * 2.15, distance * progressInAir), y + radius * .19);
      context.lineTo(x - radius * .69, y + radius * .04);
      context.stroke();
      sushi(context, x, y, radius, group * .18 + progressInAir * (row ? 5.7 : -4.8), group);
    }
    drawn = true;
  }
  return { draw, clear };
}

export function drawCaughtRolls(context, project, locate, width, scale, progress) {
  const radius = Math.max(3.5, scale * 28);
  const visible = [];

  for (const { group, row } of shots) {
    const age = (progress - (.46 + group * .15 + row * .025)) / .145;
    if (age <= 0) continue;
    const [landingX, landingY] = project(locate(group, row));
    const travel = clamp(age);
    const x = landingX + (width - landingX + radius * 2) * (1 - travel) ** 1.18;
    const arc = (1 - travel) * (16 + radius) + Math.sin(Math.PI * travel) * radius * 1.5;
    const bounce = Math.sin(Math.PI * clamp((age - 1) * 2.5)) * radius * .7;
    const y = landingY - arc - bounce;
    const spin = (row ? -.22 : .16) + (1 - travel) * (row ? 3.3 : -3.8);
    visible.push({ x, y, spin, group });
  }

  visible.sort((a, b) => a.y - b.y);
  for (const { x, y, spin, group } of visible) {
    sushi(context, x, y, radius, spin, group);
  }
}
