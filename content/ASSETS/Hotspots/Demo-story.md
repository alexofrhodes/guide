# Demo · playbook

[[ASSETS/Hotspots/Demo|Index]] · [[ASSETS/Hotspots/Catalog|Catalog]]

Choose a path. Gold and torch persist. **Back** undoes. **Restart** clears the save. **Map** lists scenes.

```playbook
options:
  title: Lost in the Old Town
  start: harbour
  stats: gold, torch
  init: gold=10
  height: 360

# harbour: Mandraki harbour
The ferry leaves. You have **{{gold}} €**.

- [Walk to the gate](#gate)
- [Take a taxi](#taxi) {if: gold>=8; add: gold -8}

# taxi: Palace square
The driver drops you by the palace. You have **{{gold}} €**.

- [Enter the gate](#gate)

# gate: d'Amboise Gate
{if: torch}
Your torch lights the tunnel.
{else}
The arch is dim.
{/if}

- [Buy a torch](#gate) {if: !torch & gold>=2; set: torch; add: gold -2}
- [Climb to the palace](#palace)
- [Back to the harbour](#harbour)

# palace: Grand Master
You reach the courtyard. The walk is done.

- [Harbour again](#harbour)
```
