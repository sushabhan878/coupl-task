# Coupl

A React Native CLI prototype for a couple's shared wallet and card. The home screen was built from the supplied `Revised.jpg` reference and refined with custom artwork, masked card details, a budget indicator, payment shortcuts, an Overview sheet, profile sharing, and launch animations.

The application lives in **`coupl/`**. Run npm and React Native commands from that directory, where `package.json` is located.

The app uses static values. No backend, account registration, API key, or `.env` file is required.

## Quick start

After installing the platform tools described below:

```sh
git clone https://github.com/sushabhan878/coupl-task.git
cd coupl-task/coupl
npm ci
npm start
```

Keep Metro running. Open a second terminal in the same `coupl/` directory, start an Android emulator or connect a phone, and run:

```sh
npm run android
```

For an existing checkout, open its `coupl/` directory and start with `npm ci`. The original reference image is not needed at runtime; the application's assets are included.

## Requirements

| Tool or platform        | Project requirement                                                         |
| ----------------------- | --------------------------------------------------------------------------- |
| Node.js                 | `22.11.0` or newer, as declared in `coupl/package.json`                     |
| npm                     | Used with the committed `package-lock.json`; install with `npm ci`          |
| Java                    | JDK 17 was used for the verified Android build; set `JAVA_HOME` accordingly |
| Android Studio          | Android SDK tools and emulator management                                   |
| Android SDK Platform    | API `37`                                                                    |
| Android SDK Build-Tools | `37.0.0`                                                                    |
| Android NDK             | `27.1.12297006`                                                             |
| Android device/emulator | API `24` or newer; target SDK is `36`                                       |
| Gradle                  | `9.4.1`, supplied through the Gradle wrapper                                |
| iOS development         | macOS, Xcode, an iOS Simulator or device, Ruby, Bundler, and CocoaPods      |
| iOS deployment target   | `15.1`, as configured in the native project and React Native pod helper     |

Android versions come from [android/build.gradle](coupl/android/build.gradle). Use the wrapper instead of installing global Gradle. Ruby and CocoaPods constraints are defined in [Gemfile](coupl/Gemfile).

Android development can be done on Windows, macOS, or Linux. Building and running iOS requires macOS.

## Android setup and run

### 1. Install the Android tools

In Android Studio's SDK Manager, install:

- Android SDK Platform 37.
- Android SDK Build-Tools 37.0.0.
- Android SDK Platform-Tools and Command-line Tools.
- Android Emulator, if using an emulator.
- NDK 27.1.12297006 and CMake for the native build.

Configure these environment variables:

| Variable         | Value                                                                     |
| ---------------- | ------------------------------------------------------------------------- |
| `JAVA_HOME`      | The installed JDK 17 directory                                            |
| `ANDROID_HOME`   | The Android SDK directory                                                 |
| `PATH` additions | The JDK's `bin`, SDK's `platform-tools`, and SDK's `emulator` directories |

On Windows, the default SDK location is `%LOCALAPPDATA%\Android\Sdk`. Reopen your terminal after changing environment variables.

Check the tools:

```sh
node --version
npm --version
java -version
adb version
```

Gradle uses `JAVA_HOME`, which can differ from Java on `PATH`. In PowerShell, check the Java configured for Gradle with:

```powershell
& "$env:JAVA_HOME\bin\java.exe" -version
```

### 2. Prepare a device

For an emulator, create and start a device through Android Studio's Device Manager.

For a physical Android phone:

1. Enable Developer Options and USB debugging.
2. Connect the phone and accept its USB debugging prompt.
3. Confirm that `adb devices` lists it with status `device`.
4. Forward Metro's development port:

```sh
adb devices
adb reverse tcp:8081 tcp:8081
```

When several devices are connected, use `adb -s YOUR_DEVICE_ID reverse tcp:8081 tcp:8081` and select the intended device through the CLI:

```sh
npm run android -- --list-devices
```

### 3. Install dependencies and launch

From `coupl/`, install dependencies once:

```sh
npm ci
```

Terminal 1:

```sh
npm start
```

Terminal 2, also in `coupl/`:

```sh
npm run android
```

Keep Metro open on port `8081`. The first native build downloads Gradle and native dependencies, so it can take longer than subsequent builds.

### 4. Build a debug APK

From `coupl/`, on Windows PowerShell:

```powershell
cd android
.\gradlew.bat assembleDebug
cd ..
```

On macOS or Linux:

```sh
cd android
./gradlew assembleDebug
cd ..
```

