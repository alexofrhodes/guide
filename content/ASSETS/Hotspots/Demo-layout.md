# Demo · layout

[[ASSETS/Hotspots/Demo|Index]]

## tabs · top

```tabs
options:
  default: 0
  orientation: top

## Route
Stops and landmarks for the walk.

## Pins
Banner · board · hat-cam

## Notes
Keep radios on channel 2.
```

## tabs · left

```tabs
options:
  orientation: left

## Route
Stops and landmarks for the walk.

## Pins
Banner · board · hat-cam
```

## tabs · right

```tabs
options:
  orientation: right

## Route
Stops and landmarks for the walk.

## Pins
Banner · board · hat-cam
```

## tabs · community `tab:` syntax

With Markdown Tabs enabled, that plugin owns this fence. Disable Markdown Tabs to see Hotspots render it.

```tabs
tab: Greek
ΑΓΙΟΣ sample line

tab: English
Sample line
```

## columns · 1:1

```columns
options:
  split: "1:1"

### Left
Staff notes.

---
### Right
Live map on the tablet.
```

## columns · 1:2

```columns
options:
  split: "1:2"
  gap: 1.25rem

![[ASSETS/Hotspots/sample-a.svg]]

---
Long text stays in the wide column and should not wrap under the image on a wide pane.
```
