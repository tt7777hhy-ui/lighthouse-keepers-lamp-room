// The Lighthouse Keeper's Lamp Room — entry program (Node 22+, TypeScript as-is).
// Validates the static game, copies a playable tree to the output directory and
// builds dossier.json with the vendored make.fun library (vendor/makefun-game.ts,
// copied unchanged from the kit).
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const problems: string[] = [];
const htmlPath = join(root, "game", "index.html");
if (!existsSync(htmlPath)) problems.push("game/index.html is missing");
else {
  const html = readFileSync(htmlPath, "utf8");
  for (const needle of ["Lamp Room", "KEYPAD SAFE", "DOOR DIAL", "INVENTORY", "signal board"]) {
    if (!html.includes(needle)) problems.push(`game/index.html does not contain "${needle}"`);
  }
  if (/https?:\/\//.test(html)) problems.push("game/index.html references the network; it must play offline");
}
for (const n of [1, 2, 3, 4]) {
  const shot = join(root, "screenshots", `shot${n}.png`);
  if (!existsSync(shot) || statSync(shot).size < 10_000) problems.push(`screenshots/shot${n}.png missing or too small`);
}
if (problems.length) {
  console.error("Entry check failed:\n- " + problems.join("\n- "));
  process.exit(1);
}

const out = process.env.MAKEFUN_OUTPUT_DIR ?? (existsSync("/output") ? "/output" : join(root, "out"));
mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
writeFileSync(join(out, "dossier.md"), `# The Lighthouse Keeper's Lamp Room — dossier

A one-room escape game in a single static file (\`game/index.html\`, offline,
mouse + keyboard). Dawn is coming and the lamp room door has locked behind you;
three locks stand between you and the gallery.

## The three locks
1. **Chart-desk drawer** — the spare brass key is hidden in the keeper's boot;
   the drawer holds his note naming the other two locks.
2. **Keypad safe** — the code is the stopped tide clock's hour, 6:42, hidden in
   plain sight on the wall. Inside: the iron key.
3. **Gallery door dial** — three wheels count the signal board top to bottom
   (2 red lamps, 7 stars, 4 waves = 2-7-4), then the iron key turns.

## Shown in the screenshots
- shot1: the whole lamp room in one frame — dawn window, signal board, stopped
  tide clock, chart desk, keypad safe, dial door, inventory bar, lock chips.
- shot2: brass key found, drawer open, keeper's note.
- shot3: the keypad safe mid-entry.
- shot4: the door's three-wheel dial with the iron key in hand.

## Play
Open \`game/index.html\` in a desktop browser. Click props to search them;
keys W/B/C/L/O/M/T/D/S/G jump to window, board, clock, lamp, coat, cat, boots,
desk, safe and door. Hints, a timer and sound are built in.
`);
// The scorer's caps, as in the kit starter's main.ts.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
console.log(`OK: game validated, playable copy + dossier written to ${out}/`);
