# Junk Runners

A fast 3D arcade flight game about blowing things up for junk. Dive in, blow things up, fill the hold, get out alive, sell to the goblin, upgrade, stay longer next time.

`JunkRunners.html` is the whole game. It is one file, needs no downloads and works offline in any modern browser with WebGL 2.

## What is in it so far

- FFL1, the refinery moon: one of the moons of a planet that blew up. Giant robot arms throw its debris into the fires, and more keeps raining down
- Unga, in a ship welded together from everyone else's ships, with rivet guns and a buzz saw that cuts through things in a barrel roll
- Bo Dozer in the Second Breakfast: a tougher hull, a much bigger hold, firecracker shells that burst, and barrel rolls that suck in junk
- The five-level danger clock, slag geysers and the Repo Arm
- The Pawnjaw, Old Mag's shop: sell, buy and upgrade

Pick a pilot on the title screen, or swap for free at the Pawnjaw. Five planets and the elf come next, one at a time.

## Controls

| | Mouse and keyboard | Touch |
|---|---|---|
| Steer | Mouse, WASD or arrows | Drag |
| Boost | Hold left mouse or Shift | BOOST |
| Fire | Hold right mouse or F | GUNS |
| Barrel roll | Click or R | Double-tap |
| Change view | Space, or 1, 2, 3 | VIEW |
| Dock | E | DOCK |
| Sound | M | ON / OFF |

To leave FFL1, climb through the clouds. If the picture looks wrong, use FIX PICTURE on the title screen.

## Changing it

The game is written in the parts under `src/`. Run `./build.sh` to join them into `JunkRunners.html`. Every price, damage number and timing is in `src/10_tables.js`. Raise `VERSION` there with every build.

`reference.txt` is a fingerprint of a small test view that the game compares itself with at startup. If you change the ground, the sky or the map, replace it with the result of `digest(testPixels(G.W,0))` from the browser console.

## Licence

All rights reserved. See `LICENSE`. The owner's name and website come from `owner.txt`; change them there and run `./build.sh`.
