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
- `src/components/CardOverviewSheet.tsx`: animated, swipe-dismissable Overview sheet with the complete card, both profiles, and native link sharing.
- `src/components/AppText.tsx`: shared Inter typography for the home screen and Overview sheet.
- `src/hooks/useHomeEntrance.ts`: sequential card entrances with native animations, reduced-motion support, and cancellation on unmount.
- `src/data/coupleProfile.ts`: static card and couple details plus the sample profile link.
- `src/assets/icons`: original shortcut artwork extracted from the supplied reference.
- `src/assets/fonts`: bundled Inter fonts and their license, linked for Android and iOS.
- `src/assets/wallet-texture.png`: reference card background artwork without text or controls. The screen's text and controls are native components.

The combined wallet balance starts as five bold dots. Tap them to play a short left-to-right bouncing wave, then reveal the amount. Tap the amount to hide it again. The reveal respects reduced-motion settings and ignores repeated taps while the wave is playing. Add funds uses the existing add-money action. Overview opens a bottom sheet with the full static card details and both couple profiles. Close it with the close button, the backdrop, Android Back, or a downward drag on its handle. The sheet respects reduced-motion settings and scrolls on shorter screens.

Share to someone copies `https://coupl.example/u/shagun-khushali` to the clipboard before opening the native share menu. This is a reserved example URL for the static UI, not a hosted profile page. Only the profile URL is shared. The card number, expiry, and CVV stay out of the shared content. The clipboard dependency needs an Android rebuild or an iOS pod install after updating dependencies.

`HomeScreen` exposes `onAction` and `onNavigate` callbacks for connecting the remaining home actions to the rest of the app.

The shortcut panel gives Scan & Pay, Add Money, and Transfer a primary row, followed by a quieter row for History, Statistics, Bills, Card, and More. Rounded square tiles use a single lavender accent for Scan & Pay, muted labels, and visible press feedback.

The budget uses a slim rounded progress bar with a blue-to-purple gradient. Its fill width, percentage label, and accessibility value use the same percentage.

On the first Home load, the RuPay card rises from the bottom, followed by the budget, shortcut panel, and KYC banner with its pagination. The entrance waits for native layout and paint, then runs for about two seconds. If the app loses focus or goes into the background before it finishes, it resets and waits until the app is visible again. Once complete, opening Overview or updating the screen does not replay it. Each section becomes interactive once it settles. Reduce Motion shows the completed layout immediately, including when enabled during the entrance.

## Checks

```sh
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```
