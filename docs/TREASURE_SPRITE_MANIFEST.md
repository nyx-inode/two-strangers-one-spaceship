# PROP-03 treasure sprite manifest

**Status:** specification for optional painted raster sprites. No production raster sprite exists yet. Explore Mode now uses safe, distinctive inline SVG artefacts from `js/art/treasure_art.js`, and the Ship's Log chest uses the same allow-listed vector family. Earlier concept mockups must not be used as production assets.

## Common requirements (all 13)
- **Format:** transparent WebP (lossy with alpha, quality about 85), sRGB. One file per object. Path: `assets/elysium/treasures/<id>.webp`.
- **Source size:** 512 x 512 px, object centred, 16 px empty margin, no cropping of glow.
- **Delivered size budget:** at most 24 KB each (about 310 KB for all 13).
- **Content rules:** no text, labels, UI, frames, circles, icons or "treasure" cues. Realistic alien artefacts with intricate organic or crystalline material, small wear, texture and micro-detail. Cyan, teal and violet bioluminescent accents that match the ELYSIUM palette (the master's cyan #2de2d0 and violet #a98bff glows).
- **Lighting:** lit from the upper left like the master (twilight sky, cool rim light on the upper-left edge, faint warm bounce from below). A soft contact shadow baked in at the base so the object sits in its surroundings. Keep the glow inside the object's own pixels (no large halo) so genuine and misleading objects have the same prominence.
- **Equal prominence:** genuine and red-herring sprites share the same silhouette size band, the same glow strength and the same level of detail. Nothing about a sprite may reveal whether it is genuine. Genuine objects become distinctive only after discovery (collection artwork, chest, reveal).
- **Rendering size in Explore Mode:** 56 to 96 master pixels across (that is 5 to 9 percent of the 836 px master height), drawn inside the existing 44 px minimum hit target (the button stays at least 44 px even when the sprite is smaller). The sprite is anchored at its centre on the verified hotspot coordinate.
- **Motion:** all sprites are still images. Optional shared effect: a very slow glow breathe (opacity 0.85 to 1, 4 to 6 s, transform and opacity only), removed under `prefers-reduced-motion`. No per-sprite animation frames.
- **Embedding:** where noted, supply one optional foreground occluder (a leaf, root or frond, transparent WebP, up to 128 x 128) so the object looks partly hidden.
- **Chest and inspection art:** the same sprite is reused (scaled to 56 px in compartments and 112 px in inspection). Please keep the object readable at 56 px.

## Genuine treasures (5)
| id | Name | Mission | Appearance | Placement (master px, Mission 1 verified; others to be verified) | Glow |
|---|---|---|---|---|---|
| `whispering_seed` | Whispering Seed | 1 First Contact | Thumb-sized seed, ribbed dark-green husk split along one seam, a thread of cyan light inside, tiny filaments that look like they are listening. | Between the glowing roots of the great tree, (693, 425). Partly covered by a root (optional occluder). | Soft cyan seam light |
| `babel_pearl` | Babel Pearl | 2 Lost in Translation | Pearl with a lightly fractured, many-faceted nacre surface, violet and teal interference colours, cradled in a half-open alien shell lip. | River shallows or a rock pool near the waterfalls. Candidate (1150, 640), to be verified. | Violet inner shimmer |
| `starlight_compass` | Starlight Compass | 3 The Great Space Heist | Palm-sized compass of weathered bone-white alloy, an etched bezel, a needle of pale gold, a violet jewel at the pivot. | Among rocks or ruin stones near the ring arch. Candidate (1030, 330), to be verified. | Violet jewel, faint gold needle |
| `frozen_memory_shard` | Frozen Memory Shard | 4 The Memory Nebula | Tall sliver of clear ice-crystal with a tiny warm light suspended inside it, frost on the lower edge. | At the base of a waterfall. Candidate (1310, 545), to be verified. | Warm amber core inside cool cyan ice |
| `heart_of_the_cosmos` | Heart of the Cosmos | 5 Destination Unknown | Orb of dark glass holding a slow spiral of violet and cyan light, set in a ring of fine metal roots. | Inside or beside the glowing ring arch. Candidate (1135, 345), to be verified. | Violet and cyan spiral core |

## Red herrings (8, reused across missions at different spots with different Ship's AI lines)
| id | Object | Appearance | Used in missions | Mission 1 spot |
|---|---|---|---|---|
| `cap_mushroom` | Suspicious mushroom | Small bioluminescent cap, white speckles, cyan underside. Must be clearly a smaller cousin of the master's big mushrooms. | 1, 2, 3, 5 | (165, 722) and (1790, 697) are real mushrooms in the master; the sprite would sit beside them. Final decision needed (see below). |
| `glow_pebble` | Glowing pebble | Smooth river stone with one vein of teal light. | 1, 2, 3, 4 | River shallows (1150, 640) |
| `vine_bulb` | Vine bulb | Golden translucent seed pod hanging from a vine. | 1, 2, 4 | Golden vines (522, 298) |
| `space_boot` | Lost space boot | A scuffed, moss-grown boot with a cracked visor-light. | 1, 2, 3 | none yet |
| `seashell` | Shiny seashell | Spiral shell with a pearl lip, faintly violet. | 2, 4 | none |
| `nav_chip` | Broken navigation chip | Cracked square chip with a dead cyan trace, corroded contacts. | 3, 5 | none |
| `ice_cube` | Glowing ice cube | A near-perfect cube of cyan ice, slightly melted, slightly smug. | 4, 5 | none |
| `fake_core` | Fake cosmic core | A glossy sphere with a painted-on swirl that does not quite match the real thing. | 5 | none |

**Open question for the Mission 1 mushroom spots:** the two verified mushroom hotspots sit on mushrooms that are already painted into the master, so a sprite there would double them. Either keep those two as "found in the art" with no sprite, or move one herring to a new spot and use `cap_mushroom` there. Please decide when the sprites are supplied.

## Additional art needed for convincing depth (not requested yet, listed so nothing is faked)
The master is a flat 1881 x 836 image, so Explore Mode can only simulate depth. What it can move today: mist, light points and spores drift at their own rates and everything zooms gently. The foreground corner plate is a pixel copy of the master, so moving it would ghost the mushrooms and it is therefore kept locked. For real parallax and swaying vegetation these assets would be needed:
1. **Clean foreground plate:** the bottom-left and bottom-right plants and mushrooms repainted as isolated transparent layers, with those areas removed from the master. 1881 x 836, transparent WebP.
2. **Mid-ground tree and cliff layer:** the great trees and cliff line isolated with transparent sky, plus the master repainted behind them. Enables 5 to 10 percent parallax.
3. **Sky and planet plate:** the sky without the planet, and the planet and ring as separate sprites (the earlier motion pack could not be matched to the baked master).
4. **Hanging tendrils:** the vines at the top left as a separate transparent layer so they can sway without moving the trees.
With layers 1 to 4 the camera could move each layer at a different rate and the sprites could sit between layers. Without them, treat the current effect as depth cues, not true parallax.
