import { createVolleyLayer, drawCaughtRolls, drawFlames, recoilAt } from './roll-effects.mjs';

// Each scene projects bamboo slats from the same photographed material.
const texture = new Image();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const slats = 54;
const length = 560;
const halfWidth = 255;
const pitch = length / slats;
const radius = 47;
const flight = createVolleyLayer(document.querySelector('#mat-flight'));

const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

const packageFinish = progress => ease((progress - .87) / .13);

function curl(s, x, opening) {
  const flat = opening * length;
  const y = s - length * .5 + (1 - opening) * length * .28;
  if (s <= flat) return [x, y, 0];
  const arc = s - flat;
  const angle = arc / (radius - Math.min(13, arc / 50));
  const layer = radius - Math.min(24, angle * 1.75);
  return [x, y - arc + Math.sin(angle) * layer, radius - Math.cos(angle) * layer];
}

function wave(s, x, index, progress) {
  const center = (index + .5) * pitch;
  const distance = (center - length * (progress * 1.48 - .24)) / 89;
  const lift = Math.exp(-distance * distance) * Math.pow(Math.sin(Math.PI * progress), .72);
  const angle = Math.atan(-distance * lift * 2.8);
  return [
    x + lift * 17 * Math.sin(index * .14),
    center - length * .5 + (s - center) * Math.cos(angle),
    lift * (157 + x * .1) + (s - center) * Math.sin(angle),
  ];
}

function fold(value, hinge, angle) {
  const flap = Math.max(0, Math.abs(value) - hinge);
  return [value - Math.sign(value) * flap * (1 - Math.cos(angle)), flap * Math.sin(angle)];
}

function firingSlat(s, x, progress) {
  const opening = .76 - .66 * ease(progress / .24);
  const [across, along, height] = curl(s, x, opening);
  const recoil = recoilAt(progress);
  return [across - recoil * 28, along, height + recoil * 9];
}

function tensionAt(progress) {
  return ease((progress - .12) / .28);
}

function standingSlat(s, x, index, progress) {
  const tension = tensionAt(progress);
  const spacing = 13.5 - 4.05 * tension;
  const height = (x + halfWidth) * .53;
  const lean = Math.sin(index * 1.25) * .16 * (1 - tension);
  const tilt = ease((progress - .35) / .19) * 1.44;
  return [
    (index - (slats - 1) * .5) * spacing + (s - (index + .5) * pitch) * .94 + height * lean,
    Math.cos(index * .63) * 34 * (1 - tension) + (height - 113) * Math.sin(tilt) * 1.46,
    height * Math.cos(tilt),
  ];
}

function box(s, x, progress) {
  const wall = ease(progress / .50) * Math.PI * .5;
  const lid = Math.PI * ease((progress - .44) / .48);
  const front = 65;
  const back = 274;
  const hinge = 340;
  const [across, side] = fold(x, 165, wall);
  if (s < front) {
    const lip = front - s;
    return [across, -105 - lip * Math.cos(wall), Math.max(side, lip * Math.sin(wall))];
  }
  if (s < back) return [across, -105 + s - front, side];
  if (s < hinge) {
    const rear = s - back;
    return [across, 104 + rear * Math.cos(wall), Math.max(side, rear * Math.sin(wall))];
  }
  const flap = s - hinge;
  return [across, 104 + (hinge - back) * Math.cos(wall) + flap * Math.cos(lid),
    (hinge - back) * Math.sin(wall) + flap * Math.sin(lid) + 1];
}

const scenes = {
  unroll: {
    duration: 1640, angle: -.5, opacity: .95, scale: .93, hero: true,
    point: (s, x, _, t) => curl(s, x, .10 + t * .68),
  },
  wave: {
    duration: 1700, angle: -.32, opacity: .92, scale: .73,
    anchorY: progress => .51 + .035 * Math.sin(Math.PI * progress),
    point: wave,
  },
  roll: {
    duration: 1570, angle: -.32, opacity: .94, scale: .97,
    point: (s, x, _, t) => curl(s, x, .96 - t * .89),
  },
  fire: {
    duration: 3300, angle: -.24, opacity: .97, scale: .84, anchorY: () => .59,
    point: (s, x, _, progress) => firingSlat(s, x, progress),
  },
  tie: {
    duration: 4250, angle: -.065, opacity: .98, scale: .92, span: 816,
    anchorY: progress => .80 - .25 * ease((progress - .35) / .19),
    point: standingSlat,
  },
  box: {
    duration: 2100, angle: -.34, opacity: .97, scale: .96, anchorY: () => .51, cuts: [-165, 165],
    point: (s, x, _, t) => box(s, x, t),
  },
};