The output is `coupl/android/app/build/outputs/apk/debug/app-debug.apk`, relative to the repository root. Debug builds use Metro for JavaScript during development. Production signing and store delivery are not configured; the current release variant also uses the debug signing configuration.

## iOS setup and run

On macOS, install Xcode and its command-line tools, then prepare an iOS Simulator or connect an iPhone. From `coupl/`:

```sh
npm ci
bundle install
cd ios
bundle exec pod install
cd ..
```

Start Metro in one terminal:

```sh
npm start
```

In a second terminal in `coupl/`:

```sh
npm run ios
```

To select an installed simulator or connected device:

```sh
npm run ios -- --list-devices
```

For Xcode development, open the generated `coupl/ios/coupl.xcworkspace` after installing pods. Run `bundle exec pod install` again from `coupl/ios/` after adding or changing native dependencies.

The iOS project is included, but it has not been built or visually verified in the Windows environment used for this implementation.

## Technology and commands

| Dependency or setting                             | Purpose                                                               |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| React Native `0.88.1`, Community CLI `20.2.0`     | Native Android and iOS application                                    |
| React `19.3.0`, TypeScript                        | Components, state, and typed callbacks                                |
| `react-native-svg`                                | Custom icons, gradients, artwork, and card borders                    |
| `react-native-safe-area-context`                  | Safe-area handling for the screen, footer, and sheet                  |
| `@react-native-clipboard/clipboard` `1.17.1`      | Copying the profile link                                              |
| React Native Animated, Modal, PanResponder, Share | Entrances, balance reveal, bottom sheet, gestures, and native sharing |
| Inter font files                                  | Bundled Regular, Medium, SemiBold, and Bold typography                |
| Hermes and New Architecture                       | Enabled in the Android configuration                                  |

This is a React Native CLI project with native `android/` and `ios/` folders. It does not require Expo Go.

Run these commands from `coupl/`:

| Command                   | Action                                        |
| ------------------------- | --------------------------------------------- |
| `npm ci`                  | Install the versions recorded in the lockfile |
| `npm start`               | Start Metro                                   |
| `npm run android`         | Build, install, and launch Android            |
| `npm run ios`             | Build and launch iOS on macOS                 |
| `npx tsc --noEmit`        | Check TypeScript                              |
| `npm run lint`            | Run ESLint                                    |
| `npm test -- --runInBand` | Run the Jest suite sequentially               |

## UI and interaction improvements

### Header and wallet balance

- Moved the profile header upward and added thin blue-purple glowing rings around the SK and KV avatars.
- Reworked the thunderbolt artwork and increased the headset icon's size and weight.
- Enlarged the Combined Wallet Balance label.
- Replaced the hidden amount with five heavier dots.
- Tapping the dots plays two left-to-right bouncing waves before revealing the amount. Repeated taps are ignored while the reveal is running.
- The revealed amount is bold green text. Tapping it hides the amount again.
- Replaced Wallet & Card Active with Add funds and Overview actions, with larger icons and labels.
- Added space between those actions and the card section.

### RuPay card

- Kept the layered layout, with a narrower, shorter RuPay card tucked behind the budget panel.
- Added a glowing outline along the top and sides, with an open bottom edge.
- Enlarged the SK badge and RuPay Platinum Coupl Card title.
- Masked the home-screen number as `XXXX XXXX XXXX 6778`, the expiry as `XX/XX`, and the CVV as `XXX`.
- Gave the detail columns fixed widths and tighter tracking. Text stays on one line and can shrink to fit, with spacing around the dividers.
- Removed the former card visibility and copy controls from Home.

### Budget panel

- Added a purple border that fades in at the left corner, thickens gently in the middle, and fades out at the right corner.
- Replaced the dots with a slim rounded progress track.
- Filled the track with a blue-to-purple gradient proportional to the percentage, currently `60%`.
- Used the same percentage for the fill, visible label, and screen-reader progress value.

### Payment shortcuts

- Organized Scan & Pay, Add Money, and Transfer into a primary row.
- Placed History, Statistics, Bills, Card, and More in a quieter utility row beneath a subtle divider.
- Replaced circular artwork with rounded square tiles and vector icons.
- Used one lavender accent for Scan & Pay, with smaller muted labels for a clearer hierarchy.
- Added press feedback and kept each action connected to its callback.

### KYC, footer, and layout

