# ❤️ DICE BASE BATTLE 🎲

A playable two-team dice/baseball mini-game built with React in the browser. It does **not** use Node.js, npm, Express, or a build server.

## Run it (no Node.js)

1. Extract the ZIP file.
2. Open the `dice-base-battle` folder.
3. Double-click `index.html` (or right-click → Open with → Chrome/Edge/Firefox).
4. Internet is required on first load for the React/Babel browser scripts and Google Fonts loaded from CDNs. The game itself and LocalStorage save data run in your browser.

For a fully offline copy, download React 18 UMD, ReactDOM 18 UMD, and Babel Standalone into a local `vendor/` folder, then change the three script URLs in `index.html` to those local files. No Node.js is needed.

## How to play

- Press **START GAME**.
- Press **THROW DICE** for two random six-sided dice.
- Odd sums (3, 5, 7, 9, 11) move the active player by exactly that many steps.
- Each completed group of four steps completes a lap and awards one point.
- Sums 2, 6, and 12 are home runs: cover all four bases and award one point.
- Sums 4, 8, and 10 record three outs for the active team and switch to the other team.
- The match ends when both teams have three outs. Highest score wins; equal scores draw.
- Pause/resume, sound toggle, reset, and rules are available in the controls.

## Game-rule interpretation used

The supplied brief says odd totals advance by the dice sum, while also saying covering all four bases awards a point. This implementation treats the four bases as a four-step repeating diamond: every completed four-step lap scores one point. A home-run result awards one point and advances the active player by four steps. A 4/8/10 result immediately records all three outs for that team, as specified. There are only four physical bases.

## Persistence

- The current match state is saved automatically in `localStorage` under `dice-base-battle-v1`.
- Completed match summaries are saved under `dice-base-battle-records` (up to 50).
- Data is stored only in this browser and profile. Clearing browser site data removes it.

## Project structure

```text
dice-base-battle/
├── index.html
├── App.jsx
├── styles.css
├── README.md
├── database/
│   └── schema.sql
└── php/
    ├── config.example.php
    ├── db.php
    ├── save_match.php
    └── list_matches.php
```

## Test all eleven sums

For quick manual testing, temporarily replace the random dice line in `App.jsx`:

```js
const d1 = 1 + Math.floor(Math.random() * 6), d2 = 1 + Math.floor(Math.random() * 6), sum = d1 + d2;
```

with a chosen pair, for example:

```js
const d1 = 1, d2 = 2, sum = 3; // test sum 3
```

Use these pairs to cover every possible sum:

| Sum | Die 1 | Die 2 | Expected |
|---:|---:|---:|---|
| 2 | 1 | 1 | Home run, +1 |
| 3 | 1 | 2 | Move 3 steps |
| 4 | 1 | 3 | Three outs, switch |
| 5 | 1 | 4 | Move 5 steps |
| 6 | 1 | 5 | Home run, +1 |
| 7 | 1 | 6 | Move 7 steps |
| 8 | 2 | 6 | Three outs, switch |
| 9 | 3 | 6 | Move 9 steps |
| 10 | 4 | 6 | Three outs, switch |
| 11 | 5 | 6 | Move 11 steps |
| 12 | 6 | 6 | Home run, +1 |

Restore the random line after testing. You can also use browser DevTools → Application → Local Storage to clear `dice-base-battle-v1` and start fresh.

## Future PHP + MySQL phase

The `database/schema.sql` file creates the proposed relational schema. PHP files in `php/` are a starter API. They are intentionally separate from React: the browser should call PHP endpoints using `fetch`; PHP uses PDO to talk to MySQL. React must never connect directly to MySQL.

To enable the PHP phase:
1. Install a PHP/MySQL stack such as XAMPP (Apache + PHP + MySQL/MariaDB).
2. Create a database and import `database/schema.sql` in phpMyAdmin.
3. Copy `php/config.example.php` to `php/config.php` and set database credentials.
4. Put the project under your local web server document root.
5. Open it through the local Apache URL (not `file://`) and add a `fetch()` call to `php/save_match.php` after a match finishes.

The PHP API is a starter, not enabled by the frontend yet. Protect production endpoints with authentication, validation, CSRF protection, rate limiting, and proper authorization before public deployment.
