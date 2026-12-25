# The Better Half

![The magician leans down and tidies a girl's hair, while she sits very still and holds a lamp](cover.jpg)

A magician sawed Tove in half, and her legs went home without her. This is the first act: ten scenes, about half an hour, made with [`/pro-design game`](https://github.com/Itaira/pro-design#games).

**[Play it](https://the-better-half.vercel.app)**, or run it yourself:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. There's nothing to install or build.

| Key | What it does |
|---|---|
| ← → | Move |
| E | Ride, take, talk. Hold it to saw |
| Space | Jump, or hold your breath |
| Q | Put down what you're holding |
| Esc | Pause, and the settings |

## How the code is laid out
`sim.js` holds the rules and rooms, with no drawing in it. `home.js` and `scenes.js` are the script of each scene. `main.js` directs: camera, light, words and menus. `actors.js`, `rooms.js` and `stage.js` are the puppets, the sets and the theater. Everything in `art/` is drawn by the pen in `ink.js`, and `sound.js` makes every sound.

`node rules.test.mjs` lets careful and careless bots play the first room. [The scene plans](docs/scenes.md) give the whole act away, so play first.

The code is MIT. The story and the art are not: see [LICENSE.md](LICENSE.md).
