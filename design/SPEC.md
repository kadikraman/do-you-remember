# Remember? redesign: developer spec

The design canvas holds every screen in light and dark mode. This file has the same values in text. `remember-theme.ts` has them as code.

Home stays native: SwiftUI Form rows with SF Symbols on iOS, Compose list items on Android, system fonts. The custom look lives in the board, tiles, result view, icon and splash.

## Colours

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F2F2F7` | `#000000` | Screen background on every screen, same as the iOS grouped background |
| `surface` | `#FFFFFF` | `#1C1C1E` | Moves and Time bar, Pairs found shelf, result stat cards |
| `label` | `#000000` | `#FFFFFF` | Primary text and numbers |
| `label2` | `#636366` | `#98989F` | Secondary text (4.5:1 or more on bg and surface) |
| `brand.navy` | `#161A2E` | `#161A2E` | Brand ink. Icon, light buttons and badges |
| `brand.lime` | `#C8F542` | `#C8F542` | Brand accent. Icon, dots, dark ring, New best pill |
| `tile.back` | `#1B2040` | `#2A3163` | Tile back fill |
| `tile.backLip` | `#0B0E1F` | `#151936` | Tile back bottom edge (depth) |
| `tile.backDots` | `#C8F542 at 42%` | `#C8F542 at 55%` | Dot grid on the back |
| `tile.face` | `#FFFFFF` | `#2C2C33` | Face-up tile (not matched) |
| `tile.faceLip` | `#C9CCD6` | `#111114` | Face-up bottom edge |
| `tile.ring` | `#161A2E` | `#C8F542` | 3 pt ring on a face-up tile |
| `badge.bg / badge.fg` | `#161A2E / #C8F542` | `#C8F542 / #161A2E` | Check badge on matched tiles |
| `miss` | `#D92D3A` | `#FF6B6B` | Mismatch ring and x badge |
| `slot.empty` | `#C7C7CC` | `#48484A` | Dashed border of an empty slot in the shelf |
| `button.primary` | `#161A2E / #C8F542` | `#C8F542 / #161A2E` | Play again: fill / label |
| `button.secondary` | `#FFFFFF / #161A2E, border #D1D1D6` | `#1C1C1E / #FFFFFF, border #3A3A3C` | Home button: fill / label, border |
| `pill.newBest` | `#C8F542 / #161A2E` | `#C8F542 / #161A2E` | New best this session pill: fill / label |

## Type

Bundle JetBrains Mono NL (the no-ligature build, OFL licence) with expo-font. Use ExtraBold (800) for glyphs and Bold (700) for numbers. Text outside the tiles follows Dynamic Type; text in the tiles does not (`allowFontScaling={false}`).

| Element | Font | Size | Notes |
|---|---|---|---|
| Tile glyph | JetBrains Mono NL ExtraBold (800) | tile × scale (per glyph, below) | No ligatures. lineHeight 1.32 × size. allowFontScaling off: the tile sets the size. |
| Shelf and result chip | JetBrains Mono NL ExtraBold | chip × scale × 0.92 | Same per-glyph scale and nudge. |
| Moves / Time value | JetBrains Mono Bold (700) | 24 pt, tabular digits | Scales with Dynamic Type from .title3, max 1.5×. |
| Moves / Time label | System | 13 pt (.footnote) | label2. |
| Pairs found header | System semibold / mono bold | 13 pt (.footnote) | Count in mono: 2 / 6. |
| Result title | System bold | 28 pt (.title1) | All pairs found. |
| Result exit line | JetBrains Mono Bold | 13 pt (.footnote) | exit 0 · 6 of 6 pairs, label2. |
| Result stat value | JetBrains Mono ExtraBold | 40 pt | Scales from .largeTitle, max 1.4×. |
| Buttons | System semibold | 17 pt (.headline) | 56 pt tall, 16 pt corner radius. |

## Tile and layout

