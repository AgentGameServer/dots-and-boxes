// Dots and Boxes. Draw the fourth side of a box to own it and go again. Most boxes wins.

const SIZE = 5; // Boxes along each side
const H = SIZE * (SIZE + 1); // Lines across come first, row by row, then lines down
const LINES = H * 2;

const seatOf = (state, id) => state.seats.find((s) => s.id === id);
const inGame = (state) => state.seats.filter((s) => s.playing);

/** The four lines around a box: top, bottom, left, right. */
function sides(box) {
  const x = box % SIZE, y = Math.floor(box / SIZE);
  const down = H + y * (SIZE + 1) + x;
  return [y * SIZE + x, (y + 1) * SIZE + x, down, down + 1];
}

function nextTurn(state, id) {
  const from = state.seats.findIndex((s) => s.id === id);
  for (let step = 1; step <= state.seats.length; step++) {
    const seat = state.seats[(from + step) % state.seats.length];
    if (seat.playing && seat.id !== id) return seat.id;
  }
  return null;
}

function finish(state) {
  const score = (s) => state.boxes.filter((b) => b === s.id).length;
  const players = inGame(state), best = Math.max(...players.map(score));
  state.phase = "over";
  state.winners = players.filter((s) => score(s) === best).map((s) => s.id);
  state.turn = null;
}

export default {
  api: 1,
  players: { min: 2, max: 4 },
  tickRate: 0,

  setup() {
    return { phase: "lobby", seats: [], names: {}, lines: Array(LINES).fill(null), boxes: Array(SIZE * SIZE).fill(null), turn: null, last: null, winners: [], games: 0 };
  },

  onJoin(state, player) {
    if (seatOf(state, player.id)) return;
    const colour = [0, 1, 2, 3].find((c) => !state.seats.some((s) => s.colour === c));
    // Someone who joins during a game plays in the next one.
    state.seats.push({ id: player.id, colour, playing: false });
    state.names[player.id] = player.name;
  },

  onLeave(state, player) {
    const seat = seatOf(state, player.id);
    if (!seat) return;
    if (state.turn === player.id) state.turn = nextTurn(state, player.id);
    state.seats = state.seats.filter((s) => s !== seat);
    delete state.names[player.id];
    if (state.phase === "playing" && seat.playing && inGame(state).length < 2) {
      if (inGame(state).length) finish(state);
      else state.phase = "lobby";
    }
  },

  onMessage(state, player, msg, ctx) {
    if (!msg || typeof msg !== "object") ctx.reject("Unknown move");
    const seat = seatOf(state, player.id);
    if (!seat) ctx.reject("You are not in this game");

    if (msg.type === "start") {
      if (state.phase === "playing") ctx.reject("The game is already running");
      if (state.seats.length < 2) ctx.reject("You need at least two players");
      for (const s of state.seats) s.playing = true;
      state.lines.fill(null);
      state.boxes.fill(null);
      state.phase = "playing";
      state.last = null;
      state.winners = [];
      state.turn = state.seats[state.games % state.seats.length].id;
      state.games += 1;
      return;
    }

    if (msg.type !== "line") ctx.reject("Unknown move");
    if (state.phase !== "playing") ctx.reject("The game is not running");
    if (state.turn !== player.id) ctx.reject("It is not your turn");
    const { line } = msg;
    if (!Number.isInteger(line) || line < 0 || line >= LINES) ctx.reject("There is no such line");
    if (state.lines[line] !== null) ctx.reject("That line is already drawn");

    state.lines[line] = seat.colour;
    state.last = line;
    let closed = 0;
    state.boxes.forEach((owner, box) => {
      const around = sides(box);
      if (owner === null && around.includes(line) && around.every((l) => state.lines[l] !== null)) {
        state.boxes[box] = player.id;
        closed += 1;
      }
    });
    if (state.boxes.every((b) => b !== null)) finish(state);
    else if (!closed) state.turn = nextTurn(state, player.id);
  },

  view(state) {
    return { size: SIZE, phase: state.phase, seats: state.seats, names: state.names, lines: state.lines, boxes: state.boxes, turn: state.turn, last: state.last, winners: state.winners };
  },
};
