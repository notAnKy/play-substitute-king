"use strict";
const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/* ---- The trick: one turn of a real fight ---- */
const fight = $("fight"), say = $("say"), me = $("me"), foe = $("foe"), pow = $("pow");
const his = $("his"), mine = $("mine"), tray = $("tray"), play = $("play"), end = $("end"), card = $("card");
const MY_HP = 60, HIS_HP = 73, HIS_FULL = 525, HIT = 73, CARD = 6, SPARE = 4;
const pose = (who, name) => { who.src = `pictures/${who === me ? "stand_in" : "first_stand_in"}_${name}.webp`; };
let now;

function fresh() {
  now = { my: MY_HP, foe: HIS_HP, tray: SPARE, over: false };
  for (const img of [me, foe]) { img.parentElement.classList.remove("falls", "goes"); pose(img, "idle"); }
  turn();
  tell("Click the 73 above his head.");
}

/* The real rule: once per turn, and one of the two numbers must be in your tray. */
function turn() {
  Object.assign(now, { hit: HIT, card: CARD, traded: false, played: false, picked: null, busy: false });
  show();
}

function tell(text) { say.textContent = text; }

function show() {
  his.textContent = now.hit;
  tray.textContent = now.tray;
  mine.textContent = $("card-says").textContent = now.card;
  his.setAttribute("aria-label", `His number, ${now.hit}`);
  mine.setAttribute("aria-label", `The number on your card, ${now.card}`);
  tray.setAttribute("aria-label", `The number in your tray, ${now.tray}`);
  $("my-hp").textContent = `${now.my} / ${MY_HP}`;
  $("his-hp").textContent = `${now.foe} / ${HIS_FULL}`;
  $("my-bar").style.width = `${now.my / MY_HP * 100}%`;
  $("his-bar").style.width = `${now.foe / HIS_FULL * 100}%`;
  const still = now.busy || now.over;
  his.disabled = tray.disabled = still || now.traded;
  mine.disabled = still || now.traded || now.played;
  play.disabled = still || now.played;
  end.disabled = now.busy;
  end.textContent = now.over ? "Again" : "End turn";
  his.classList.toggle("picked", now.picked === his);
  mine.classList.toggle("picked", now.picked === mine);
  tray.classList.toggle("picked", now.picked === tray);
  const loaded = now.tray >= HIT;
  his.classList.toggle("call", !his.disabled && !loaded && now.picked !== his);
  tray.classList.toggle("call", !tray.disabled && now.picked !== tray && (loaded || now.picked === his));
  mine.classList.toggle("call", !mine.disabled && loaded && now.picked === tray);
  play.classList.toggle("call", now.card >= HIT && !play.disabled);
  end.classList.toggle("call", now.traded && now.card < HIT && !end.disabled && !now.over);
  card.classList.toggle("gone", now.played || now.over);
  $("move").style.visibility = now.over ? "hidden" : "";
  fight.classList.toggle("wait", !now.busy);
}

const PLACES = new Map([[his, "hit"], [mine, "card"], [tray, "tray"]]);

function pick(number) {
  if (now.picked === number) {
    now.picked = null;
    tell("Click a number to pick it.");
  } else if (now.picked && (now.picked === tray || number === tray)) {
    const [a, b] = [PLACES.get(now.picked), PLACES.get(number)];
    if (now[a] === now[b]) {
      now.picked = tray;
      tell("Both are 73. Click the 6 on your card.");
      return show();
    }
    [now[a], now[b]] = [now[b], now[a]];
    now.traded = true;
    now.picked = null;
    tell(now.card >= HIT ? "The 73 is on your card now. Click the card!"
      : now.tray >= HIT ? "Now he hits for 4, and you have the 73! Click End turn."
      : "Traded. You get one trade each turn.");
  } else {
    const other = now.picked;
    now.picked = number;
    tell(other ? "Not directly. One of them must be in your tray."
      : number === tray ? (now.tray >= HIT ? "Now click the 6 on your card." : "Now click his 73.")
      : `Now click the ${now.tray} in your tray.`);
  }
  show();
}

