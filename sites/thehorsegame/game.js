const $ = (s) => document.querySelector(s);
const dialog = $("dialog");
const icon = (i, style = "") =>
  `<img alt="" src="i${i}.webp" style="${style}">`;
const portrait = (i) => `<img alt="" src="horse${i}.webp">`;
const clean = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const makeHorse = (name, look) => ({
  name,
  look,
  energy: 75,
  speed: 40,
  bond: 55,
  level: 1,
  gear: [-1, -1, 0],
  wins: 0,
  boost: 0,
});
let state = {
  horses: ["Luna", "Snöflinga", "Midnatt", "Sol"].map(makeHorse),
  index: 0,
  coins: 120,
  owned: [
    [0, 1],
    [0, 1],
    [0, 1],
  ],
};
try {
  state = JSON.parse(localStorage.getItem("horsegame1")) || state;
} catch {}
let horse = state.horses[state.index],
  timer,
  frame;
const speed = () => Math.min(100, horse.speed + horse.boost);
const tint = (n) => "filter:hue-rotate(" + n * 48 + "deg)";
const total = () => state.horses.reduce((sum, h) => sum + h.wins, 0);
function save() {
  try {
    localStorage.setItem("horsegame1", JSON.stringify(state));
  } catch {
    alert(
      "Spelet kunde inte sparas. Kontrollera ledigt utrymme och webbläsarens inställningar.",
    );
  }
}
function toast(msg) {
  clearTimeout(timer);
  $("#toast").textContent = msg;
  timer = setTimeout(() => ($("#toast").textContent = ""), 1900);
}
function render() {
  horse = state.horses[state.index];
  $("#wins span").textContent = total();
  $("#cash span").textContent = state.coins;
  $("#horse").src = "horse" + horse.look + ".webp";
  ["#saddle", "#bridle"].forEach((id, i) => {
    $(id).hidden = horse.gear[i] < 0;
    $(id).style = tint(horse.gear[i]);
  });
  $("#stats").innerHTML =
    `<button id="name" aria-label="Byt namn på hästen">${clean(horse.name)}<svg viewBox="0 0 24 24"><path d="M2 17v5h5L20 9l-5-5zM17 2l2-2 5 5-2 2z"/></svg></button><div class="level"><b>★</b> Nivå ${horse.level}</div>` +
    [
      ["Energi", horse.energy, "#64bd51", "⚡︎"],
      ["Fart", speed(), "#42b9eb", "➤"],
      ["Vänskap", horse.bond, "#fa5686", "♥"],
    ]
      .map(
        ([label, value, color, symbol]) =>
          `<div style="--color:${color}"><div class="stat"><i>${symbol}</i>${label}<strong>${value}</strong></div><div class="track"><div style="width:${value}%"></div></div></div>`,
      )
      .join("");
  $("#name").onclick = () => edit(false);
  $("aside").innerHTML = ["Mata", "Vattna", "Borsta"]
    .map(
      (label, i) =>
        `<button class="action"><span>${icon(i + 4, i === 2 ? tint(horse.gear[2]) : "")}</span>${label}</button>`,
    )
    .join("");
  document
    .querySelectorAll(".action")
    .forEach((b, i) => (b.onclick = () => care(i)));
  save();
}
function choose(index) {
  state.index = (index + state.horses.length) % state.horses.length;
  dialog.close();
  render();
}
$("#prev").onclick = () => choose(state.index - 1);
$("#next").onclick = () => choose(state.index + 1);
$("#pet").onclick = () => care(3);
function care(i) {
  const before = [horse.energy, speed(), horse.bond];
  if (i < 2) {
    horse.energy = Math.min(100, horse.energy + (i ? 20 : 15));
    horse.boost = Math.min(15, horse.boost + (i ? 3 : 5));
  } else horse.bond = Math.min(100, horse.bond + (i === 2 ? 10 : 4));
  const diff = [horse.energy, speed(), horse.bond].map((n, j) => n - before[j]);
  toast(
    diff
      .map((n, j) =>
        n ? "+" + n + " " + ["energi", "fart", "vänskap"][j] : "",
      )
      .filter(Boolean)
      .join("  ·  ") || (i < 2 ? "Mätt och pigg!" : "Bästa vänner! ♥"),
  );
  $("#pet").animate(
    [
      { transform: "translateY(0)" },
      { transform: "translateY(-10px)" },
      { transform: "translateY(0)" },
    ],
    380,
  );
  render();
}
function modal(title, html, actions = []) {
  toast("");
  dialog.innerHTML =
    '<button class="close" aria-label="Stäng">×</button><h2>' +
    title +
    "</h2>" +
    html;
  $(".close").onclick = () => dialog.close();
  dialog
    .querySelectorAll("[data-act]")
    .forEach((b) => (b.onclick = actions[+b.dataset.act]));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclose = () => cancelAnimationFrame(frame);
const btn = (label, i = 0, primary = true) =>
  `<button class="btn ${primary ? "primary" : ""}" data-act="${i}">${label}</button>`;
function boxes(page = Math.floor(state.index / 9)) {
  const start = page * 9,
    list = state.horses.slice(start, start + 9);
  modal(
    "Mina hästar",
    `<div class="grid">${list.map((h, i) => `<button data-act="${i + 3}" class="${start + i === state.index ? "selected" : ""}"><small>Box ${start + i + 1}</small>${portrait(h.look)}${clean(h.name)}</button>`).join("")}${Array(
      9 - list.length,
    )
      .fill('<button data-act="0">＋<small>Ledig box</small></button>')
      .join(
        "",
      )}</div><div class="row">${page ? btn("←", 1, false) : ""}${start + 9 < state.horses.length ? btn("→", 2, false) : ""}</div>` +
      btn("＋ Ny häst"),
    [
      () => edit(true),
      () => boxes(page - 1),
      () => boxes(page + 1),
      ...list.map((_, i) => () => choose(start + i)),
    ],
  );
}
function edit(fresh) {
  let look = fresh ? 0 : horse.look;
  modal(
    fresh ? "En ny häst" : "Byt namn",
    `<form>${fresh ? '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' + [0, 1, 2, 3].map((i) => `<button type="button" class="${i ? "" : "selected"}" aria-label="${["Brun", "Vit", "Svart", "Gul"][i]}">${portrait(i)}</button>`).join("") + "</div>" : ""}<input aria-label="Hästens namn" placeholder="Hästens namn" maxlength="14" required pattern=".*[^ ].*"><button class="btn primary">Spara</button></form>`,
  );
  $("input").value = fresh ? "" : horse.name;
  document.querySelectorAll("form .grid button").forEach(
    (b, i) =>
      (b.onclick = () => {
        look = i;
        $("form .selected").classList.remove("selected");
        b.classList.add("selected");
      }),
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("input").value.trim();
    if (!name) return;
    if (fresh) choose(state.horses.push(makeHorse(name, look)) - 1);
    else {
      horse.name = name;
      choose(state.index);
    }
  };
}
function shelf(tab = 0, info = "") {
  const names = [
    "Klassisk",
    "Rosé",
    "Solglimt",
    "Ängen",
    "Skogen",
    "Havet",
    "Skymning",
    "Måne",
    "Bär",
  ];
  const owned = state.owned[tab];
  modal(
    "Utrustning",
    `<div class="row">${["Sadlar", "Träns", "Borstar"].map((label, i) => btn(label, i, tab === i)).join("")}</div><p>${info || "På hyllan"} · ${state.coins} mynt</p><div class="grid">${names.map((name, i) => `<button data-act="${i + 3}" class="${horse.gear[tab] === i ? "selected" : ""}">${icon([1, 7, 6][tab], tint(i))}${name}<small>${horse.gear[tab] === i ? "Vald" : owned.includes(i) ? "Välj" : "Köp · " + i * 10 + " mynt"}</small></button>`).join("")}</div>` +
      (tab < 2 ? btn("Ta av", 12, false) : ""),
    [
      ...[0, 1, 2].map((i) => () => shelf(i)),
      ...names.map((name, i) => () => {
        if (!owned.includes(i)) {
          if (state.coins < i * 10) return shelf(tab, "Tävla för fler mynt");
          state.coins -= i * 10;
          owned.push(i);
        }
        horse.gear[tab] = i;
        render();
        shelf(tab, name + " vald");
      }),
      () => {
        horse.gear[tab] = -1;
        render();
        shelf(tab);
      },
    ],
  );
}
function intro(race) {
  const cost = race ? 30 : 15;
  const ready = horse.energy >= cost;
  modal(
    race ? "Stallcupen" : "Hoppträning",
    icon(race ? 3 : 2, "width:100px") +
      `<p>${clean(horse.name)} · ${horse.energy} energi</p><p>${race ? "Tävla mot två andra hästar. Fart och vänskap hjälper dig i loppet!" : "Träna för att höja hästens nivå och fart."}</p><p>Tryck på Hoppa när knappen blir grön. Hoppa över bommarna och vattnet hela vägen till mål!</p>` +
      btn(
        ready
          ? (race ? "Starta lopp" : "Börja träna") + " · −" + cost + " energi"
          : "Ge hästen mat eller vatten",
      ),
    [() => (ready ? play(race, cost) : dialog.close())],
  );
}
// Side view of a galloping horse. Each pair of legs swings from its own joint.
function rider(look, i) {
  const coat = ["#b85c2c", "#fff7e9", "#534352", "#ecad52"][look];
  const mane = ["#53251b", "#ac9b92", "#261e31", "#fff1b7"][look];
  const silk = ["#ff4086", "#4783e8", "#8863c9"][i];
  return `<svg viewBox="0 0 124 108" aria-hidden="true" fill="${coat}" stroke="#422237" stroke-linejoin="round" stroke-width="2">
<path fill="${mane}" d="M37 55Q26 42 13 59L1 65Q9 71 24 61L9 73Q25 74 37 55Z"/>
${[0, 1, 2, 3]
  .map(
    (
      n,
    ) => `<g class="limb" style="transform-origin:${n % 2 ? 78 : 39}px 65px;animation-delay:-${[0, 0.13, 0.26, 0.39][n]}s" opacity="${n < 2 ? 0.83 : 1}">
<path d="${n % 2 ? "M72 63L80 85 77 103H86L87 82 84 61" : "M34 61L26 84 31 104H40L35 85 46 69"}"/>
<rect fill="#382537" x="${n % 2 ? 77 : 31}" y="100" width="10" height="5"/></g>`,
  )
  .join("")}
<path d="M32 68C20 39 61 53 73 49L94 25 103 34Q92 44 89 63Q86 80 65 76L42 73Q34 75 32 68"/>
<path fill="${mane}" d="M98 27Q83 19 71 37L78 36 62 48 78 46Z"/>
<path d="M89 36L92 21 98 27 104 18 105 29 121 41Q122 52 112 50L99 42"/>
<circle cx="104" cy="34" r="2"/><path fill="none" d="M111 37L106 48Q94 61 78 38"/>
<path fill="${silk}" d="M44 50H70V64Q52 70 44 61Z"/>
<path stroke-width="9" stroke-linecap="round" d="M48 50H67"/>
<path fill="#fff5df" d="M52 48L68 51 65 69 58 67 59 57 47 54Z"/>
<path fill="#332535" d="M58 60H66L65 67 71 71H56Z"/>
<path fill="${silk}" d="M46 47Q55 22 67 23L80 36 77 41 65 34 58 49Z"/>
<circle cx="69" cy="17" r="9" fill="#ffc795"/>
<path fill="#372543" d="M57 16Q59 -3 77 7L83 15Z"/>
</svg>`;
}
function play(race, cost) {
  const course = race ? [2, 3.8, 5.8, 7.7, 9.5] : [2, 4.3, 6.6, 8.9];
  const finish = course.at(-1) + 1.55;
  const names = ["Du", "Clover", "Power"].slice(0, race ? 3 : 1);
  const runners = names.map((name, i) => ({
    name,
    x: 0,
    pace: i ? 0.97 + i * 0.025 + Math.random() * 0.045 : 0.93 + speed() * 0.002,
    next: 0,
    air: 0,
    slow: 0,
    hits: 0,
    done: false,
  }));
  const jumpRange = 0.84 + horse.bond * 0.0025;
  modal(
    race ? "Stallcupen" : "Hoppträning",
    `
 <div id="field" class="${race ? "cup" : "solo"}">
 <div class="hills"></div>
 ${runners
   .map(
     ({ name }, i) => `<div class="lane">
 <div class="scenery">${course.map((x, j) => (j === 2 ? '<span class="water"></span>' : icon(2))).join("")}<span class="goal">${i ? "" : "<em>MÅL</em>"}</span></div>
 <div class="runner">${rider((horse.look + i) % 4, i)}</div><b>${name}</b></div>`,
   )
   .join("")}
 </div><div id="score" aria-live="polite">Gör dig redo!</div>` + btn("Hoppa!"),
    [jump],
  );
  const field = $("#field"),
    button = $("dialog .primary"),
    score = $("#score");
  const lanes = [...field.querySelectorAll(".lane")];
  const player = runners[0];
  let last = performance.now(),
    elapsed = 0,
    place = 0,
    started = false;
  function jump() {
    if (!started || player.air > 0 || player.done) return;
    player.air = 1.2;
    button.classList.remove("go");
  }
  field.onclick = jump;
  function tick(now) {
    if (!dialog.open || !field.isConnected) return;
    const dt = Math.max(0, Math.min(0.15, (now - last) / 1000));
    last = now;
    elapsed += dt;
    if (elapsed < 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    if (!started) {
      started = true;
      horse.energy -= cost;
      render();
    }
    const unit = field.clientWidth / 3.3;
    const camera = Math.min(player.x, finish - 1.6);
    runners.forEach((r, i) => {
      const lane = lanes[i];
      const target = course[r.next];
      if (!r.done) {
        r.slow = Math.max(0, r.slow - dt);
        r.air = Math.max(0, r.air - dt);
        if (i && target - r.x < 0.61 && target > r.x && !r.air) r.air = 1.2;
        r.x += dt * r.pace * (r.slow ? 0.35 : 1);
        if (r.x >= target) {
          const clear = r.air > 0.08 && r.air < 1.12;
          if (clear) r.hits++;
          else r.slow = 0.83;
          lane
            .querySelector(".scenery")
            .children[r.next++].classList.add(clear ? "cleared" : "fallen");
        }
        if (r.x >= finish) {
          r.done = true;
          r.time = elapsed - (r.x - finish) / r.pace;
        }
      }
      const arc = (4 * r.air * (1.2 - r.air)) / 1.44;
      const runner = lane.querySelector(".runner");
      runner.style.transform =
        "translateX(" +
        (r.x - camera) * unit +
        "px) translate(-50%," +
        -arc * 88 +
        "%) rotate(" +
        arc * (0.6 - r.air) * 35 +
        "deg)";
      runner.classList.toggle("air", r.air > 0);
      const scene = lane.querySelector(".scenery");
      scene.style.transform = "translateX(" + -camera * unit + "px)";
      [...course, finish].forEach(
        (x, j) => (scene.children[j].style.left = x * unit + "px"),
      );
    });
    const distance = course[player.next] - player.x;
    const ready =
      distance > 0.22 && distance < jumpRange * player.pace && !player.air;
    button.classList.toggle("go", !!ready);
    button.textContent = ready ? "Hoppa nu!" : "Hoppa!";
    score.textContent =
      (player.slow
        ? "Försök igen vid nästa hinder"
        : ready
          ? "Hoppa nu!"
          : player.air
            ? "I luften!"
            : "Klarade hinder") +
      " · " +
      player.hits +
      " / " +
      course.length;
    if (!player.done) {
      frame = requestAnimationFrame(tick);
      return;
    }
    place =
      1 + runners.slice(1).filter((r) => r.done && r.time < player.time).length;
    button.disabled = true;
    button.textContent = "I mål!";
    const prize = [0, 50, 30, 15][place];
    const gain = Math.min(100 - horse.speed, 2 + player.hits * 2);
    if (race) {
      state.coins += prize;
      if (place === 1) horse.wins++;
      horse.boost = 0;
    } else {
      horse.level++;
      horse.speed += gain;
    }
    render();
    setTimeout(() => {
      if (!dialog.open || !field.isConnected) return;
      modal(
        race
          ? ["", "Du vann!", "Andra plats!", "Tredje plats!"][place]
          : "Bra tränat!",
        icon(race ? 3 : 8, "width:110px") +
          `<p>${player.hits} av ${course.length} hinder klarade</p><p>${race ? "+" + prize + " mynt" : "Nivå " + horse.level + " · +" + gain + " i grundfart"}</p>` +
          btn("Till stallet") +
          btn(race ? "Tävla igen" : "Träna igen", 1, false),
        [() => dialog.close(), () => intro(race)],
      );
    }, 950);
  }
  frame = requestAnimationFrame(tick);
}
$("#settings").onclick = () =>
  modal(
    "The Horsegame",
    "<p>Skapat tillsammans med Stella ♥</p><p>Klappa hästen eller borsta den för att bli bättre vänner. Mat och vatten ger energi och extra fart fram till nästa lopp.</p><p>På iPhone öppnar du spelet i Safari och väljer Dela → Lägg till på hemskärmen.</p><p>Spelet sparas på den här enheten.</p>" +
      btn("Spela vidare"),
    [() => dialog.close()],
  );
$("#cash").onclick = () => shelf();
$("#wins").onclick = () =>
  modal(
    "Mina pokaler",
    icon(3, "width:100px") +
      "<p>Vunna lopp i stallet · " +
      total() +
      "</p><p>" +
      clean(horse.name) +
      " · " +
      horse.wins +
      "</p>" +
      btn("Tävla"),
    [() => intro(true)],
  );
$("nav").innerHTML = ["Stallet", "Hästar", "Utrustning", "Träna", "Tävla"]
  .map(
    (label, i) =>
      `<button>${i === 1 ? portrait(1) : icon([0, 0, 1, 2, 3][i])}${label}</button>`,
  )
  .join("");
document
  .querySelectorAll("nav button")
  .forEach(
    (b, i) =>
      (b.onclick = [
        stable,
        () => boxes(),
        () => shelf(),
        () => intro(false),
        () => intro(true),
      ][i]),
  );
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
function stable() {
  modal(
    "Mitt stall",
    `<div class="loft"><div class="window"></div></div><div class="aisle">
<div class="stalls">${state.horses.map((h, i) => `<button data-box="${i}" class="${i === state.index ? "chosen" : ""}">${portrait(h.look)}<span>${clean(h.name)}</span></button>`).join("")}</div>
<div class="rack">${["Borstar", "Träns", "Sadlar"].map((name, i) => `<button data-act="${3 + i}">${icon([6, 7, 1][i], tint(Math.max(0, horse.gear[2 - i])))}${name}</button>`).join("")}</div></div>
<p>Box ${state.index + 1} · ${clean(horse.name)}</p>` +
      btn("Se alla boxar") +
      btn("Ge alla hö och vatten", 1, false) +
      btn("Lägg till en häst", 2, false),
    [
      () => boxes(),
      () => {
        for (const h of state.horses) {
          h.energy = 100;
          h.boost = 15;
        }
        render();
        dialog.close();
        toast("Alla hästar är mätta och pigga!");
      },
      () => edit(true),
      () => shelf(2),
      () => shelf(1),
      () => shelf(0),
    ],
  );
  const stalls = $(".stalls");
  stalls.scrollTop = $(".chosen").offsetTop;
  stalls.onclick = (e) => {
    const b = e.target.closest("[data-box]");
    if (!b) return;
    state.index = Number(b.dataset.box);
    render();
    stable();
  };
}
