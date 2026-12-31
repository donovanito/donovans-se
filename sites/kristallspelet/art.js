const $ = (s) => document.querySelector(s),
  world = $("#world"),
  screenCtx = world.getContext("2d"),
  bg = document.createElement("canvas");
let c = screenCtx,
  W,
  H,
  seed = 1;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  R = (n) => Math.floor(rand() * n);
function box(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function poly(color, ...p) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fill();
}
function glow(x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  box(x - r, y - r, r * 2, r * 2, g);
}
const ink = "#041026",
  white = "#efffff";
function sprite(x, y, rows, palette) {
  rows.split(" ").forEach((line, j) =>
    [...line].forEach((v, i) => {
      if (v != ".") box(x + i, y + j, 1, 1, palette[v] || ink);
    }),
  );
}
const coin =
  "....kkkkkk.... ..kkyyyyyykk.. .kywwyyyyooyk. .kwyoooooyyok. kyyooyyyyoyyok kyyoyywyyoyyok kyyoyywyyoyyok kyyoyyyyyoyyok kyyoyyoyooyyok koyyoooooyyyok .koyyyyyyyook. .kkooooooookk. ..kkkkkkkkkk..";
const pick =
  "....kkkkkk.... ..kkwwwwaakk.. .kwwwbbyaawwk. kwwbkkyoykbawk kbkkkyoyk.kkbk kk..yoyk....kk ...kyok....... ..kyoyk....... .kyoyk........ kyoyk......... kook.......... .kk...........";
