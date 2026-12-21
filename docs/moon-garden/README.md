# Moon Garden

If the antlers bend inward, keep moving. Burr Trap has a grapple tucked under each one.

[Open the full identification plate](./moon-garden.svg) · [Twelve more hull sketches](./nursery.md) · [Inspect the geometry](./check.mjs)

![Eight new Trees of the Night silhouettes, from a twin-gun midge to a branching factory](./moon-garden.svg)

## First flight

Use the [usual install](../../README.md#install) from this branch. The eight new blueprints sit beside the existing ships. The Seedling remains the starter. The regional fortress list still names Grove and Old Growth.

Start with **Dew Midge** against **Burr Trap**. Cross its open mouth once, then approach the same ship from behind. The useful question is how much warning the jaws give you before the grapple takes hold. Both lasers swivel, so a clean pass takes more than a change of angle.

| Blueprint | Blocks | What to watch under fire |
| --- | ---: | --- |
| [01 · Dew Midge](../../Trees%20of%20the%20Night/ships/87_Dew%20Midge.lua) | 14 | A Deep Root drives two Dew Repeaters. The central green dot is a harmless Glowcap. Take out one wing and half the guns go with it. |
| [02 · Glasswort](../../Trees%20of%20the%20Night/ships/87_Glasswort.lua) | 27 | The swept wings carry both Root Taps and four Sap Bladders. An Answer Thorn covers the collector. Clip one wing and watch how the surviving angled engine affects a pickup run. |
| [03 · Burr Trap](../../Trees%20of%20the%20Night/ships/87_Burr%20Trap.lua) | 32 | Two Root Grapples pull toward three Pollen Bursts. Thorn Bark lines the tips. Sever a shoulder at the core to take a grapple, a gun and an engine with it. |
| [04 · Needle Orchid](../../Trees%20of%20the%20Night/ships/87_Needle%20Orchid.lua) | 25 | Three Deep Roots carry a fixed Heartwood Lance. The two Lookouts can turn. Try crossing the spine during its two-second full charge, then watch the Lookouts track you. |
| [05 · Fiddlehead](../../Trees%20of%20the%20Night/ships/87_Fiddlehead.lua) | 33 | The blue curls are fourteen small Crown Arcs. Fireflies leave from the ends. Try clipping a stalk to remove a whole curl while the central Pollen Burst keeps firing. |
| [06 · Lantern Vine](../../Trees%20of%20the%20Night/ships/87_Lantern%20Vine.lua) | 66 | A Wandering Root carries two Moth Hives, two Aurora Ribbons and a Mycelial Seeder. The five Deep Roots include a central bank of three. Cut the outer lanterns and check whether the nursery can still turn away. |
| [07 · Clockflower](../../Trees%20of%20the%20Night/ships/87_Clockflower.lua) | 57 | The opposing pinwheel tips carry matching guns. One pair throws Mandala Blooms, the other draws Aurora Ribbons. Four small Answer Thorns cover the gaps. The pinwheel is a fixed factory. |
| [08 · Censer Tree](../../Trees%20of%20the%20Night/ships/87_Censer%20Tree.lua) | 67 | A blue Grove Crown shelters the tree. The Moth Hive sits high on the left. Two Moonroot Repulsors flank the core, with a Puffball Layer between the roots. Approach from below and try to get past the mines. |

## What was checked

These are playtest candidates. Every outline on the plate comes from the saved coordinates and the faction’s shape vertices. The glow and facets illustrate the parts. Game shrouds, projectile trails and live shields will look different.

Run `node docs/moon-garden/check.mjs` from the repository root with Node.js 18 or later. The script reads the existing block and shape tables and these eight hulls. It needs no packages and writes no files. Its parser covers the table layout used here.

- Each hull has one command block with faction 87. All 321 placements connect to their cores across 313 ordinary port pairs. Port positions must agree within 0.0005 units and facing angles must oppose within 0.00001 radians.
- Convex polygon tests found no overlaps above 0.0001 units. The largest measured penetration was under 0.000002 units after decimal rounding.
- All 26 external engine, launcher and lance exits have 400 units of straight clearance at the nozzle, projectile or beam width. The check assumes an unrotated payload in flight.
- The six mobile designs have positive forward thrust and steering torque. Side thrust cancels with all engines firing. Both Rootstock factories have no drives.
- The points column sums explicit block values. The game may price a ship differently. Thrust and torque are sums of block ratings, with thrust projected onto the ship’s forward axis.

The game still needs to load the files and test steering under damage, launcher behavior, shield recovery, AI selection and frame time with multiple Clockflowers firing. No new block, faction, region or save mechanic is required.

## Whole fleet

Run `node docs/moon-garden/check.mjs --fleet` to include the older hulls. The eight Moon Garden ships keep their original limits. Older coordinates have three decimal places and angles have four. The fleet check allows those hulls 0.0015 units of penetration from rounding, port gaps under 0.002 units and angle differences under 0.0001 radians. It also recognizes paired weapon sockets.

The original Sapling had a Light Shard cutting into both branches. Sap Tapper and Pollen Barge had Answer Thorns cutting into neighboring parts. Moving five blocks to free core sockets clears all eight overlaps while keeping the same parts and command settings. Check turret coverage and handling in Sandbox, especially when the Pollen Barge loses its nose.

The 34 ships contain 990 block placements and 85 exits. Fourteen straight sweeps graze their own launcher’s parent on **Brood Grove** and **Elder Grove**. Both drone types carry `NOCLIP_ALLY`. The report marks these for review. Fire both ships in Sandbox and watch all six and eight combs respectively for drones stuck at launch. Other blocked exits fail the check.

## Credits and licence

Trees of the Night by Rook with Claudia. The Moon Garden plate uses their block shapes and palette. [Code and blueprints](../../LICENSE) use AGPL v3.0. [Art and text](../../LICENSES/CC-BY-SA-4.0.txt) use CC BY-SA 4.0.
