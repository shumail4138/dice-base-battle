
const { useState, useEffect, useRef } = React;

const STORAGE_KEY = "dice-base-battle-v1";
const RECORDS_KEY = "dice-base-battle-records";

const TEAM_META = {
  A: { name: "TEAM A", color: "red", players: ["P1", "P2", "P3", "P4"] },
  B: { name: "TEAM B", color: "blue", players: ["P1", "P2", "P3", "P4"] }
};

const initialState = () => ({
  status: "ready",
  currentTeam: "A",
  currentPlayer: 0,
  scores: { A: 0, B: 0 },
  outs: { A: 0, B: 0 },
  players: {
    A: [0, 0, 0, 0],
    B: [0, 0, 0, 0]
  },
  dice: [1, 1],
  sum: null,
  lastAction: "Ready to play",
  history: [],
  startedAt: null,
  finishedAt: null,
  winner: null,
  rollCount: 0
});

// Load game safely from browser storage
function loadSavedGame() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return initialState();

    const parsed = JSON.parse(saved);

    return {
      ...initialState(),
      ...parsed,
      scores: {
        ...initialState().scores,
        ...parsed.scores
      },
      outs: {
        ...initialState().outs,
        ...parsed.outs
      },
      players: {
        A: parsed.players?.A || [0, 0, 0, 0],
        B: parsed.players?.B || [0, 0, 0, 0]
      }
    };
  } catch (error) {
    console.error("Could not load saved game:", error);
    return initialState();
  }
}

// Load completed match records safely
function loadSavedRecords() {
  try {
    const saved = localStorage.getItem(RECORDS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not load match records:", error);
    return [];
  }
}

function pipPositions(value) {
  const map = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9]
  };

  return map[value] || [5];
}

function Die({ value }) {
  return (
    <div className="die" aria-label={`Die showing ${value}`}>
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={
            pipPositions(value).includes(i + 1)
              ? "pip visible"
              : "pip"
          }
        />
      ))}
    </div>
  );
}

function PlayerHeart({ team, player, active, progress }) {
  return (
    <div
      className={`heart-player ${
        team === "A" ? "red-player" : "blue-player"
      } ${active ? "active-player" : ""}`}
    >
      <span className="heart">♥</span>
      <b>{player}</b>
      <small>
        {progress ? `B${((progress - 1) % 4) + 1}` : "HOME"}
      </small>
    </div>
  );
}

function Base({ number, occupied, children }) {
  return (
    <div className={`base base-${number} ${occupied ? "occupied" : ""}`}>
      <span className="base-number">{number}</span>
      <div className="base-diamond" />
      {children}
    </div>
  );
}