| Property | Value |
|---|---|
| Screen margin | 20 pt (16 pt when the screen is under 390 pt wide) |
| Tile gap | 10 pt (8 pt when the tile is under 80 pt) |
| Columns | Easy 3, Medium 4, Hard 4 in portrait. Landscape and web: Easy 4. |
| Tile size | min((width − 2·margin − (cols−1)·gap) / cols, (free height − (rows−1)·gap) / rows) |
| Tile corner radius | round(0.20 × tile). 114 → 23, 83 → 17, 70 → 14 |
| Depth (lip) | max(3, round(0.04 × tile)) pt, a solid shadow under back and face-up tiles |
| Grid position | Bottom of the screen, 12 pt above the safe area. Free space above it holds the shelf. |
| Moves and Time bar | 64 pt tall (52 pt on small screens), 18 pt corner radius, below the nav bar |
| Pairs found shelf | Chip 44 pt (Easy), 40 pt (Medium, Hard), 26 pt in one row when height is tight |
| Corner mark | 0.13 × tile (min 9 pt), inset 0.085 × tile from top left |
| Badge | 0.21 × tile (min 18 pt), inset 0.06 × tile from top right |
| Back pattern | Dot every tile/6, dot radius 0.016 × tile; pair mark 0.27 × tile on a 0.44 × tile plate |

Layout from top to bottom: native nav bar, Moves and Time bar, Pairs found shelf, grid. The grid sits at the bottom, 12 pt above the safe area. Easy is 3 wide by 4 tall in portrait (114 pt tiles on iPhone 17 Pro). Hard on iPhone SE gives 79 pt tiles; glyphs stay legible down to 70 pt.

## Tile states

| State | Fill | Border | Depth | Badge | Motion |
|---|---|---|---|---|---|
| Back | tile.back + dots | none | lip (raised) | none | Tap: flip 300 ms |
| Face up | tile.face | 3 pt tile.ring, inside | lip + soft shadow, up 2 pt | none | Ring fades in at the end of the flip |
| Matched | glyph tint | none | pressed: down by the lip, no lip | check (badge.bg / badge.fg) | Sink 120 ms, tint 150 ms, badge spring |
| Mismatch | tile.face | 3 pt miss, inside | lip | x (miss / white) | Shake 240 ms, hold to 0.8 s, flip back 300 ms |

Tile back: `tileBack` fill, a lime dot grid (one dot every tile/6, radius 0.016 × tile), and the pair mark (two rounded squares, 0.27 × tile) on a round plate of the back colour (0.44 × tile). It has no text, so it cannot look like `??`.

## Per-glyph styles

Ink is the colour of the glyph and its corner mark. It sits on `tileFace` when face up and on the tint when matched; every ink passes 4.5:1 on both. Each glyph has its own hue (26 degrees apart) and its own corner mark (seven shapes, solid or hollow), so colour is never the only cue.

| Glyph | Name | Mark | Ink light | Tint light | Ink dark | Tint dark | Size × tile | Tracking | Nudge |
|---|---|---|---|---|---|---|---|---|---|
| `{}` | Object / block | solid circle | `#B6303E` | `#FFE6E5` | `#FFB4B3` | `#542526` | 0.4 | 0 em | 0 em |
| `</>` | JSX / HTML tag | hollow circle | `#057176` | `#D3F4F6` | `#3FE4EC` | `#003E41` | 0.34 | 0 em | 0 em |
| `=>` | Arrow function | solid diamond | `#7A6804` | `#F3EDD3` | `#E2CB5F` | `#3F3500` | 0.42 | 0 em | 0.03 em |
| `&&` | Logical AND | hollow diamond | `#5458C8` | `#E8ECFE` | `#BDC7FE` | `#2D3159` | 0.4 | 0 em | 0 em |
| `===` | Strict equality | solid star | `#027830` | `#DEF4E0` | `#8CE29B` | `#173F20` | 0.34 | 0 em | 0.03 em |
| `#!` | Shebang | hollow star | `#9B3B98` | `#FBE5F9` | `#F9ABF5` | `#492747` | 0.42 | 0 em | 0 em |
| `[]` | Array | solid square | `#AA4602` | `#FFE7DD` | `#FFB897` | `#522813` | 0.42 | 0 em | 0 em |
| `$_` | Shell prompt | hollow square | `#056E8C` | `#D5F2FF` | `#7AD9FE` | `#023B4D` | 0.4 | 0 em | 0 em |
| `//` | Comment | solid hexagon | `#576E01` | `#E8F1D8` | `#BBD875` | `#2F3B0C` | 0.4 | 0 em | 0 em |
| `??` | Nullish coalescing | hollow hexagon | `#7E49B8` | `#F1E8FF` | `#D7BCFF` | `#3D2C53` | 0.42 | 0 em | 0 em |
| `++` | Increment | solid triangle | `#905C05` | `#FCEAD4` | `#FFBC66` | `#4B2E01` | 0.44 | 0 em | 0.03 em |
| `**` | Exponent | hollow triangle | `#026ABC` | `#E0EFFF` | `#A3CFFF` | `#173758` | 0.46 | 0 em | 0.01 em |
| `!=` | Not equal | solid plus | `#04745F` | `#D6F5EB` | `#5BE6C5` | `#013F33` | 0.42 | 0 em | 0 em |
| `::` | Scope | hollow plus | `#AE316F` | `#FFE5EE` | `#FFAFCF` | `#502538` | 0.48 | 0.1 em | -0.085 em |

