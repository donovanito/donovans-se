const dialog = $("dialog"),
  msg = $("#msg");
let data = { money: 0, bag: [], sound: true, power: 1 };
try {
  Object.assign(data, JSON.parse(localStorage.kristall));
} catch {}
document.querySelectorAll("[data-i]").forEach((el) => {
  const img = document.createElement("canvas");
  el.prepend(img);
  icon(img, el.dataset.i);
});
document.querySelectorAll("h1 canvas").forEach((el) => icon(el, 0));
function save() {
  try {
    localStorage.kristall = JSON.stringify(data);
  } catch {}
  for (let [id, value] of [
    ["money", data.money],
    ["bag", data.bag.length + "/10"],
  ]) {
    const el = $("#" + id);
    el.replaceChildren(el.firstChild, String(value));
  }
  icon($("#sound canvas"), data.sound ? "sound" : "mute");
}
save();
let audio, timeout;
function beep(f, end = f, t = 0.12) {
  if (!audio || !data.sound) return;
  const o = audio.createOscillator(),
    g = audio.createGain(),
    now = audio.currentTime;
  o.type = "triangle";
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(end, now + t);
  g.gain.value = 0.18;
  g.gain.exponentialRampToValueAtTime(0.001, now + t);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(now + t);
}
function unlock() {
  if (window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume();
  }
}
document.addEventListener("pointerdown", unlock);
function say(s) {
  msg.textContent = s;
  msg.hidden = false;
  clearTimeout(timeout);
  timeout = setTimeout(() => (msg.hidden = true), 1800);
}
$("#sound").onclick = () => {
  data.sound = !data.sound;
  save();
  beep(540);
  say(data.sound ? "Ljud på" : "Ljud av");
};
let levels,
  ladders,
  x,
  y,
  level = 0,
  face = 1,
  climb = null,
  target = null,
  held = "",
  swing = 0,
  particles = [],
  time = 0,
  moving = false;