function paint(canvas, context, scene, width, height, dpr, progress) {
  const packaging = scene === scenes.box;
  const approach = packaging ? ease((progress - .4) / .6) : 1;
  const scale = scene.scale * (.84 + approach * .16) *
    Math.min(width / (scene.span ?? (scene.hero ? 650 : 738)), height / (scene.hero ? 510 : 446));
  const centerOffset = packaging ? 93 * (1 - ease(progress / .59)) : 0;
  const finish = packaging ? packageFinish(progress) : 0;
  const bamboo = 1 - finish;
  const rotation = scene.angle + (1 - progress) * .13 + finish * .11;
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const anchorX = width * (scene.hero ? .53 : .5);
  const anchorY = height * (scene.anchorY?.(progress) ?? (scene.hero ? .51 : .54));
  const row = texture.height / slats;
  const cuts = [-halfWidth, ...(scene.cuts || []), halfWidth];

  function project([x, y, z]) {
    const a = x + z * .19;
    const b = (y - centerOffset) * .72 - z * .75;
    return [anchorX + (a * cos - b * sin) * scale, anchorY + (a * sin + b * cos) * scale];
  }

  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);
  context.save();
  context.translate(anchorX, anchorY + 34 * scale);
  context.rotate(rotation);
  context.scale(1, .46);
  const shadow = context.createRadialGradient(0, 0, 0, 0, 0, width * .46);
  shadow.addColorStop(0, '#000b');
  shadow.addColorStop(1, '#0000');
  context.fillStyle = shadow;
  context.fillRect(-width, -height * 2, width * 2, height * 4);
  context.restore();

  const parts = [];
  for (let index = 0; index < slats; index++) {
    const s = (index + .5) * pitch;
    for (let cut = 1; cut < cuts.length; cut++) {
      const left = cuts[cut - 1];
      const right = cuts[cut];
      const center = scene.point(s, (left + right) / 2, index, progress);
      parts.push({ s, index, left, right, depth: center[1] * .74 + center[2] * .67 + center[0] * .015 });
    }
  }
  parts.sort((a, b) => a.depth - b.depth);

  for (const { s, index, left, right } of parts) {
    const rear = s - pitch * .55;
    const front = s + pitch * .55;
    const a = scene.point(rear, left, index, progress);
    const b = scene.point(rear, right, index, progress);
    const c = scene.point(front, left, index, progress);
    const [x, y] = project(a);
    const [bx, by] = project(b);
    const [cx, cy] = project(c);
    context.setTransform((bx - x) * dpr, (by - y) * dpr, (cx - x) * dpr, (cy - y) * dpr, x * dpr, y * dpr);

    context.globalAlpha = scene.opacity * bamboo;
    const sourceX = (left + halfWidth) / (2 * halfWidth) * texture.width;
    const sourceWidth = (right - left) / (2 * halfWidth) * texture.width;
    context.drawImage(texture, sourceX, index * row, sourceWidth, row, 0, 0, 1.002, 1);
    const slope = (c[2] - a[2]) / pitch;
    const wall = Math.abs(b[2] - a[2]) / (right - left);
    const faceShade = Math.max(0, slope) * .39;
    context.globalAlpha = bamboo * clamp(.20 + faceShade + wall * .23);
    context.fillStyle = '#211309';
    context.fillRect(0, 0, 1.002, 1);
    context.globalAlpha = bamboo * .45;
    context.fillStyle = '#744625';
    context.fillRect(0, .83, 1, .17);

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const edge of [left, right]) {
      if (Math.abs(edge) !== halfWidth) continue;
      const [tipX, tipY] = project(scene.point(s, edge, index, progress));
      context.globalAlpha = scene.opacity * bamboo;
      context.fillStyle = slope > .45 ? '#805837' : '#b9814d';
      context.beginPath();
      context.ellipse(tipX, tipY, 3 * scale, 4.1 * scale, rotation, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (scene === scenes.fire) {
    const nozzle = firingSlat(length * .24, halfWidth, progress);
    drawFlames(context, project, scale, progress, nozzle);
    flight?.draw(canvas, project(nozzle), progress);
  }
  if (scene === scenes.tie) {
    drawCords(context, project, scale, progress);
    function locate(group, row) {
      const index = 11 + group * 15;
      const point = standingSlat((index + .5) * pitch, row ? 43 : -117, index, progress);
      point[2] += 19;
      return point;
    }
    drawCaughtRolls(context, project, locate, width, scale, progress);
  }
  if (finish > 0) drawPackage(context, project, scale, rotation, finish);
  context.globalAlpha = 1;
}

function drawCords(context, project, scale, progress) {
  const tension = tensionAt(progress);
  const travel = ease((progress + .025) / .31);
  const slack = (1 - tension) * (1 - .33 * travel);
  for (const height of [100, 197]) {
    const points = [];
    const end = Math.round(20 + travel * (slats - 21));
    for (let i = 0; i <= end; i++) {
      const sag = Math.sin(Math.PI * i / end) * (height === 100 ? 51 : 74) * slack;
      const x = (height - sag) / .53 - halfWidth;
      const point = standingSlat((i + .5) * pitch, x, i, progress);
      point[1] += 9;
      point[2] += 1;
      points.push(point);
    }

    const begin = points[0];
    const last = points[points.length - 1];
    points.unshift([begin[0] - 50 + 32 * tension, begin[1] + 19, begin[2] - 32 * slack - 6]);
    points.push([last[0] + 59 - 39 * tension, last[1] + 19, last[2] - 28 * slack - 7]);

    context.save();
    context.globalAlpha = 1;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.lineWidth = Math.max(1.4, 7.5 * scale);
    context.strokeStyle = '#2c1b12';
    context.stroke();
    context.lineWidth = Math.max(.8, 4.8 * scale);
    context.strokeStyle = '#ead1a8';
    context.stroke();
    context.setLineDash([Math.max(.7, 2.3 * scale), Math.max(.9, 2.9 * scale)]);
    context.lineWidth = Math.max(.5, 1.8 * scale);
    context.strokeStyle = '#a77551';
    context.stroke();
    context.restore();
  }
}

function drawPackage(context, project, scale, rotation, finish) {
  const colors = getComputedStyle(document.documentElement);
  const surface = colors.getPropertyValue('--surface').trim();
  const lid = colors.getPropertyValue('--surface-up').trim();
  const sand = colors.getPropertyValue('--sand').trim();
  const logo = colors.getPropertyValue('--sand-light').trim();

  function face(points, fill, edge) {
    context.beginPath();
    for (const [index, point] of points.entries()) {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
    if (fill) {
      context.fillStyle = fill;
      context.fill();
    }
    if (edge) {
      context.strokeStyle = edge;
      context.lineWidth = Math.max(.5, 1.6 * scale);
      context.stroke();
    }
  }

  context.save();
  context.globalAlpha = finish;
  face([[-168, 104, 0], [168, 104, 0], [168, 104, 67], [-168, 104, 67]], sand);
  face([[168, 104, 0], [168, -116, 0], [168, -116, 67], [168, 104, 67]], '#a77950');
  face([[-170, 107, 68], [170, 107, 68], [170, -117, 68], [-170, -117, 68]], lid, sand);
  face([[-168, 105, 59], [168, 105, 59], [170, 107, 68], [-170, 107, 68]], surface);
  face([[168, 105, 59], [168, -116, 59], [170, -117, 68], [170, 107, 68]], surface);
  face([[-151, 89, 68], [151, 89, 68], [151, -99, 68], [-151, -99, 68]], '', '#b691657f');

  const [x, y] = project([0, -3, 69]);
  context.translate(x, y);
  context.rotate(rotation);
  context.scale(1, .73);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '850 ' + Math.max(7, Math.round(scale * 62)) + 'px Golos, sans-serif';
  context.fillStyle = logo;
  context.fillText('MAKI.', 0, 0);
  context.restore();
}

function createScene(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  const scene = scenes[canvas.dataset.mat];
  let width, height, dpr, frame, started;
  let progress = 0;
  let inView = false;
  let played = false;

  function draw(time) {
    frame = undefined;
    if (!width || !height || !texture.naturalWidth) return;
    if (motion.matches) {
      paint(canvas, context, scene, width, height, dpr, 1);
      return;
    }
    if (inView && !played) {
      started ??= time;
      progress = clamp((time - started) / scene.duration);
      played = progress === 1;
    }
    paint(canvas, context, scene, width, height, dpr, ease(progress));
    if (inView && !played) schedule();
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(draw);
  }

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    schedule();
  }

  function visit(entry) {
    if (!entry.isIntersecting) {
      if (scene === scenes.fire) flight?.clear();
      inView = false;
      started = undefined;
      progress = 0;
      played = false;
      return;
    }
    if (entry.intersectionRatio >= .42) {
      inView = true;
      schedule();
    }
  }
  return { canvas, measure, visit, schedule };
}

const instances = [...document.querySelectorAll('[data-mat]')].map(createScene).filter(Boolean);
const byCanvas = new Map(instances.map(instance => [instance.canvas, instance]));

texture.addEventListener('load', () => {
  for (const instance of instances) instance.measure();
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(entries => entries.forEach(entry => byCanvas.get(entry.target).measure()));
    for (const { canvas } of instances) sizes.observe(canvas);
  } else {
    window.addEventListener('resize', () => instances.forEach(instance => instance.measure()));
  }
  if ('IntersectionObserver' in window) {
    let visibility;
    function observeVisibility() {
      visibility?.disconnect();
      // Start after the scene moves out of the bottom edge of the viewport.
      const inset = Math.round(innerHeight * .24);
      visibility = new IntersectionObserver(entries => {
        for (const entry of entries) byCanvas.get(entry.target).visit(entry);
      }, { rootMargin: '0px 0px -' + inset + 'px', threshold: [0, .42] });
      for (const { canvas } of instances) visibility.observe(canvas);
    }
    observeVisibility();
    window.addEventListener('resize', observeVisibility);
  } else {
    for (const instance of instances) instance.visit({ isIntersecting: true, intersectionRatio: 1 });
  }
  motion.addEventListener('change', () => instances.forEach(instance => instance.schedule()));
}, { once: true });
texture.src = 'media/bamboo.webp';
