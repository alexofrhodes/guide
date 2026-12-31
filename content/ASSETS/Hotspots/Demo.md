# Hotspots demo

Plugin **0.6.0**. Open in **Reading view**. Reload Hotspots after a build.

| Note | What it covers |
|------|----------------|
| [[ASSETS/Hotspots/Demo-hotspots]] | Image/video pins, layouts, sidecar, chrome |
| [[ASSETS/Hotspots/Demo-layout]] | tabs (md-kit + `tab:`), columns |
| [[ASSETS/Hotspots/Demo-media]] | img-grid, masonry, carousel, compare, pannellum, folder refs |
| [[ASSETS/Hotspots/Demo-data]] | table, data, list, timeline, map, GPX, hotmaps |
| [[ASSETS/Hotspots/Demo-study]] | quiz, flipcards, flashcards |
| [[ASSETS/Hotspots/Demo-story]] | playbook |
| [[ASSETS/Hotspots/Catalog]] | every fence, when to use |

Existing community ` ```tabs ` notes with `tab: Title` still work while Markdown Tabs is enabled.

## hotspots

Try **Prev / Next**. **Edit** stays collapsed until you open it.

```hotspots
options:
  media: ASSETS/Hotspots/demo.svg
  layout: side
  height: 340

## Mandraki harbour {at: 22%, 58%; color: #1d4ed8}
Deer statues mark the old harbour mouth.

## Street of the Knights {at: 68%, 32%; color: #0f766e}
Cobbles climb toward the palace.
```

## annotated

```annotated
title: Reading the illustration
image: ASSETS/Hotspots/demo.svg

## Gate {at: 22%, 58%; label: Gate}
Main entrance — tap pin or card.
```

## callouts

```callouts
title: Marine Gate details
image: ASSETS/Hotspots/demo.svg

## Towers {at: 22%, 30%; side: left}
Two round towers guard the entrance.
```

## img-markup

```img-markup
[ASSETS/Hotspots/demo.svg]

## Dome {at: 52%, 18%; label: Dome}
Tiled roof detail.
```

## tabs

```tabs
## Route
Stops and landmarks for the walk.

## Pins
Banner · board · hat-cam
```

## columns

```columns
### Left
Staff notes.

---
### Right
Live map on the tablet.
```

## img-grid

```img-grid
[ASSETS/Hotspots/sample-a.svg]
[ASSETS/Hotspots/sample-b.svg]
```

## masonry

```masonry
[[ASSETS/Hotspots/sample-a.svg]]
[[ASSETS/Hotspots/sample-b.svg]]
[[ASSETS/Hotspots/sample-c.svg]]
```

## carousel

Click the block, then **← →**.

```carousel
options:
  height: 240
  thumbs: true
  captions: below

[ASSETS/Hotspots/sample-a.svg] Harbour blue
[ASSETS/Hotspots/sample-b.svg] Harbour green
```

## compare

Drag the handle, or focus the block and use **← →**.

```compare
[ASSETS/Hotspots/sample-a.svg]
[ASSETS/Hotspots/sample-c.svg]
```

## table

Click a header to sort. Filter box above the grid.

```table
[ASSETS/Hotspots/ports.csv]
```

## data

Switch views with the chips.

```data
options:
  views: table, cards, chart
  by: type

[ASSETS/Hotspots/ports.csv]
```

## list

```list
options:
  views: outline, table, cards

- Harbour
  - Mandraki
    visit: 20 min
  - Kolona
    visit: 15 min
```

## timeline

```timeline
1309..1522 | Knights Hospitaller | Palace and walls
1522 | Second siege | Suleiman takes Rhodes
```

## map

```map
options:
  height: 280

[ASSETS/Hotspots/places.csv]
```

## quiz

```quiz
[ASSETS/Hotspots/quiz.json]
```

## flipcards

Tap a card to flip.

```flipcards
[ASSETS/Hotspots/deck.json]
```

## flashcards

```flashcards
[ASSETS/Hotspots/deck.json]
```

## missing file

Readable error, not a blank block.

```table
[ASSETS/Hotspots/missing.csv]
```