- Matched the KYC Approval pending banner's width to the panels above it.
- Moved the banner and its three pagination indicators down together.
- Replaced footer artwork with weighted vector icons, adjusted their size, and distributed all five evenly.
- Kept the footer fixed while content scrolls on shorter displays.
- Scaled the home layout from the 390 × 844 reference and used shared Inter typography.

The KYC status and pagination indicators are static presentation elements; carousel paging is not implemented.

## Animations

### First-load card entrance

The stack enters from the bottom in this order:

| Stage                     | Duration |
| ------------------------- | -------- |
| RuPay card                | 600 ms   |
| Budget panel              | 400 ms   |
| Payment shortcut panel    | 500 ms   |
| KYC banner and pagination | 320 ms   |

The entrance waits for native layout, two animation frames, and a short startup delay. The visible sequence takes about two seconds once the screen is ready.

- Cards slide upward and fade in using native-driven transforms and opacity.
- Each section becomes interactive and available to screen readers once it settles.
- An unfinished entrance resets when the app loses focus or goes into the background, then waits for the app to become visible again.
- Opening Overview, changing a callback, or returning to an already completed Home screen does not replay the entrance.
- Animation values reset when the entrance lifecycle starts, including development refreshes that preserve component state.
- Reduce Motion skips the sliding entrance and shows the completed layout. Enabling it midway also settles all sections immediately.
- Timers, animation frames, listeners, and active animations are cleaned up on unmount.

To replay the complete entrance, fully reload or relaunch the app. A normal re-render does not replay it.

### Balance and Overview motion

The balance uses a staggered dot wave followed by a fade to the green amount. Overview slides up from the bottom and closes with a downward animation. A short drag snaps the sheet back into position. Both interactions respect Reduce Motion.

## Overview and profile sharing

Tapping Overview opens a bottom sheet containing:

- The full static card number, expiry date, and CVV.
- Both profiles: Shagun Kalra and Khushali Verma, with initials and profile roles.
- A Share your profile section and Share to someone button.

Close the sheet with its close button, by tapping outside, by dragging the handle downward, or with Android Back. Content can scroll within the sheet, and the share action stays at the bottom with safe-area padding.

Share to someone copies this sample link before opening the phone's native share menu:

```text
https://coupl.example/u/shagun-khushali
```

The UI shows a Link copied confirmation. Repeated taps are blocked while sharing is pending. Copy and share failures give retry or paste-link feedback.

The `.example` URL is a static placeholder, not a hosted profile page. Only this URL is copied and shared; card details are not included in the share payload.

## Project structure

```text
coupl-task/
├── README.md                         # Full project guide
└── coupl/                            # Application root
    ├── App.tsx                       # Safe-area provider and Home entry
    ├── index.js                      # React Native registration
    ├── package.json
    ├── package-lock.json
    ├── android/                      # Native Android project
    ├── ios/                          # Native iOS project
    ├── src/
    │   ├── screens/HomeScreen.tsx     # Home sections, layout, and callbacks
    │   ├── hooks/useHomeEntrance.ts   # Entrance lifecycle and motion preferences
    │   ├── data/coupleProfile.ts      # Static card/couple data and sample URL
    │   ├── components/
    │   │   ├── AppText.tsx            # Shared Inter font selection
    │   │   ├── Icon.tsx               # Vector icon collection
    │   │   ├── HeaderArtwork.tsx      # Avatar rings and thunderbolt
    │   │   ├── CardEdgeGlow.tsx        # Wallet and budget outlines
    │   │   └── CardOverviewSheet.tsx   # Full card, profiles, gestures, and sharing
    │   └── assets/                   # Fonts, reference icons, and card texture
    ├── __tests__/
    │   ├── App.test.tsx
    │   ├── HomeEntrance.test.tsx
    │   └── Overview.test.tsx
    ├── jest.config.js
    ├── jest.setup.js                  # Clipboard native-module mock
    └── react-native.config.js         # Font asset configuration
```

Original shortcut images remain as reference assets; the current shortcut UI uses vector icons.

## Customization and integration

| Change                                                           | Location                                                                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Couple names, full card details, sample profile URL              | [coupleProfile.ts](coupl/src/data/coupleProfile.ts)                                                                       |
| Header labels/initials, sample amount, layout, shortcut grouping | [HomeScreen.tsx](coupl/src/screens/HomeScreen.tsx)                                                                        |
| Default budget percentage                                        | `Budget` component in `HomeScreen.tsx`                                                                                    |
| Entrance order, durations, and lifecycle                         | [useHomeEntrance.ts](coupl/src/hooks/useHomeEntrance.ts)                                                                  |
| Bottom sheet and share feedback                                  | [CardOverviewSheet.tsx](coupl/src/components/CardOverviewSheet.tsx)                                                       |
| Icon shapes and stroke weight                                    | [Icon.tsx](coupl/src/components/Icon.tsx)                                                                                 |
| Glowing borders and gradients                                    | [CardEdgeGlow.tsx](coupl/src/components/CardEdgeGlow.tsx) and [HeaderArtwork.tsx](coupl/src/components/HeaderArtwork.tsx) |
| Font selection                                                   | [AppText.tsx](coupl/src/components/AppText.tsx)                                                                           |

