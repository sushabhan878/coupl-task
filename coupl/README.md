# Coupl

React Native CLI app. The home screen reproduces `../Ideation/Revised.jpg`, including its original text, card, colors, shortcut grid, KYC carousel preview, and bottom navigation.

## Run

```sh
npm install
npm start
```

In a second terminal:

```sh
npm run android
```

For iOS, install native dependencies with `bundle install` and `cd ios && bundle exec pod install`, then run `npm run ios` on macOS.

## Source

- `App.tsx`: application entry and safe-area provider.
- `src/screens/HomeScreen.tsx`: native screen components measured against the 390 × 844 reference. The layout scales with device width. Shorter displays can scroll while the footer stays anchored.
- `src/components/Icon.tsx`: vector icons for support and the verification banner.
- `src/components/HeaderArtwork.tsx`: thin glowing avatar rings and the gradient thunderbolt artwork.
- `src/assets/icons`: original shortcut and navigation artwork extracted from the supplied reference.
- `src/assets/fonts`: bundled Inter fonts and their license, linked for Android and iOS.
- `src/assets/wallet-texture.png`: reference card background artwork without text or controls. The screen's text and controls are native components.

The combined wallet balance starts as `...`. Tap it to reveal the amount; tap again to hide it. `HomeScreen` exposes `onAction` and `onNavigate` callbacks for connecting the home screen to the rest of the app. No transaction fixtures or placeholder destination screens are included.

## Checks

```sh
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```