function GameField({ game }) {
  const bases = [1, 2, 3, 4];

  const occupancy = bases.map(n => {
    const tokens = [];

    ["A", "B"].forEach(team => {
      TEAM_META[team].players.forEach((p, i) => {
        if (
          game.players[team][i] > 0 &&
          (game.players[team][i] - 1) % 4 === n - 1
        ) {
          tokens.push({ team, p, i });
        }
      });
    });

    return tokens;
  });

  return (
    <section className="field-card">
      <div className="field-topline">
        <span>THE DIAMOND</span>
        <span className="live-dot">● LIVE FIELD</span>
      </div>

      <div className="field">
        <div className="outfield-stripe stripe-one" />
        <div className="outfield-stripe stripe-two" />

        <div className="diamond">
          <div className="diamond-path path-1" />
          <div className="diamond-path path-2" />

          <div className="home-plate">
            <span>HOME</span>
            <i>⌂</i>
          </div>

          <Base number="1" occupied={occupancy[0].length > 0}>
            {occupancy[0].map(t => (
              <PlayerHeart
                key={`${t.team}${t.i}`}
                team={t.team}
                player={t.p}
                active={
                  game.currentTeam === t.team &&
                  game.currentPlayer === t.i
                }
                progress={game.players[t.team][t.i]}
              />
            ))}
          </Base>

          <Base number="2" occupied={occupancy[1].length > 0}>
            {occupancy[1].map(t => (
              <PlayerHeart
                key={`${t.team}${t.i}`}
                team={t.team}
                player={t.p}
                active={
                  game.currentTeam === t.team &&
                  game.currentPlayer === t.i
                }
                progress={game.players[t.team][t.i]}
              />
            ))}
          </Base>

          <Base number="3" occupied={occupancy[2].length > 0}>
            {occupancy[2].map(t => (
              <PlayerHeart
                key={`${t.team}${t.i}`}
                team={t.team}
                player={t.p}
                active={
                  game.currentTeam === t.team &&
                  game.currentPlayer === t.i
                }
                progress={game.players[t.team][t.i]}
              />
            ))}
          </Base>

          <Base number="4" occupied={occupancy[3].length > 0}>
            {occupancy[3].map(t => (
              <PlayerHeart
                key={`${t.team}${t.i}`}
                team={t.team}
                player={t.p}
                active={
                  game.currentTeam === t.team &&
                  game.currentPlayer === t.i
                }
                progress={game.players[t.team][t.i]}
              />
            ))}
          </Base>

          <div className="pitch">
            <span>⚾</span>
            <small>PITCH</small>
          </div>
        </div>

        <div className="field-caption">
          Four bases · one diamond · endless battles
        </div>
      </div>

      <div className="field-legend">
        <span><i className="legend-red" /> Team A</span>
        <span><i className="legend-blue" /> Team B</span>
        <span><i className="legend-empty" /> Empty base</span>
      </div>
    </section>
  );
}

function TeamPanel({ team, game }) {
  const meta = TEAM_META[team];

  return (
    <div
      className={`team-panel ${
        team === "A" ? "team-red" : "team-blue"
      } ${
        game.currentTeam === team && game.status === "playing"
          ? "team-current"
          : ""
      }`}
    >
      <div className="team-panel-head">
        <div>
          <small>{team === "A" ? "HOME SIDE" : "AWAY SIDE"}</small>
          <h3>{meta.name}</h3>
        </div>
        <strong>{game.scores[team]}</strong>
      </div>

      <div className="team-players">
        {meta.players.map((p, i) => (
          <div
            className={`mini-player ${
              game.currentTeam === team &&
              game.currentPlayer === i &&
              game.status === "playing"
                ? "mini-active"
                : ""
            }`}
            key={p}
          >
            <span>♥</span>
            <b>{p}</b>
            <small>
              {game.players[team][i] % 4
                ? `Base ${((game.players[team][i] - 1) % 4) + 1}`
                : "Home"}
            </small>
          </div>
        ))}
      </div>

      <div className="team-foot">
        <span>
          OUTS <b>{game.outs[team]}/3</b>
        </span>
        <span>
          {game.currentTeam === team ? "CURRENT TEAM" : "WAITING"}
        </span>
      </div>
    </div>
  );
}

function Scoreboard({ game }) {
  return (
    <section className="scoreboard">
      <div className="score-title">
        <span>LIVE SCOREBOARD</span>
        <span className="status-pill">{game.status.toUpperCase()}</span>
      </div>

      <div className="score-grid">
        <div className="score-team red-score">
          <small>TEAM A</small>
          <strong>{game.scores.A}</strong>
        </div>

        <div className="score-vs">VS</div>

        <div className="score-team blue-score">
          <small>TEAM B</small>
          <strong>{game.scores.B}</strong>
        </div>
      </div>

      <div className="score-details">
        <div>
          <small>Batting</small>
          <b className={game.currentTeam === "A" ? "red-text" : "blue-text"}>
            {TEAM_META[game.currentTeam].name}
          </b>
        </div>

        <div>
          <small>Active player</small>
          <b>{TEAM_META[game.currentTeam].players[game.currentPlayer]}</b>
        </div>

        <div>
          <small>Current outs</small>
          <b>{game.outs[game.currentTeam]} / 3</b>
        </div>

        <div>
          <small>Last dice</small>
          <b>
            {game.sum
              ? `${game.dice[0]} + ${game.dice[1]} = ${game.sum}`
              : "—"}
          </b>
        </div>
      </div>

      <div className="last-action">
        <span>LAST ACTION</span>
        <b>{game.lastAction}</b>
      </div>
    </section>
  );
}