async function strike(who, whom, amount) {
  now.busy = true;
  show();
  pose(who, "windup");
  await wait(320);
  who.parentElement.classList.add("goes");
  await wait(200);
  pose(who, "strike");
  pose(whom, "flinch");
  const area = fight.getBoundingClientRect(), body = whom.getBoundingClientRect();
  pow.style.left = `${body.left - area.left + body.width / 2}px`;
  pow.style.top = `${body.top - area.top + body.height * .45}px`;
  pow.firstElementChild.textContent = `-${amount}`;
  pow.classList.add("on");
  if (whom === foe) now.foe = Math.max(0, now.foe - amount); else now.my = Math.max(0, now.my - amount);
  show();
  await wait(480);
  who.parentElement.classList.remove("goes");
  pose(who, "idle");
  await wait(280);
  pow.classList.remove("on");
  if ((whom === foe ? now.foe : now.my) > 0) pose(whom, "idle");
}

async function finish(loser, text) {
  now.over = true;
  loser.parentElement.classList.add("falls");
  now.busy = false;
  show();
  tell(text);
  end.focus({ preventScroll: true });
}

his.addEventListener("click", () => pick(his));
mine.addEventListener("click", () => pick(mine));
tray.addEventListener("click", () => pick(tray));
play.addEventListener("click", async () => {
  now.played = true;
  now.picked = null;
  tell(now.card >= HIT ? "Take that." : `Only ${now.card} damage. He did not even blink.`);
  await strike(me, foe, now.card);
  if (now.foe === 0) return finish(foe, "His own number. That is the whole game, and it gets much stranger.");
  now.busy = false;
  tell(now.hit < HIT ? "Now click End turn." : now.traded ? "He still hits for 73. This will hurt." : `He still hits for ${now.hit}. Trade it with your tray!`);
  show();
});
end.addEventListener("click", async () => {
  if (now.over) return fresh();
  now.picked = null;
  tell("His turn.");
  const hit = now.hit;
  await strike(foe, me, hit);
  if (now.my === 0) return finish(me, "You died. On paper you did not, so try again.");
  turn();
  tell(now.tray >= HIT ? `Only ${hit}! Now click the 73 in your tray.` : `Only ${hit}. He wants to hit for 73 again.`);
});
fresh();
for (const who of ["stand_in", "first_stand_in"]) for (const name of ["windup", "strike", "flinch"]) new Image().src = `pictures/${who}_${name}.webp`;

/* ---- The gates ---- */
const GATES = {
  palace: ["world_gate_1", "first_stand_in", "The First Stand-In", "You sat on my chair.", "They sat on the king’s chair before you. They take numbers too, and give them back as a hit."],
  river: ["world_gate_2", "borrowed_queen", "The Borrowed Queen", "They gave me to you. Nobody asked me.", "The first king got a bride for one night. She has had a very long time to think about it."],
  market: ["world_market", "king_for_sale", "The King for Sale", "Welcome, welcome! One crown, hardly used!", "Some nights there is a market at gate 2 instead. Enemies sell you things in the middle of the fight."],
  garden: ["world_gate_3", "straw_king", "The Straw King", "Stop. I am the king. He told me so.", "There is a bird on his crown and nobody under his robe. In his garden, attacks grow if you wait."],
  songs: ["world_gate_4", "mourning_singer", "The Mourning Singer", "You are late for your own funeral, little one.", "She sang at the funeral of forty kings who were not kings. Her band shares one number, so change it once."],
};
const tabs = [...document.querySelectorAll("[data-gate]")];

function visit(tab) {
  const [place, boss, name, quote, text] = GATES[tab.dataset.gate];
  for (const one of tabs) { one.setAttribute("aria-selected", one === tab); one.tabIndex = one === tab ? 0 : -1; }
  $("place-back").src = `pictures/${place}.webp`;
  $("place-boss").removeAttribute("width");
  $("place-boss").removeAttribute("height");
  $("place-boss").src = `pictures/${boss}_idle.webp`;
  $("place-boss").alt = name;
  $("place-name").textContent = name;
  $("place-quote").textContent = quote;
  $("place-text").textContent = text;
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => visit(tab));
  tab.addEventListener("keydown", (event) => {
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    const next = tabs[(i + way + tabs.length) % tabs.length];
    next.focus();
    visit(next);
  });
});
