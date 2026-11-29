# Net Weight

Part three of the Hanging Weight series on the good timeline, after Hanging Weight and Greta's Walk. Hans is out, living in Greta's flat. The Shrink came with him.

Play in the browser: https://advaithsajith.github.io/net-weight/

## Controls
WASD move, mouse look, Shift run, E use, F torch, Esc pause.

## How it works
Every night at 22:00 the flat looks like the plant to Hans. Greta talks to him from the real flat and tells him which room he is actually in.

- **The Shrink** meter rises all the time. At full, Hans is gone.
- **Hunger** falls all the time. If it empties he collapses and the Shrink jumps.
- **Eating meat** fills hunger and feeds the Shrink. That is the trade.

Steps: take a sample from your own arm, scrape the grey mould from the freezer carcass, grow it by the pilot light for 40 seconds while a foreman who is not there walks at you, draw it up, and hold E to inject (the hold is longer the further gone you are).

## Endings (saved as `hw.net.ending`)
- **Net Weight** (the true ending): the cure takes. Police on the stairs, out with Greta, three years later a book, and word of an outbreak somewhere else.
- **Hanging Weight**: the Shrink fills first. You play Greta in the hall, with the kitchen knife.

## Development
- Blender assets: `tools/make_net.py` then `tools/crunch_net.py` (Greta, the syringe and dish).
- Test hooks: `HW.dbg.begin()`, `go(0-7)`, `tp`, `turn()`, `state()`, `HW.step(seconds)`; `tools/playbot.js` plays with input events only.

## Windows download
`NetWeight-win64.exe` on the [releases page](https://github.com/advaithsajith/net-weight/releases) runs the same game in its own window. It needs Microsoft Edge or Chrome, installs nothing, and is not code-signed, so Windows SmartScreen will ask before the first run.