const nodes = [
  [0.165, 0, 2],
  [0.427, 0, 0],
  [0.79, 0, 4],
  [0.357, 1, 1],
  [0.65, 1, 3],
  [0.185, 2, 3],
  [0.36, 2, 4],
  [0.64, 2, 2],
  [0.824, 2, 1],
].map(([u, l, i]) => ({ u, l, i, hp: 3, wait: 0 }));
const Y = (l) => levels[l][0][2];
function resize() {
  const w = innerWidth,
    h = innerHeight,
    portrait = w / h <= 1.1;
  const scale = Math.min(w / 205, h / 222, Math.max(w / 520, h / 340));
  W = world.width = Math.round(w / scale);
  H = world.height = Math.round(h / scale);
  const top = Math.round(
    Math.max(
      H * 0.34,
      ($("header").getBoundingClientRect().bottom + 6) / scale + 28,
    ),
  );
  const bottom = Math.round(
    Math.min(H * 0.79, $("footer").getBoundingClientRect().top / scale - 12),
  );
  const mid = Math.round((top + bottom) / 2),
    px = (u) => Math.round(W * u);
  levels = [
    [[0, W, bottom]],
    [[px(0.148), px(0.852), mid]],
    [
      [0, px(0.42), top],
      [px(0.58), W, top],
    ],
  ];
  ladders = [
    [px(0.56), 0],
    [px(0.235), 1],
    [px(0.76), 1],
  ];
  nodes.forEach((n) => {
    n.x = px(
      portrait && n.l === 2 ? (n.u < 0.2 ? 0.1 : n.u > 0.8 ? 0.9 : n.u) : n.u,
    );
    n.y = Y(n.l);
  });
  x = px([0.303, 0.47, 0.3][level]);
  y = Y(level);
  climb = target = null;
  background(levels, ladders);
}
resize();
window.onresize = resize;
function miner() {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(face, 1);
  const step = moving ? Math.round(Math.sin(time * 19) * 2) : 0;
  box(-9, -2, 18, 3, "#020a1c88");
  for (let j of [-1, 1]) {
    let u = j * 4 + step * j;
    box(u - 3, -8, 7, 8, ink);
    box(u - 2, -7, 4, 4, "#308bea");
    box(u - 2, -3, 6, 2, "#95472c");
  }
  c.translate(
    0,
    moving ? -Math.abs(step) : Math.round(Math.sin(time * 3) * 0.65),
  );
  sprite(
    -11,
    -18,
    "..kkkkkkkkkkkk.... .krrrkyyyyyyyyk... krlrrkbybbbybbbk.. klrrkabybbbybbbk.. klrrkabywwbywbbk.. krrrkkaaaaaaaabk.. krrrkkybbbbbbbyk.. .kkkktkbbbbbbbk... ....kkktttytttk... ......kkkkkkkkk...",
    colors,
  );
  sprite(
    -10,
    -32,
    ".......kkkkkkk...... .....kkoyyyyyokk.... ....koyywwyyyyyok... ...koyywwyyyyyyyok.. ..koyyyyyyyyykkkyok. ..koyyyyyyyykwwwkik. ..koooooooookwwwkok. .kyyyyyyyyyyykkkyyyk .kkkkkkkkkkkkkkkkkkk ..ktttttlllllllllk.. ..kttttllwwllllwwk.. ..ktttlllwkllllwkk.. ..klltlllwkllllwkk.. ..klltrrlllllllllk.. ...kttrrllllkklllk.. ....kttlllllllllk... .....kktttllllkk.... .......kkkkkkk......",
    { ...colors, l: "#ffc481", r: "#f3864a" },
  );
  glow(4, -27, 15, "#fff38055");
  if (!climb) {
    c.save();
    c.translate(10, -12);
    c.rotate(0.02 + Math.sin((swing / 0.31) * Math.PI) * 1.2);
    c.scale(1.35, 1.35);
    sprite(-3, -11, pick, colors);
    c.restore();
    box(6, -14, 6, 6, ink);
    box(7, -13, 4, 4, "#ffb25d");
  }
  c.restore();
}
function burst(u, v, color) {
  for (let j = 0; j < 13; j++)
    particles.push({
      x: u,
      y: v,
      vx: Math.random() * 90 - 45,
      vy: -Math.random() * 65,
      t: 0.5,
      color: j % 3 ? color : white,
    });
}
function strike(n) {
  if (swing > 0) return;
  if (data.bag.length >= 10) {
    target = null;
    say("Full ryggsäck! Tryck på Sälj");
    return;
  }
  swing = 0.31;
  face = n.x > x ? 1 : -1;
  burst(n.x, n.y - 12, gems[n.i][2]);
  beep(230, 60);
  n.hp -= data.power;
  if (n.hp <= 0) {
    data.bag.push(n.i);
    save();
    n.wait = 12;
    target = null;
    say("+1 " + gems[n.i][0] + "   •   " + gems[n.i][1] + " mynt");
    beep(670, 1400, 0.32);
  }
}
function nearest(arr) {
  return arr.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
}
function route(l, u) {
  const a = ladders
    .filter(([v, i]) => i === Math.min(level, l))
    .sort((a, b) => Math.abs(a[0] - u) - Math.abs(b[0] - u));
  return a.find(([v]) => level !== 2 || v < W / 2 === x < W / 2);
}
function go(dir) {
  target = null;
  if (dir === "mine") {
    target =
      nearest(
        nodes.filter(
          (n) =>
            !n.wait &&
            n.l === level &&
            (level !== 2 || n.x < W / 2 === x < W / 2),
        ),
      ) || nodes.find((n) => !n.wait);
    if (!target) say("Nya kristaller växer snart!");
  } else if (dir === "up" || dir === "down") {
    const l = level + (dir === "up" ? 1 : -1);
    if (l < 0 || l > 2) {
      say(l < 0 ? "Du är längst ner" : "Du är högst upp");
      return;
    }
    const [v] = route(l, x);
    target = { x: v, l };
  } else {
    x += dir === "left" ? -2 : 2;
  }
}
function move(dt) {
  const speed = dt * 78;
  moving = false;
  swing = Math.max(0, swing - dt);
  if (climb) {
    y += Math.sign(Y(climb.l) - y) * Math.min(speed, Math.abs(Y(climb.l) - y));
    moving = true;
    if (y === Y(climb.l)) {
      level = climb.l;
      climb = null;
      beep(380, 530);
    }
    return;
  }
  let dx = 0;
  if (target) {
    let l = target.l;
    if (level === 2 && l === 2 && target.x < W / 2 !== x < W / 2) l = 1;
    if (level !== l) {
      const [v] = route(level + Math.sign(l - level), l === 2 ? target.x : x);
      dx = v - x;
      if (Math.abs(dx) < 1) {
        x = v;
        climb = { l: level + Math.sign(l - level) };
        return;
      }
    } else {
      dx = target.x - x;
      if ("i" in target) {
        if (Math.abs(dx) <= 20) {
          strike(target);
          return;
        }
      } else if (Math.abs(dx) < 1) target = null;
    }
  } else if (held === "left" || held === "right")
    dx = held === "left" ? -100 : 100;
  const [a, b] = levels[level][level === 2 && x > W / 2 ? 1 : 0];
  if (dx) {
    face = Math.sign(dx);
    moving = true;
  }
  x = Math.max(
    a + 10,
    Math.min(b - 10, x + face * Math.min(speed, Math.abs(dx))),
  );
}
function press(id) {
  held = id;
  if (!climb) go(id);
}
function release() {
  held = "";
}
for (let id of ["left", "right", "up", "down", "mine"]) {
  const el = $("#" + id);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    press(id);
  };
  el.onpointerup = el.onpointercancel = release;
  el.onclick = (e) => {
    if (!e.detail) go(id);
  };
}
window.onkeydown = (e) => {
  if (dialog.open || e.repeat) return;
  const id = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    " ": "mine",
  }[e.key];
  if (id) {
    e.preventDefault();
    unlock();
    press(id);
  }
  if (e.key === "Escape") $("#pause").click();
};
window.onkeyup = window.onblur = release;
world.onpointerdown = (e) => {
  const u = (e.clientX * W) / innerWidth,
    v = (e.clientY * H) / innerHeight;
  const n = nodes.find(
    (n) => !n.wait && Math.abs(n.x - u) < 20 && Math.abs(n.y - 12 - v) < 22,
  );
  if (n) {
    target = n;
    return;
  }
  for (const [a, i] of ladders)
    if (Math.abs(u - a) < 11 && v >= Y(i + 1) - 6 && v <= Y(i)) {
      target = { x: a, l: level <= i ? i + 1 : i };
      return;
    }
  const l = [0, 1, 2].sort(
    (a, b) => Math.abs(Y(a) - v) - Math.abs(Y(b) - v),
  )[0];
  const path = levels[l].find(([a, b]) => u >= a && u <= b);
  if (path)
    target = { x: Math.max(path[0] + 10, Math.min(path[1] - 10, u)), l };
};
function modal(title, content, actions) {
  held = "";
  dialog.innerHTML = "<h2>" + title + "</h2>" + content;
  for (let [label, fn, style] of actions) {
    const b = document.createElement("button");
    b.textContent = label;
    b.className = style || "";
    b.onclick = () => {
      dialog.close();
      fn?.();
    };
    dialog.append(b);
  }
  dialog.showModal();
}
function shop() {
  const total = data.bag.reduce((sum, i) => sum + gems[i][1], 0);
  const rows = [...new Set(data.bag)].map((i) => {
    const count = data.bag.filter((j) => j === i).length;
    return (
      '<div class="row"><canvas data-g="' +
      i +
      '"></canvas>' +
      count +
      " × " +
      gems[i][0] +
      "<span>" +
      count * gems[i][1] +
      " mynt</span></div>"
    );
  });
  let actions = [];
  if (total)
    actions.push([
      "Sälj allt för " + total + " mynt",
      () => {
        data.money += total;
        data.bag = [];
        save();
        beep(500, 1600, 0.5);
        burst(x, y - 30, "#ffbf24");
        say("+" + total + " mynt!");
        if (data.money >= 1000 && data.money - total < 1000)
          modal("Jätterik!", "Du har samlat över 999 mynt!", [
            ["Spela vidare", null, "gold"],
          ]);
      },
      "green",
    ]);
  const cost = data.power * 200;
  if (data.power < 3)
    actions.push([
      "Starkare hacka • " + cost + " mynt",
      () => {
        if (data.money < cost) {
          say("Du behöver " + (cost - data.money) + " mynt till");
          return;
        }
        data.money -= cost;
        data.power++;
        save();
        say("Starkare hacka!");
        beep(300, 900);
      },
      "gold",
    ]);
  modal(
    "Ryggsäck " + data.bag.length + "/10",
    (rows.join("") ||
      "<p>Tomt än så länge! Tryck på en kristall för att hacka.</p>") +
      "<p>Du har " +
      data.money +
      " mynt</p>",
    [...actions, ["Tillbaka"]],
  );
  dialog.querySelectorAll("canvas").forEach((el) => icon(el, +el.dataset.g));
}
$("#money").onclick = $("#bag").onclick = $("#sell").onclick = shop;
$("#pause").onclick = () =>
  modal(
    "Paus",
    "<p>Tryck på en kristall så går gubben dit och hackar. Du kan också använda pilarna och Hacka.</p><p>Sälj dina fynd och köp en starkare hacka. Kan du samla 1 000 mynt?</p><p>Spelidé och grottkarta av Gustav</p>",
    [["Fortsätt", null, "gold"]],
  );
