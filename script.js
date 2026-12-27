"use strict";
/* Visits and loading speed, counted by Vercel. Its two scripts pick up what waits in these lists. */
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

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
