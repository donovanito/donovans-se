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
    race ? "Stallcupen" : "Tempoträning",
    icon(race ? 3 : 2, "width:100px") +
      `<p>${clean(horse.name)} · ${horse.energy} energi</p><p>${race ? "Tävla mot två andra hästar. Fart och vänskap hjälper dig i loppet!" : "Träna för att höja hästens nivå och fart."}</p><p>Tryck när markören är på grönt. Du får ${race ? 5 : 3} försök.</p>` +
      btn(
        ready
          ? (race ? "Starta lopp" : "Börja träna") + " · −" + cost + " energi"
          : "Ge hästen mat eller vatten",
      ),
    [() => (ready ? play(race, cost) : dialog.close())],
  );
}
function play(race, cost) {
  const rounds = race ? 5 : 3;
  const width = 30 + horse.bond * 0.12;
  const racers = [horse.look, (horse.look + 1) % 4, (horse.look + 2) % 4].slice(
    0,
    race ? 3 : 1,
  );
  let hits = 0,
    turn = 0,
    start = performance.now(),
    pos = 0,
    points = racers.map(() => 0);
  modal(
    race ? "Stallcupen" : "Tempoträning",
    racers
      .map(
        (look, i) =>
          `<div class="lane">${portrait(look)}<b>${["Du", "Blixten", "Vind"][i]}</b></div>`,
      )
      .join("") +
      `<div id="meter"><div style="width:${width}%"></div><i></i></div><p id="score">Tryck på grönt!</p>` +
      btn("Galoppera!"),
    [() => step()],
  );
  const lanes = dialog.querySelectorAll(".lane img");
  function tick(now) {
    if (!dialog.open) return;
    pos = 100 - Math.abs(100 - (((now - start) / 9) % 200));
    $("#meter i").style.left = pos + "%";
    if (now - start >= 2700) step(true);
    if (turn < rounds) frame = requestAnimationFrame(tick);
  }
  function step(missed = false) {
    if (turn >= rounds || !dialog.open) return;
    const hit = !missed && Math.abs(pos - 50) <= width / 2;
    if (hit) hits++;
    if (!turn) {
      horse.energy -= cost;
      save();
    }
    turn++;
    points[0] += 5 + speed() / 12 + (hit ? 9 : 0);
    if (race) {
      points[1] += 13 + Math.random() * 3;
      points[2] += 11 + Math.random() * 4;
    }
    lanes.forEach(
      (lane, i) =>
        (lane.style.left =
          "calc((100% - " +
          lane.offsetWidth +
          "px) * " +
          (points[i] * turn) / (Math.max(...points) * rounds) +
          ")"),
    );
    $("#score").textContent =
      (hit ? "Perfekt!" : "Miss!") +
      " · " +
      hits +
      " träffar på " +
      turn +
      " försök";
    start = performance.now();
    pos = 0;
    if (turn !== rounds) return;
    cancelAnimationFrame(frame);
    const place = 1 + points.slice(1).filter((p) => p > points[0]).length;
    const prize = race ? [0, 50, 30, 15][place] : 0;
    const gain = Math.min(100 - horse.speed, 2 + hits * 2);
    if (race) {
      state.coins += prize;
      if (place === 1) horse.wins++;
      horse.boost = 0;
    } else {
      horse.level++;
      horse.speed += gain;
    }
    render();
    const button = dialog.querySelector("[data-act]");
    button.disabled = true;
    button.textContent = "I mål!";
    setTimeout(() => {
      if (!button.isConnected || !dialog.open) return;
      modal(
        race
          ? ["", "Du vann!", "Andra plats!", "Tredje plats!"][place]
          : "Bra tränat!",
        icon(race ? 3 : 8, "width:110px") +
          `<p>${hits} av ${rounds} träffar</p><p>${race ? "+" + prize + " mynt" : "Nivå " + horse.level + " · +" + gain + " i grundfart"}</p>` +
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
    icon(0, "width:100px") +
      `<p>${state.horses.length} hästar · ${total()} vunna lopp</p><p>Du är i box ${state.index + 1} hos ${clean(horse.name)}.</p>` +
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
    ],
  );
}