function DiceContainer({ game, rolling }) {
  return (
    <section className="dice-card">
      <div className="section-heading">
        <div>
          <small>CHANCE MEETS STRATEGY</small>
          <h2>Roll the dice</h2>
        </div>
        <span className="dice-icon">🎲</span>
      </div>

      <div className={`glass-box ${rolling ? "rolling" : ""}`}>
        <div className="glass-shine" />
        <Die value={game.dice[0]} />
        <Die value={game.dice[1]} />
        {rolling && <div className="roll-label">ROLLING...</div>}
      </div>

      <div className="sum-display">
        <small>YOUR TOTAL</small>
        <strong>{game.sum ?? "—"}</strong>
      </div>
    </section>
  );
}

function GameHistory({ history, records }) {
  return (
    <section className="history-card">
      <div className="section-heading">
        <div>
          <small>THE PLAY-BY-PLAY</small>
          <h2>Match history</h2>
        </div>
        <span>↗</span>
      </div>

      {history.length === 0 ? (
        <p className="empty-history">
          Your match events will appear here.
        </p>
      ) : (
        <div className="history-list">
          {history.slice(0, 12).map((item, i) => (
            <div className="history-row" key={`${item.time}-${i}`}>
              <span
                className={`history-team ${
                  item.team === "A"
                    ? "red-text"
                    : "blue-text"
                }`}
              >
                {item.team ? `TEAM ${item.team}` : "MATCH"}
              </span>

              <span>{item.message}</span>
              <time>{item.time}</time>
            </div>
          ))}
        </div>
      )}

      <div className="previous-records">
        <div className="records-title">
          PREVIOUS MATCHES · THIS DEVICE
        </div>

        {!records || records.length === 0 ? (
          <p className="empty-history">
            Completed matches will be saved here.
          </p>
        ) : (
          records.slice(0, 10).map(r => (
            <div className="history-row" key={r.finishedAt}>
              <span
                className={`history-team ${
                  r.winner === "A"
                    ? "red-text"
                    : r.winner === "B"
                      ? "blue-text"
                      : ""
                }`}
              >
                {r.winner === "DRAW"
                  ? "DRAW"
                  : `TEAM ${r.winner}`}
              </span>

              <span>
                A {r.scores.A} — B {r.scores.B}
              </span>

              <time>{r.rolls} rolls</time>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function WinnerScreen({ game, onNewGame }) {
  if (game.status !== "finished") return null;

  const label =
    game.winner === "DRAW"
      ? "MATCH DRAW"
      : `TEAM ${game.winner} WINS!`;

  return (
    <div className="winner-overlay">
      <div className="winner-card">
        <div className="confetti">✦ ✧ ✦ ✧ ✦</div>
        <div className="winner-trophy">🏆</div>
        <small>FINAL RESULT</small>
        <h2>{label}</h2>

        <div className="winner-score">
          <span>🔴 {game.scores.A}</span>
          <b>—</b>
          <span>🔵 {game.scores.B}</span>
        </div>

        <p>
          {game.rollCount} dice throws · {game.history.length} match events
        </p>

        <button className="primary-btn" onClick={onNewGame}>
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
}

function App() {
  // CURRENT GAME: SAVED IN LOCAL STORAGE
  const [game, setGame] = useState(loadSavedGame);

  // PREVIOUS MATCHES: SAVED ON THIS DEVICE
  const [records, setRecords] = useState(loadSavedRecords);

  const [rolling, setRolling] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [notice, setNotice] = useState("");

  const timerRef = useRef(null);
  const savedMatchRef = useRef(null);

  // AUTO-SAVE CURRENT GAME PROGRESS
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
    } catch (error) {
      console.error("Could not save current game:", error);
      setNotice("Unable to save game progress on this device.");
    }
  }, [game]);

  // AUTO-SAVE PREVIOUS MATCH RECORDS
  useEffect(() => {
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    } catch (error) {
      console.error("Could not save match records:", error);
      setNotice("Unable to save match history on this device.");
    }
  }, [records]);

  function playTone(freq = 440, duration = 0.12, type = "sine") {
    if (!soundOn) return;

    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);

      osc.onended = () => ctx.close();
    } catch (e) {
      // Sound is optional on unsupported browsers.
    }
  }

  function addEvent(team, message, state) {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    state.history = [
      { team, message, time },
      ...state.history
    ].slice(0, 100);
  }

  function startGame() {
    setGame(g => {
      const n = {
        ...g,
        status: "playing",
        startedAt: g.startedAt || new Date().toISOString(),
        lastAction: "Match started"
      };

      addEvent("A", "Match started. Team A bats first.", n);

      return n;
    });

    setNotice("");
  }

  function switchTeam(state, reason) {
    const next = state.currentTeam === "A" ? "B" : "A";

    state.currentTeam = next;
    state.currentPlayer = 0;
    state.lastAction = `${reason} Team ${next} is up!`;

    addEvent(next, state.lastAction, state);

    playTone(620, 0.22, "triangle");
  }

  function finishMatch(state) {
    state.status = "finished";
    state.finishedAt = new Date().toISOString();

    state.winner =
      state.scores.A === state.scores.B
        ? "DRAW"
        : state.scores.A > state.scores.B
          ? "A"
          : "B";

    state.lastAction =
      state.winner === "DRAW"
        ? "Match drawn"
        : `Team ${state.winner} wins`;

    addEvent(null, state.lastAction, state);

    playTone(880, 0.5, "triangle");
  }

  function throwDice() {
    if (game.status !== "playing" || rolling) return;

    setRolling(true);
    playTone(180, 0.25, "square");

    timerRef.current = setTimeout(() => {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const sum = d1 + d2;

      setGame(prev => {
        const s = {
          ...prev,
          dice: [d1, d2],
          sum,
          rollCount: prev.rollCount + 1
        };

        const team = s.currentTeam;
        const player = s.currentPlayer;
        const name = `P${player + 1}`;

        if ([2, 6, 12].includes(sum)) {
          // HOME RUN
          s.players[team] = s.players[team].map((v, i) =>
            i === player ? v + 4 : v
          );

          s.scores[team] += 1;

          s.lastAction =
            `HOME RUN! ${name} covers all four bases. +1 point`;

          addEvent(
            team,
            `${d1}+${d2}=${sum}: HOME RUN, +1 point`,
            s
          );

          playTone(740, 0.18, "triangle");

          setTimeout(
            () => playTone(980, 0.25, "triangle"),
            130
          );

        } else if ([4, 8, 10].includes(sum)) {
          // THREE OUTS
          s.outs[team] = 3;

          s.lastAction =
            `${sum}: THREE OUTS! Team ${team} is retired.`;

          addEvent(
            team,
            `${d1}+${d2}=${sum}: three outs`,
            s
          );

          playTone(130, 0.45, "sawtooth");

        } else {
          // NORMAL MOVEMENT
          const old = s.players[team][player];
          const updated = old + sum;

          const laps =
            Math.floor(updated / 4) -
            Math.floor(old / 4);

          s.players[team][player] = updated;

          if (laps > 0) {
            s.scores[team] += laps;

            s.lastAction =
              `${name} advances ${sum} steps and completes ${laps} lap${laps > 1 ? "s" : ""}. +${laps} point${laps > 1 ? "s" : ""}`;

            playTone(760, 0.2, "triangle");

          } else {
            s.lastAction = `${name} advances ${sum} base steps`;
          }

          addEvent(
            team,
            `${d1}+${d2}=${sum}: ${s.lastAction}`,
            s
          );
        }

        // TEAM SWITCH OR MATCH FINISH
        if (s.outs[team] >= 3) {
          if (s.outs.A >= 3 && s.outs.B >= 3) {
            finishMatch(s);
          } else {
            switchTeam(s, "Three outs recorded.");
          }
        } else {
          s.currentPlayer = (player + 1) % 4;
        }

        return s;
      });

      setRolling(false);
    }, 950);
  }

  function pauseGame() {
    if (game.status === "playing" && !rolling) {
      setGame(g => ({
        ...g,
        status: "paused",
        lastAction: "Match paused"
      }));
    }
  }

  function resumeGame() {
    if (game.status === "paused") {
      setGame(g => ({
        ...g,
        status: "playing",
        lastAction: "Match resumed"
      }));
    }
  }

  function resetGame(force = false) {
    if (
      !force &&
      game.status === "playing" &&
      !window.confirm(
        "Reset the active match? Current match progress will be lost."
      )
    ) {
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setRolling(false);
    setGame(initialState());
    setNotice("New match ready.");
  }

  // SAVE COMPLETED MATCH TO THIS DEVICE
  useEffect(() => {
    if (game.status !== "finished" || !game.finishedAt) return;

    // Prevent duplicate records
    if (savedMatchRef.current === game.finishedAt) return;

    savedMatchRef.current = game.finishedAt;

    const newRecord = {
      finishedAt: game.finishedAt,
      scores: { ...game.scores },
      outs: { ...game.outs },
      winner: game.winner,
      rolls: game.rollCount
    };

    setRecords(previous => {
      const alreadySaved = previous.some(
        record => record.finishedAt === newRecord.finishedAt
      );

      if (alreadySaved) return previous;

      return [
        newRecord,
        ...previous
      ].slice(0, 50);
    });

    setNotice("Match saved successfully on this device!");
  }, [game.status, game.finishedAt]);

  const disabled = game.status !== "playing" || rolling;

  return (
    <main className="app-shell">

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">♥</span>
          <span>DICE <b>BASE</b> BATTLE</span>
        </a>

        <div className="top-actions">
          <span className="season-label">
            THE DIAMOND SERIES
          </span>

          <button
            className="icon-btn"
            onClick={() => setShowRules(v => !v)}
            title="Game rules"
          >
            ⓘ
          </button>
        </div>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow">
            <span /> THE ULTIMATE DICE SHOWDOWN
          </div>

          <h1>
            ROLL. RUN.
            <br />
            <em>RULE THE BASES.</em>
          </h1>

          <p>
            Two teams. Four bases. One legendary battle.
            Let the dice decide your destiny.
          </p>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-a" />
          <div className="hero-orbit orbit-b" />
          <div className="hero-ball">⚾</div>
          <span className="hero-heart heart-a">♥</span>
          <span className="hero-heart heart-b">♥</span>
          <span className="hero-dice">🎲</span>
        </div>
      </section>

      <div className="main-grid">

        <div className="main-column">

          <div className="teams-row">
            <TeamPanel team="A" game={game} />
            <TeamPanel team="B" game={game} />
          </div>

          <GameField game={game} />

          <div className="bottom-grid">
            <DiceContainer
              game={game}
              rolling={rolling}
            />

            <Scoreboard game={game} />
          </div>

        </div>

        <aside className="side-column">

          <section className="control-card">

            <div className="section-heading">
              <div>
                <small>TAKE YOUR SHOT</small>
                <h2>Game controls</h2>
              </div>
              <span>✦</span>
            </div>

            <div className="turn-indicator">
              <span
                className={
                  game.currentTeam === "A"
                    ? "turn-red"
                    : "turn-blue"
                }
              >
                ●
              </span>

              <div>
                <small>NOW PLAYING</small>
                <b>
                  TEAM {game.currentTeam} · P{game.currentPlayer + 1}
                </b>
              </div>
            </div>

            {game.status === "ready" && (
              <button
                className="primary-btn full-btn"
                onClick={startGame}
              >
                ▶ START GAME
              </button>
            )}

            {game.status === "playing" && (
              <button
                className="primary-btn full-btn"
                onClick={throwDice}
                disabled={disabled}
              >
                {rolling ? "🎲 ROLLING..." : "🎲 THROW DICE"}
              </button>
            )}

            {game.status === "paused" && (
              <button
                className="primary-btn full-btn"
                onClick={resumeGame}
              >
                ▶ RESUME GAME
              </button>
            )}

            {game.status === "finished" && (
              <button
                className="primary-btn full-btn"
                onClick={() => resetGame(true)}
              >
                ↻ NEW MATCH
              </button>
            )}

            <div className="control-pair">
              <button
                className="secondary-btn"
                onClick={pauseGame}
                disabled={game.status !== "playing" || rolling}
              >
                Ⅱ PAUSE
              </button>

              <button
                className="secondary-btn"
                onClick={resumeGame}
                disabled={game.status !== "paused"}
              >
                ▶ RESUME
              </button>
            </div>

            <div className="control-pair">
              <button
                className="secondary-btn"
                onClick={() => resetGame(false)}
              >
                ↻ RESET
              </button>

              <button
                className={`secondary-btn ${
                  soundOn ? "sound-active" : ""
                }`}
                onClick={() => setSoundOn(v => !v)}
              >
                {soundOn ? "♫ SOUND ON" : "♪ SOUND OFF"}
              </button>
            </div>

            {notice && (
              <p className="notice">{notice}</p>
            )}

            <div className="last-roll">
              <small>LAST ROLL</small>

              <div>
                <b>{game.dice[0]}</b>
                <span>+</span>
                <b>{game.dice[1]}</b>
                <i>=</i>
                <strong>{game.sum ?? "—"}</strong>
              </div>
            </div>

          </section>

          <GameHistory
            history={game.history}
            records={records}
          />

        </aside>
      </div>

      <footer>
        <span>♥ DICE BASE BATTLE</span>
        <span>BUILT FOR THE LOVE OF THE GAME</span>
        <span>© {new Date().getFullYear()} By Shumail Rahat Khan</span>
      </footer>

      {showRules && (
        <div
          className="modal-backdrop"
          onClick={() => setShowRules(false)}
        >
          <section
            className="rules-modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowRules(false)}
            >
              ×
            </button>

            <small>HOW TO PLAY</small>
            <h2>Game rules</h2>

            <p>
              Each team has four heart players. Teams take turns rolling
              two six-sided dice. The active player changes after a
              successful movement roll.
            </p>

            <div className="rules-table">
              {[
                [2, "Home run · cover all bases · +1 point"],
                [3, "Advance 3 base steps"],
                [4, "Three outs · switch teams"],
                [5, "Advance 5 base steps"],
                [6, "Home run · cover all bases · +1 point"],
                [7, "Advance 7 base steps"],
                [8, "Three outs · switch teams"],
                [9, "Advance 9 base steps"],
                [10, "Three outs · switch teams"],
                [11, "Advance 11 base steps"],
                [12, "Home run · cover all bases · +1 point"]
              ].map(([n, t]) => (
                <div key={n}>
                  <b>{n}</b>
                  <span>{t}</span>
                </div>
              ))}
            </div>

            <p className="rule-note">
              A completed four-step lap scores one point. A home run
              result awards one bonus point and advances the active
              player by a full lap. A 4, 8 or 10 immediately records
              three outs for that team. The match ends when both teams
              have recorded three outs.
            </p>

            <button
              className="primary-btn full-btn"
              onClick={() => setShowRules(false)}
            >
              GOT IT
            </button>
          </section>
        </div>
      )}

      <WinnerScreen
        game={game}
        onNewGame={() => resetGame(true)}
      />

    </main>
  );
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(<App />);