function paint(dt) {
  time += dt;
  move(dt);
  c.drawImage(bg, 0, 0);
  for (let j = 1; j <= 22; j++) {
    const u = Math.round(
        W * (0.2 + 0.6 * (((j * 37) % 23) / 23)) + 9 * Math.sin(time + j),
      ),
      v = Math.round(H * 0.76 - ((time * 9 + j * 73) % (H * 0.65)));
    c.strokeStyle = "#8effff77";
    c.beginPath();
    c.arc(u, v, 1 + (j % 3), 0, 7);
    c.stroke();
    box(u - 1, v - 1, 1, 1, white);
  }
  for (let j = 0; j < 8; j++) {
    let u = Math.round((time * 9 + j * 67) % (W + 24)) - 12,
      v = Math.round(H * (0.18 + (j % 4) * 0.078) + Math.sin(time + j) * 3);
    sprite(
      u,
      v,
      "a....aaa... aa.aaaaaaa. aaaaaaaaaaa aa.aaaaaaa. a....aaa...",
      { a: "#05274899" },
    );
  }
  for (const n of nodes) {
    if (n.wait > 0) {
      n.wait = Math.max(0, n.wait - dt);
      if (!n.wait) {
        n.hp = 3;
        n.i = (n.i + 1) % 6;
      } else {
        crystal(n.x, n.y, n.i, 0.18);
        continue;
      }
    }
    crystal(n.x, n.y, n.i, (n.i === 0 ? 1.32 : 1) * (W < 300 ? 0.78 : 1));
    if (Math.sin(time * 3 + n.x) > 0.15) star(n.x - 9, n.y - 24, 2);
    if (Math.cos(time * 4 + n.x) > 0.6) star(n.x + 10, n.y - 19, 2);
    if (n.hp < 3) {
      box(n.x - 10, n.y - 35, 20, 4, ink);
      box(n.x - 9, n.y - 34, 6 * n.hp, 2, "#73ffe0");
    }
  }
  miner();
  particles = particles.filter((p) => {
    p.t -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 175 * dt;
    box(p.x, p.y, 2, 2, p.color);
    return p.t > 0;
  });
}
let last = 0;
function frame(t) {
  if (!dialog.open) paint(Math.min(0.05, (t - last) / 1000));
  last = t;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
