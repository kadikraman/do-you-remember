# Remember?

A memory game for developers. Flip two tiles and find every matching pair of code symbols.

## Levels

- **Easy**: 4 x 3 tiles, 6 pairs
- **Medium**: 4 x 4 tiles, 8 pairs
- **Hard**: 4 x 5 tiles, 10 pairs

Each game counts moves and time. The home screen shows your best result for the current app session.

## Glyphs

Tiles show code symbols such as `{}`, `</>`, `=>`, `&&`, `===`, `#!`, `[]`, `$_`, `//`, `??`, `++`, `**`, `!=` and `::`. Each game picks a random subset. They live in `constants/glyphs.ts`.

## Stack

- Expo SDK 58 / expo-router
- React Native 0.88, React 19, TypeScript
- Reanimated 4 for the tile flip

## Running locally

```bash
bun install
npx expo run:ios     # iOS simulator
npx expo run:android # Android emulator
```
