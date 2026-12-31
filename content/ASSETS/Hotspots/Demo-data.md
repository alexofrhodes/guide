# Demo · data

[[ASSETS/Hotspots/Demo|Index]]

## table

Sort by header. Filter. Page with Prev/Next.

```table
[ASSETS/Hotspots/ports.csv]
```

## data views

Chips switch table / cards / outline / tree / gallery / chart.

```data
options:
  views: table, cards, outline, tree, gallery, chart
  by: type
  groupBy: type

[ASSETS/Hotspots/ports.csv]
```

## list

```list
options:
  views: outline, tree, table, cards
  groupBy: visit

- Harbour
  - Mandraki
    visit: 20 min
    area: east
  - [x] Kolona
    visit: 15 min
    area: east
- Beaches
  - Elli
    visit: 2 h
    area: north
```

## timeline · vertical

```timeline
options:
  view: vertical

1309..1522 | Knights Hospitaller | Palace and walls | group: Knights | color: #e11d48
1522 | Second siege | Suleiman takes Rhodes | group: Ottoman | color: #059669
1948 | Union with Greece | group: Modern | color: #2563eb
```

## timeline · alternate

```timeline
options:
  view: alternate

1309 | Knights arrive
1522 | Ottoman siege
1948 | Union with Greece
```

## timeline · horizontal

```timeline
options:
  view: horizontal

1309 | Knights arrive
1522 | Ottoman siege
1948 | Union with Greece
```

## timeline · chart

Ranges show as bars.

```timeline
options:
  view: chart

1309..1522 | Knights rule
1522..1912 | Ottoman rule
1948 | Union with Greece
```

## map · CSV

```map
options:
  height: 320

[ASSETS/Hotspots/places.csv]
```

## map · inline

```map
options:
  height: 280

36.4446, 28.2235 | d'Amboise Gate | Entrance to the **medieval town** | #e11d48
36.4463, 28.2246 | Palace of the Grand Master | Museum
```

## map · track + GPX

```map
options:
  height: 280

track: Walk along the moat | #f59e0b
36.4446, 28.2235 | Start
36.4436, 28.2252
36.4430, 28.2275
36.4434, 28.2300 | End
end
```

GPX track with start/end waypoints. The polyline should read on the map.

```map
options:
  height: 280

[ASSETS/Hotspots/places.gpx]
```

## hotmaps alias

```hotmaps
[ASSETS/Hotspots/places.csv]
```
