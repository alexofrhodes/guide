# Demo · hotspots

[[ASSETS/Hotspots/Demo|Index]]

## side + stack

```hotspots
options:
  media: ASSETS/Hotspots/demo.svg
  layout: side
  present: stack
  height: 380
  numbers: on
  select: bar
  pins: number

## Mandraki harbour {at: 22%, 58%; color: #1d4ed8; label: start}
Deer statues mark the old harbour mouth.

## Street of the Knights {at: 68%, 32%; color: #0f766e; label: walk}
Cobbles climb from the commercial harbour.

## Palace courtyard {at: 48%, 72%; color: #b45309; label: end}
Shade after the climb.
```

## side + list

All cards stay visible in the rail.

```hotspots
options:
  media: ASSETS/Hotspots/demo.svg
  layout: side
  present: list
  height: 320

## Gate {at: 22%, 58%}
Arrive.

## Tower {at: 68%, 32%}
Look out.
```

## overlay

One caption on the image. Prev/Next swaps captions.

```hotspots
options:
  media: ASSETS/Hotspots/demo.svg
  layout: overlay
  height: 400
  numbers: on
  select: glow
  pins: dot

## Evening on the walls {at: 40%, 45%}
One caption on the image.

## Gate shadow {at: 22%, 58%}
Cooler light under the arch.
```

## filmstrip

```hotspots
options:
  media: ASSETS/Hotspots/demo.svg
  layout: filmstrip
  height: 300
  select: ring

## Gate {at: 22%, 58%; color: #1d4ed8}
Frame 1 — arrive.

## Wall walk {at: 55%, 40%; color: #0369a1}
Frame 2 — climb.

## Tower {at: 68%, 32%; color: #0f766e}
Frame 3 — look out.
```

## radial

Chip rail + detail under the media.

```hotspots
options:
  media: ASSETS/Hotspots/demo.svg
  layout: radial
  height: 440
  select: pulse

## Gate {at: 22%, 58%; color: #1d4ed8}
Orbit chips pick the stop.

## Tower {at: 68%, 32%; color: #0f766e}
Next rotates the constellation.

## Yard {at: 48%, 72%; color: #b45309}
Third chip.
```

## sidecar JSON

```hotspots
options:
  src: ASSETS/Hotspots/demo.hotspots.json
  height: 360
```

## video cues

Play the clip. Pins and the card appear in the cue window (or when you click a cue). Cues pause (`interrupt: pause`). **Continue** resumes. Authoring: `pins: always`. Sidecar: `clip-a.hotspots.json`.

```hotspots
options:
  media: ASSETS/Hotspots/clip-a.mp4
  layout: side
  interrupt: pause
  height: 320

## Open {at: 30%, 40%; t: 0.4}
First cue — playback pauses.

## Middle {at: 55%, 50%; t: 1.6}
Second cue.

## Close {at: 70%, 35%; t: 2.8}
Last cue.
```

## annotated / callouts / img-markup (alias → annotated compact)

```annotated
kicker: LOOK CLOSER
title: Reading the illustration
image: ASSETS/Hotspots/demo.svg

## Gate {at: 22%, 58%; label: Gate; color: #1d4ed8}
Main entrance — tap pin or card.

## Tower {at: 68%, 32%; label: Tower; color: #0f766e}
Wall walk high point.

## Yard {at: 48%, 72%; label: Yard; color: #b45309}
Open court.
```

```callouts
title: Marine Gate details
image: ASSETS/Hotspots/demo.svg

## Towers {at: 22%, 30%; side: left}
Two round towers guard the entrance.

## Relief {at: 50%, 40%; side: left}
Stone relief above the arch.

## Arch {at: 52%, 70%; side: right}
Old way in from the harbour.
```

```img-markup
[ASSETS/Hotspots/demo.svg]

## Dome {at: 52%, 18%; label: Dome}
Tiled roof detail.

## Door {at: 48%, 72%}
Main entrance.
```

## empty

No `##` pins. Readable empty text, not a blank card.

```hotspots
options:
  media: ASSETS/Hotspots/sample-a.svg
  layout: side
  height: 220
```
