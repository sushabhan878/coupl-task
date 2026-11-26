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
- `src/screens/HomeScreen.tsx`: native screen components based on the 390 × 844 reference, with a compact wallet card tucked behind the budget panel. The layout scales with device width and scrolls while the footer stays anchored. The KYC banner matches the panel width and sits with its pagination below the shortcut panel with extra spacing.
- `src/components/Icon.tsx`: vector icons for shortcut tiles, support, footer navigation, and the verification banner, with adjustable size and stroke weight.
- `src/components/HeaderArtwork.tsx`: thin glowing avatar rings and the gradient thunderbolt artwork.
- `src/components/CardEdgeGlow.tsx`: card edge glow and a thin purple budget border that thickens gently at the center and fades away at both upper corners.
- `src/assets/icons`: original shortcut artwork extracted from the supplied reference.
- `src/assets/fonts`: bundled Inter fonts and their license, linked for Android and iOS.
- `src/assets/wallet-texture.png`: reference card background artwork without text or controls. The screen's text and controls are native components.

The combined wallet balance starts as five bold dots. Tap them to play a short left-to-right bouncing wave, then reveal the amount. Tap the amount to hide it again. The reveal respects reduced-motion settings and ignores repeated taps while the wave is playing. Add funds and Overview sit below the balance and use the existing add-money and statistics actions. `HomeScreen` exposes `onAction` and `onNavigate` callbacks for connecting the home screen to the rest of the app. No transaction fixtures or placeholder destination screens are included.

The shortcut panel gives Scan & Pay, Add Money, and Transfer a primary row, followed by a quieter row for History, Statistics, Bills, Card, and More. Rounded square tiles use a single lavender accent for Scan & Pay, muted labels, and visible press feedback.

## Checks

```sh
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```
