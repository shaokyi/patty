# Patty Team

Retro 80s-style pixel web game where you choose a runner (Niko, Shaokyi, Taya, Edie, Laurie), collect burgers, and dodge flaming trash cans in AI Land diner.

## Run

```bash
cd /Users/shaokyi/Desktop/patty-team
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Controls

- Move: `WASD` or arrow keys
- Sprint: `Shift`
- Fullscreen toggle: `F` (Esc exits)

## Test hooks

- `window.render_game_to_text()`
- `window.advanceTime(ms)`
