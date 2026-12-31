# Demo · media

[[ASSETS/Hotspots/Demo|Index]]

## img-grid · cover

Consecutive refs = one row. Blank line = new row.

```img-grid
options:
  crop: cover
  gap: 0.35rem

[ASSETS/Hotspots/sample-a.svg]
[ASSETS/Hotspots/sample-b.svg]

[ASSETS/Hotspots/sample-c.svg]
[ASSETS/Hotspots/demo.svg]
```

## img-grid · contain

```img-grid
options:
  crop: contain

[ASSETS/Hotspots/sample-a.svg]
[ASSETS/Hotspots/sample-b.svg]
[ASSETS/Hotspots/sample-c.svg]
```

## masonry

```masonry
options:
  columns: 3
  gap: 0.85rem

[[ASSETS/Hotspots/sample-a.svg]]
[[ASSETS/Hotspots/sample-b.svg]]
[[ASSETS/Hotspots/sample-c.svg]]
![[ASSETS/Hotspots/demo.svg]]
```

## carousel · thumbs + compare slide

```carousel
options:
  height: 280
  thumbs: true
  captions: below

[ASSETS/Hotspots/sample-a.svg] Harbour blue
[ASSETS/Hotspots/sample-b.svg] vs [ASSETS/Hotspots/sample-c.svg]
[ASSETS/Hotspots/demo.svg] Sidecar pins from demo.hotspots.json
```

## carousel · fade + autoplay

Hover pauses. Reduced motion skips autoplay.

```carousel
options:
  animation: fade
  autoplay: true
  interval: 3500
  height: 240

[ASSETS/Hotspots/sample-c.svg] Fade
[ASSETS/Hotspots/sample-a.svg] Loops
[ASSETS/Hotspots/sample-b.svg]
```

## carousel · folder

Every SVG in this folder. `demo.svg` shows a pin-count chip; pin click opens a card on the slide.

```carousel
options:
  height: 240

[ASSETS/Hotspots/*.svg]
```

## compare

Same-size pair. Drag the handle. Focus the block, then **← →**. Default fit is cover when the aspect ratios match.

```compare
options:
  initial: 50
  labelBefore: A
  labelAfter: C

[ASSETS/Hotspots/sample-a.svg]
[ASSETS/Hotspots/sample-c.svg]
```

## pannellum

360° equirect. Drag to look around.

```pannellum
options:
  height: 440
  autorotate: false
  compass: true
  showControls: true
  hotspots:
    - id: dish-near
      x: 72
      y: 48
      title: Near dish
      text: Primary reflector.
    - id: dish-far
      x: 38
      y: 52
      title: Far dish
      text: Second antenna on the ridge.

[ASSETS/Hotspots/pano-demo.jpg]
```