`HomeScreen` exposes typed `onAction` and `onNavigate` callbacks. These are the integration points for Add funds, shortcuts, profile/support/membership actions, KYC, and footer navigation. Overview is handled internally by the sheet.

The Overview sheet reads profile data from `coupleProfile.ts`. Header names and initials are currently declared in `HomeScreen.tsx`; update both locations when changing the couple shown in the prototype.

The current `App.tsx` renders Home without supplying these callbacks. Payments, transfers, scanning, bills, authentication, profile editing, real card services, KYC processing, and additional navigation screens are not connected. The wallet amount and budget percentage are also static.

Starter content was replaced with the custom home screen and reusable components. The application folder is tracked as regular repository files, so cloning requires no Git submodule setup. Dependencies, native build outputs, the generated Pods directory, and machine-specific configuration are excluded by the app's `.gitignore`.

## Validation

From `coupl/`:

```sh
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```

The current suite contains **14 tests** covering:

- Home controls and balance reveal/hide behavior.
- Reduced-motion balance behavior.
- Entrance order, native layout/paint gating, and prevention of unwanted replay.
- Background interruption and foreground restart of an unfinished entrance.
- Reduce Motion at startup and while the entrance is running.
- Overview content and dismissal using close, backdrop, and Android Back.
- Copy-before-share behavior, repeated-tap protection, and copy/share failure feedback.

TypeScript, ESLint, and all 14 tests passed during the latest implementation checks. The Android debug build succeeded, and the entrance order was checked on a physical Android phone. iOS validation remains to be done on macOS.

## Troubleshooting

### npm commands cannot find the project

Check that the terminal is in `coupl-task/coupl/`, not the repository's outer folder. The working directory must contain `package.json`.

### SDK location or Java is incorrect

Confirm `ANDROID_HOME` and `JAVA_HOME`, reopen the terminal, and make Android Studio's Gradle JDK match the intended JDK. To inspect the selected JVM on Windows, run `.\android\gradlew.bat --version` from `coupl/`.

If SDK discovery still fails, create `coupl/android/local.properties` with your actual SDK directory. For example, replacing `YOUR_USERNAME`:

```properties
sdk.dir=C:/Users/YOUR_USERNAME/AppData/Local/Android/Sdk
```

This file is machine-specific and ignored by Git. Install any missing SDK components and accept SDK licenses if Gradle requests them.

### The phone is offline or unauthorized

Run `adb devices`, unlock the phone, accept its USB debugging prompt, and check the USB cable or connection mode. With several devices attached, select the intended one using `--list-devices`.

### JavaScript does not load or the development screen is blank

Keep Metro running and repeat `adb reverse tcp:8081 tcp:8081` for a USB-connected phone. Fully reload the app after reconnecting it. If Metro reports stale module errors, stop it with Ctrl+C and restart it from `coupl/`:

```sh
npm start -- --reset-cache
```

Use the existing Metro process when port 8081 is in use, or stop it before starting another instance.

### The entrance animation does not replay

Fully reload or relaunch the app. Opening/closing Overview or returning to Home after a completed entrance intentionally keeps the settled layout. Keep the phone unlocked and the app visible. Check Reduce Motion or Android's Remove animations setting if motion is skipped. An unfinished entrance restarts when the app returns to the foreground.

### `RNCClipboard` is missing

Installing a native package requires a native rebuild; Fast Refresh updates JavaScript. Run `npm run android` again. On macOS, run `bundle exec pod install` in `coupl/ios/`, then rebuild iOS.

### Fonts or native assets do not update

Rebuild after changing linked font assets. The font source is `src/assets/fonts/`, with configuration in `react-native.config.js`. The Inter license is included in [OFL.txt](coupl/src/assets/fonts/OFL.txt).

### A shared profile link does not open a website

The shipped URL uses the reserved `.example` domain. Copying and native sharing work with the static string; a public profile page and real URL service are outside this prototype.
