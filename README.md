# Pearl Drift

<img src="dist/reef.svg" width="100%" alt="Sunbeams and shoals of fish above a colourful coral reef">

How deep will you go for one more pearl? Pilot a tiny submarine through three dives. Surface to keep your treasure, or stay down for bigger rewards and risk seeing the same creature twice.

**[Download Pearl Drift](https://github.com/FengyanWong/pearl-drift/archive/refs/heads/main.zip)**, extract it and open [dist/index.html](dist/index.html). The artwork, fonts and sound work offline. No account or installation is needed.

## Take the helm

| Action | Key | What happens |
| --- | --- | --- |
| Dive deeper | D | Descend 10 metres and reveal a find. Also starts the next dive when one ends. |
| Sonar | S | Reveal two finds before descending. Available once per dive. |
| Choose a signal | 1 or 2 | Take the corresponding find and discard the other. |
| Surface | B | Bank your cargo and end this dive. Available after descending, including during a scan. |
| How to play | ? | Open the rules and controls. |

The same controls are on screen for touch and mouse play. The sound button turns on the optional chimes.

## Read the water

Every dive begins with 18 shuffled finds, three each of six kinds. Scallops are worth 2 points, pearls 4 and gold chests 6. These rewards double from 60 metres. Reaching 100 metres safely banks your cargo and adds 10 points.

The first crab, jellyfish or eel is harmless. A second encounter with the same species ends that dive and loses its cargo. Earlier deposits stay safe. The risk meter shows the chance of drawing a repeat from the remaining finds. A sonar scan shows exactly which signals are repeats. Try saving it for a difficult decision.

Earn a bronze compass for 16 points, silver for 30 or gold for 50 over three dives.

## Voyages

The opening voyage gives everyone the same introduction. Choose **Free play** under Voyages for a fresh shuffle. **Daily reef** has the same three decks for everyone on each UTC date. Starting a new voyage replaces your current one. The game saves your moves, best scores and sound setting in this browser when local storage is available.

## Development

Run `node verify.cjs` with Node.js 18 or newer. The tests cover the shuffle, risk calculations, scoring, sonar, replays, the final reef bonus and the local illustrations. The game uses plain JavaScript and the Web Audio API. [engine.js](dist/engine.js) holds the rules separately from the interface.

The submarine, reef and collectible icons are original SVG drawings. Local fonts are [DM Sans](dist/assets/dm-sans-license.txt) and [Fraunces](dist/assets/fraunces-license.txt) under the SIL Open Font License.

Play more in [Pocket Arcade](https://github.com/FengyanWong/pocket-arcade) or browse the [collection on GitHub](https://github.com/search?q=user%3AFengyanWong+topic%3Afengyanwong-arcade&type=repositories).