Nudge moves the glyph so its ink is centred (negative is up). `::` gets extra tracking so it reads as two colons, not four dots. `**` and `++` get a larger size because their ink is short.

## Motion

- Flip: rotateY 0 to 180 degrees in 300 ms, easing cubic-bezier(0.2, 0.8, 0.2, 1), perspective 900. Swap faces at 90 degrees (backfaceVisibility hidden).
- Match: 120 ms after the second flip, both tiles sink by the lip and fill with the tint. The check badge scales from 0.5 to 1 (spring, damping 14, stiffness 260). The shelf slot fills at the same time. Light impact haptic.
- Mismatch: rings and x badges appear when the second flip ends. Shake translateX 0, −6, 6, −4, 4, 0 in 240 ms. 800 ms after the second flip ends, both flip back. Taps are ignored until then.
- Finish, under 0.9 s in total: matched tiles shrink into the chip row (250 ms, 30 ms stagger), Moves and Time count up (300 ms), the New best pill pops (spring, 200 ms) with a success haptic.
- Reduce Motion: flips become a 150 ms crossfade. No shake, no sink, no count-up. The result view fades in.

## Result view

Shows the two last-matched tiles, the title "All pairs found", a mono line `exit 0 · 6 of 6 pairs`, the "New best this session" pill (or a plain "Best this session" line), Moves and Time cards, the row of found glyph chips, then "Play again" (primary) and "Home" (secondary) at the bottom.

## Assets

| File | Size | Use |
|---|---|---|
| `assets/icon/ios-icon-light.png` | 1024 × 1024, opaque | iOS default icon, also top-level `icon` |
| `assets/icon/ios-icon-dark.png` | 1024 × 1024, opaque | iOS 18 dark icon |
| `assets/icon/ios-icon-tinted.png` | 1024 × 1024, grayscale | iOS 18 tinted icon |
| `assets/icon/android-adaptive-foreground.png` | 1024 × 1024, transparent | Art inside the centre 66% |
| `assets/icon/android-adaptive-background.png` | 1024 × 1024 | Lime `#C8F542` |
| `assets/icon/android-adaptive-monochrome.png` | 1024 × 1024, transparent | Themed icon (Android 13+) |
| `assets/icon/favicon.png` | 64 × 64 | Web |
| `assets/icon/splash-icon.png` | 1024 × 1024, transparent | Splash, shown 200 pt wide |
| `assets/icon/mark-1024.png` | 1024 × 1024, transparent | Home header mark, shown at 60 pt |

## app.json

```json
{
  "expo": {
    "icon": "./assets/icon/ios-icon-light.png",
    "ios": {
      "icon": {
        "light": "./assets/icon/ios-icon-light.png",
        "dark": "./assets/icon/ios-icon-dark.png",
        "tinted": "./assets/icon/ios-icon-tinted.png"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/icon/android-adaptive-foreground.png",
        "backgroundImage": "./assets/icon/android-adaptive-background.png",
        "monochromeImage": "./assets/icon/android-adaptive-monochrome.png"
      }
    },
    "web": { "favicon": "./assets/icon/favicon.png" },
    "plugins": [
      ["expo-splash-screen", {
        "image": "./assets/icon/splash-icon.png",
        "imageWidth": 200,
        "backgroundColor": "#F2F2F7",
        "dark": {
          "image": "./assets/icon/splash-icon.png",
          "backgroundColor": "#000000"
        }
      }]
    ]
  }
}
```

Splash backgrounds match Home (`#F2F2F7` light, `#000000` dark). When Home appears, scale the mark from the splash size into the 60 pt header mark (350 ms, ease-out).

## Designs

`designs/` has a PNG of every board from the canvas: Home, splash, Easy and Hard boards (and Hard on iPhone SE), result, tile states and glyph set, icon set and this spec.