const colors = {
  y: "#ffcd28",
  o: "#be5919",
  w: white,
  a: "#9ecde4",
  b: "#49719b",
  r: "#ed6732",
  l: "#ff9c46",
  t: "#774328",
};
const gems = [
  ["Diamant", 100, "#27ecff", "#0985ee", "#1237a6"],
  ["Ametist", 35, "#d789ff", "#963afb", "#4a138e"],
  ["Guld", 50, "#ffdf39", "#ff8a08", "#aa3913"],
  ["Smaragd", 60, "#4dffab", "#00bf79", "#006369"],
  ["Rubin", 75, "#ff6886", "#ea174d", "#a20c56"],
  ["Safir", 45, "#63abff", "#354bff", "#2419b1"],
];
function diamond(x, y, i) {
  const [, , a, b, d] = gems[i];
  sprite(
    x,
    y,
    "...aaaaaaaa... ..awwawwwaaa.. .awaawwaaaaba. awaaaaaaaaaaab bbbwwwwwwwwbbb .abbwaaaabaad. ..abbwaabaab.. ...abbwaabb... ....abbabb.... .....abba..... ......ab......",
    { a, b, d, w: white },
  );
}
function icon(el, name) {
  el.width = el.height = 16;
  c = el.getContext("2d");
  if (name === "coin" || name === "pick")
    sprite(1, 2, name === "coin" ? coin : pick, colors);
  else if (name === "bag")
    sprite(
      1,
      0,
      "....kkkkkk.... ...kttttttk... ..kkkrrrrkkk.. .krlllllllrrk. .klylllllllrk. .klrrrrrrrrtk. kkttrrrrrrttkk krktttyytttkrk klkrrkyykrrklk klkllllllllkrk krklrrrrrrrktk ktkryrrrrrtktk .kkrrrrrrttkk. ..kttttttttk.. ...kkkkkkkk... ",
      colors,
    );
  else if (name === "pause") {
    box(3, 2, 4, 12, white);
    box(10, 2, 4, 12, white);
  } else if (name === "sound" || name === "mute") {
    sprite(
      0,
      2,
      "......w .....ww ....www wwwwwww wwwwwww wwwwwww wwwwwww wwwwwww wwwwwww ....www .....ww ......w",
      colors,
    );
    sprite(
      9,
      3,
      name === "sound"
        ? "..ww ...ww w...ww ww..ww ww..ww ww..ww w...ww ...ww ..ww"
        : "...... ww..ww .wwww. ..ww.. .wwww. ww..ww",
      colors,
    );
  } else if (["left", "right", "up", "down"].includes(name)) {
    c.translate(8, 8);
    c.rotate((Math.PI / 2) * ["up", "right", "down", "left"].indexOf(name));
    for (let i = 0; i < 7; i++) box(-i - 1, i - 6, 2 * i + 2, 1, white);
    box(-3, 1, 6, 5, white);
  } else diamond(1, 3, name);
  c = screenCtx;
}
function star(x, y, n = 2) {
  box(x - n, y, n * 2 + 1, 1, white);
  box(x, y - n, 1, n * 2 + 1, white);
  if (n > 2) box(x - 1, y - 1, 3, 3, white);
}
function crystal(x, y, i, s = 1) {
  const [, , a, b, d] = gems[i];
  c.save();
  c.translate(Math.round(x), y);
  c.scale(s, s);
  glow(0, -10, 33, a + "66");
  for (const [u, h, w, k] of [
    [-5, 16, 5, -8],
    [6, 19, 5, 7],
    [0, 26, 6, 1],
    [-8, 10, 4, -6],
    [5, 11, 4, 4],
  ]) {
    const t = u + k;
    poly(d, u - w, 0, t - w, -h + 6, t, -h, t + w, -h + 6, u + w, 0);
    poly(a, u - w, 0, t - w, -h + 6, t, -h, t + w, -h + 6, u, 0);
    poly(b, u, 0, t, -h + 7, t + w, -h + 6, u + w, 0);
    poly(white, t - w, -h + 6, t, -h, t, -h + 6, u - w + 1, -3);
    poly(a, t, -h, t + w, -h + 6, t, -h + 7);
    box(t, -h, 1, 2, white);
  }
  for (let j = -14; j <= 14; j += 4) {
    box(j, -2, 4, 3, d);
    box(j, -3, 3, 2, j % 3 ? b : a);
  }
  c.restore();
}
function lantern(x, y) {
  glow(x, y, 27, "#ff972a63");
  box(x - 3, y - 6, 7, 12, ink);
  box(x - 4, y - 5, 9, 2, "#ac5933");
  box(x - 4, y + 4, 9, 2, "#995129");
  box(x - 2, y - 3, 5, 7, "#ff8515");
  box(x - 1, y - 2, 3, 5, "#fffa8a");
  glow(x, y, 13, "#ffbd3944");
}
function ladder(x, y, z) {
  for (let u of [x - 7, x + 5]) {
    box(u - 1, y - 5, 5, z - y + 5, ink);
    box(u, y - 5, 3, z - y + 5, "#71351d");
    box(u, y - 5, 1, z - y + 4, "#e69b4a");
  }
  for (let v = z - 5; v >= y - 3; v -= 7) {
    box(x - 9, v - 1, 19, 5, ink);
    box(x - 8, v, 17, 3, "#9b4f27");
    box(x - 8, v, 17, 1, "#ffd174");
    box(x - 6, v + 1, 1, 1, ink);
    box(x + 6, v + 1, 1, 1, ink);
  }
}
function plant(x, y, size, a, b) {
  for (let j = -2; j <= 2; j++) {
    let u = x,
      h = R(size) + 4;
    for (let v = 0; v < h; v++) {
      u += Math.sin(v * 0.45 + j) * 0.58 + j * 0.16;
      box(u, y - v, 2, 1, a);
      if (v % 4 === 0) box(u + (v % 8 ? -2 : 1), y - v, 3, 2, b);
    }
  }
}
function rock(x, y, w, h, p) {
  const q = Math.min(4, Math.floor(w / 4));
  box(x + q, y, w - q * 2, h, p[0]);
  box(x, y + q, w, h - q * 2, p[0]);
  box(x + q, y + 1, w - q * 2, 2, p[1]);
  box(x + 1, y + q, q, Math.max(1, h / 2 - q), p[1]);
  box(x + w / 2, y + h - 4, w / 3, 3, p[2]);
}
function shelf(l, r, y, floor) {
  for (let x = l; x < r; x += 6 + R(15)) {
    const h = 12 + R(19);
    box(x, y, 7, h, "#08132f");
    box(x + 2, y, 3, h + 5, "#08132f");
    if (R(3) === 0) plant(x, y, 14, "#087a80", "#14aca1");
  }
  box(l, y, r - l, floor ? H : 17, ink);
  for (let row = 0; row < (floor ? 10 : 2); row++) {
    for (let x = l + R(5); x < r - 5; ) {
      const w = Math.min(r - x, 10 + R(19));
      rock(
        x,
        y + 2 + row * 10,
        w,
        10 + R(6),
        row === 0
          ? ["#263455", "#465477", "#13213e"]
          : ["#101d39", "#1c2b4a", "#08132b"],
      );
      x += w + 1;
    }
  }
  for (let x = l; x < r; x += 3) {
    let h = 2 + R(5);
    box(x, y - 1, 3, h + 2, "#105265");
    box(x, y - 1, 3, h, "#0d988b");
    box(x, y - 1, 3, 1 + R(2), "#55e4b7");
    if (R(8) === 0) {
      box(x, y + 2, 1, 7 + R(10), "#0ea58c");
      box(x - 1, y + 6, 3, 2, "#0abb97");
    }
  }
}
function background(levels, ladders) {
  bg.width = W;
  bg.height = H;
  c = bg.getContext("2d");
  seed = 842;
  let g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#039ebf");
  g.addColorStop(0.58, "#064574");
  g.addColorStop(1, "#061630");
  box(0, 0, W, H, g);
  glow(W * 0.51, 0, H * 0.69, "#40fffabb");
  for (let j = 0; j < 20; j++) {
    let x = W * (0.25 + rand() * 0.63),
      w = R(30);
    poly(
      "#97fffa11",
      x,
      0,
      x + w,
      0,
      x + w - H * 0.35,
      H * 0.74,
      x - H * 0.42,
      H * 0.74,
    );
  }
  for (let j = 0; j < 250; j++)
    box(R(W), R(19), 2 + R(19), 1 + R(2), "#aaffff48");
  for (let layer = 0; layer < 3; layer++) {
    const color = ["#086488", "#084369", "#08274c"][layer];
    let y = H * 0.52;
    for (let x = 0; x < W; x += 4) {
      y += R(11) - 5;
      y += (H * (0.51 + layer * 0.14) - y) * 0.1;
      let h = y + Math.sin(x * 0.05) * 9;
      box(x, h, 4, H, color);
      if (!R(6)) {
        box(x, h - R(24), 5, H, color);
        plant(x, h - 12, 13, color, color);
      }
    }
  }
  for (let side of [0, 1]) {
    c.save();
    if (side) {
      c.translate(W, 0);
      c.scale(-1, 1);
    }
    for (let j = 0; j < 3; j++) {
      let color = ["#075073", "#0a315a", "#071933"][j];
      for (let x = 0; x < W * (0.51 - j * 0.065); x += 4) {
        const h =
          H *
            (0.035 +
              Math.pow(1 - x / (W * (0.54 - j * 0.06)), 3) *
                (0.99 - j * 0.24)) +
          R(9);
        box(x, 0, 4, h, color);
        if (!R(3)) {
          let d = R(30);
          box(x, h - 3, 3, d, color);
          box(x + 1, h - 3, 1, d + 6, color);
        }
      }
    }
    for (let y = 0; y < H; y += 9) {
      let w = W * (0.06 + 0.024 * Math.cos(y * 0.055)) + R(9);
      box(0, y, w, 12, ink);
      for (let x = -5; x < w - 7; x += 15)
        rock(x, y, 14 + R(6), 11 + R(6), ["#112141", "#203457", "#07162d"]);
      if (!R(3)) plant(w, y, 18, "#065062", "#087181");
    }
    for (let x = 0; x < W * 0.34; x += 9) {
      let h = H * 0.07 + R(15);
      box(x, 0, 10, h, ink);
      box(x + 2, h, 5, R(10), ink);
      if (!R(3))
        for (let v = 0; v < 30; v += 3) {
          box(x, h + v, 1, 4, "#09646e");
          box(x + (v % 2 ? -2 : 0), h + v, 3, 2, "#0e827c");
        }
    }
    c.restore();
  }
  for (let j = 0; j < 420; j++) box(R(W), R(H), 1, 1, "#87efff64");
  levels.forEach((ls, i) => ls.forEach(([l, r, y]) => shelf(l, r, y, i === 0)));
  ladders.forEach(([x, i]) => ladder(x, levels[i + 1][0][2], levels[i][0][2]));
  for (let x of [0.085, 0.915]) lantern(Math.round(W * x), levels[0][0][2] - 7);
  for (let x of W < 300 ? [] : [0.12, 0.88])
    lantern(Math.round(W * x), levels[2][0][2] - 7);
  for (let x = 0; x < W; x += 4) box(x, H * 0.84 + R(9), 4, H, "#020d21b0");
  c = screenCtx;
}
