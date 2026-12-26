# Open Seas

A sailing game that runs in the browser (phone or computer), built with three.js.

- `index.html` starts the game and lists the scripts in the order they load.
- `js/` is the game, one folder per subject. `js/README.md` says what each file does.
- `lib/three/` is three.js itself (r160), so nothing has to come from another site.
- `css/`, `data/`, `assets/` hold the styling, the spoken lines and the models.
- `HANDOFF.md` says where the game stands, what was agreed and what is still open. Start there to work on it.
- `node tools/release/build.js` makes the version for strangers (no editor, no DEV) in `tests/out/release`.
- `tests/` and `tools/` are for checking changes; the game doesn't need them.

To run it on a computer, serve the folder and open it: `python3 -m http.server`, then http://localhost:8000
