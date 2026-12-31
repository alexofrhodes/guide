# Hotspots catalog

[[ASSETS/Hotspots/Demo|Index]]

Every fence, one live block, when to use. Aliases: `list` → `data`, `hotmaps` → `map`, `img-markup` → `annotated` (`layout: compact`).

## hotspots

Image or video pins with card layouts (side / overlay / filmstrip / radial) and author Edit.

```hotspots
options:
  media: ASSETS/Hotspots/demo.svg
  layout: side
  height: 280

## Harbour {at: 22%, 58%}
Deer statues at the mouth.
```

## annotated

Image | notes rail. No hotspot chrome.

```annotated
title: Reading the illustration
image: ASSETS/Hotspots/demo.svg

## Gate {at: 22%, 58%; label: Gate}
Main entrance.
```

## callouts

Leaders from labels to dots. Distinct from annotated.

```callouts
title: Marine Gate details
image: ASSETS/Hotspots/demo.svg

## Towers {at: 22%, 30%; side: left}
Two round towers.
```

## img-markup

Alias of annotated compact.

```img-markup
[ASSETS/Hotspots/demo.svg]

## Dome {at: 52%, 18%}
Tiled roof.
```

## tabs

```tabs
## Route
Stops for the walk.

## Pins
Banner · board
```

## columns

```columns
### Left
Staff notes.

---
### Right
Live map.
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

Folder slides, thumbs, compare slides, pin cards.

```carousel
options:
  height: 220
  thumbs: true

[ASSETS/Hotspots/sample-a.svg] Harbour
[ASSETS/Hotspots/demo.svg] Pins
```

## compare

Registered before/after wipe.

```compare
[ASSETS/Hotspots/sample-a.svg]
[ASSETS/Hotspots/sample-c.svg]
```

## table

Filter, sort, page, column hide, CSV copy.

```table
[ASSETS/Hotspots/ports.csv]
```

## data

Outline vs collapsible tree; cards; gallery; table widget.

```data
options:
  views: table, cards, outline, tree, gallery, chart
  by: type
  groupBy: type

[ASSETS/Hotspots/ports.csv]
```

## list

Alias of data.

```list
options:
  views: outline, tree

- Harbour
  - Mandraki
    visit: 20 min
```

## timeline

Spine, group chips, vis-timeline chart.

```timeline
1309..1522 | Knights Hospitaller | Palace and walls | group: Knights
1522 | Second siege | Suleiman takes Rhodes | group: Ottoman
1948 | Union with Greece | group: Modern
```

## map

Leaflet places, tracks, GPX.

```map
options:
  height: 240

[ASSETS/Hotspots/places.csv]
```

GPX track with start/end waypoints.

```map
options:
  height: 280

[ASSETS/Hotspots/places.gpx]
```

## pannellum

Equirectangular 360° viewer.

```pannellum
options:
  height: 440
  autorotate: false
  compass: true
  showControls: true
  yaw: 0
  pitch: 0
  hfov: 100
  hotspots:
    - id: dish-near
      x: 72
      y: 48
      title: Near dish
      text: Primary reflector.
      color: "#38bdf8"
    - id: dish-far
      x: 38
      y: 52
      title: Far dish
      text: Second antenna on the ridge.
    - id: sky
      yaw: 0
      pitch: 55
      title: Sky
      text: Clear highland sky above the array.

[ASSETS/Hotspots/pano-demo.jpg]
```

## quiz

```quiz
[ASSETS/Hotspots/quiz.json]
```

## flipcards

```flipcards
[ASSETS/Hotspots/deck.json]
```

## flashcards

```flashcards
[ASSETS/Hotspots/deck.json]
```

## playbook

Choose-your-own-adventure. See [[ASSETS/Hotspots/Demo-story]].

```playbook
options:
  title: Short walk
  height: 240

# start: Harbour
Pick a path.

- [Gate](#gate)
- [Palace](#palace)

# gate: Gate
The arch.

# palace: Palace
The courtyard.
```
