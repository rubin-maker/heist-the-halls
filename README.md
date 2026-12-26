# Heist the Halls

A 3D Christmas heist game that runs in the browser. Steal presents, sell them on a pretend eBay, buy upgrades, and save $2 million to knock Santa's sleigh out of the sky with a giant snowball.

## Play

**[Click here to play](https://rubin-maker.github.io/heist-the-halls/)** on a computer or phone.

To play from a file instead, download `index.html` and double-click it. The game saves your progress in your browser.

## Controls

| Action | Computer | Phone |
| --- | --- | --- |
| Move | WASD, arrow keys, or hold the mouse | Drag, or tap a spot |
| Dive and grab | Space | Yoink button |
| Throw a star at Santa | F, or click him | Star button, or tap him |
| Upgrades | U | Upgrades button |
| Abilities | 1 to 6 | Tap them |
| Pause | P or Esc | Pause button |

## Change the game

1. Edit the files in `src/`. Prices, upgrades and jokes are in `src/01_data.js`.
2. Run `python3 build.py` to rebuild `index.html`.

`sim_test.js` has helpers for the browser console that play the game automatically, for checking its length and balance.

## Credits

Built with [Three.js](https://threejs.org) (MIT license), included in `vendor/`. All models, sounds and effects are made in code. This is a parody and is not connected to eBay.
