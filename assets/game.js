"use strict";
const COLOURS = ["#d33f2c", "#1f6fd1", "#22894a", "#9a4bc4"];
const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attributes) => {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
};

let hits = [], lines = [], boxes = [];
function build(size) {
  const step = 100 / size, across = size * (size + 1);
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) * step, y = Math.floor(i / size) * step;
    const fill = svg("rect", { x: x + 1.5, y: y + 1.5, width: step - 3, height: step - 3, rx: 1.5, class: "box", fill: "none" });
    const text = svg("text", { x: x + step / 2, y: y + step / 2 + 2.5 });
    boxes.push({ fill, text });
    el("board").append(fill, text);
  }
  for (let i = 0; i < across * 2; i++) {
    const flat = i < across, n = flat ? i : i - across, wide = flat ? size : size + 1;
    const x = (n % wide) * step, y = Math.floor(n / wide) * step;
    // A diamond around each line, so taps go to the nearest one.
    const [cx, cy] = flat ? [x + step / 2, y] : [x, y + step / 2], r = step / 2;
    const hit = svg("polygon", { points: `${cx - r},${cy} ${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r}`, class: "hit", role: "button" });
    hit.setAttribute("aria-label", `${flat ? "Line across" : "Line down"}, row ${Math.floor(n / wide) + 1}, column ${(n % wide) + 1}`);
    hit.onclick = () => { if (hit.classList.contains("open")) Room.move({ type: "line", line: i }); };
    hit.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit.onclick(); } };
    // A little unevenness, as if drawn by hand
    const bend = ((i * 37) % 9) / 5 - .8;
    const line = svg("path", { class: "line", fill: "none", d: flat ? `M${x + 2} ${y}q${step / 2 - 2} ${bend} ${step - 4} 0` : `M${x} ${y + 2}q${bend} ${step / 2 - 2} 0 ${step - 4}` });
    hits.push(hit); lines.push(line);
    el("board").append(hit, line);
  }
  for (let y = 0; y <= size; y++) for (let x = 0; x <= size; x++) el("board").append(svg("circle", { cx: x * step, cy: y * step, r: 1.9, class: "dot" }));
}

const seat = (view, id) => view.seats.find((s) => s.id === id);

function render({ view, me, players }) {
  if (!hits.length) build(view.size);
  const mine = Room.live && view.turn === me;
  view.lines.forEach((colour, i) => {
    const open = mine && colour === null;
    hits[i].classList.toggle("open", open);
    if (open) hits[i].setAttribute("tabindex", "0"); else hits[i].removeAttribute("tabindex");
    lines[i].style.stroke = colour === null ? "" : COLOURS[colour];
    lines[i].classList.toggle("last", view.last === i);
  });
  view.boxes.forEach((id, i) => {
    boxes[i].fill.setAttribute("fill", id ? COLOURS[seat(view, id)?.colour] ?? "#a9b8cd" : "none");
    boxes[i].text.textContent = id ? [...(view.names[id] || "?")][0].toUpperCase() : "";
  });

  const score = (id) => view.boxes.filter((b) => b === id).length;
  const scores = view.seats.filter((s) => s.playing).map((s) => `${Room.nameOf(s.id, view.names)} ${score(s.id)}`).join(", ");
  const won = view.winners.map((id) => Room.nameOf(id, view.names));
  el("turn").textContent = view.phase === "lobby" ? (players.length < 2 ? "Waiting for another player" : "Everyone here? Start when you’re ready.")
    : view.phase === "over" ? `${won.length > 1 ? "A tie: " + won.join(" and ") : won[0] + (won[0] === "You" ? " win!" : " wins!")} ${scores}`
    : `${mine ? "Your turn" : Room.nameOf(view.turn, view.names) + " to draw"}. ${scores}`;
  el("start").hidden = !Room.live || view.phase === "playing" || players.length < 2;
  el("start").textContent = view.phase === "over" ? "Play again" : "Start";
}

el("start").onclick = () => Room.move({ type: "start" });
Room.start({ min: 2, render, colour: (id, m) => COLOURS[seat(m.view, id)?.colour] });
