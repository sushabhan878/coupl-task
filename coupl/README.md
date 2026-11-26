# Coupl mobile app

This directory contains the React Native CLI application and its `package.json`.

Read the [complete project guide](../README.md) for prerequisites, Android and iOS setup, run instructions, UI improvements, animations, project structure, static data, testing, and troubleshooting.

## Run Android

After installing the required Android tools, run from this directory:

```sh
npm ci
npm start
```

Keep Metro running. Open a second terminal in this directory:

```sh
npm run android
```

For a USB-connected phone, enable USB debugging, accept the authorization prompt, and run `adb reverse tcp:8081 tcp:8081`.

## Run iOS

On macOS, from this directory:

```sh
npm ci
bundle install
cd ios
bundle exec pod install
cd ..
```

Run `npm start` in one terminal and `npm run ios` in another, both from this directory.

## Checks

```sh
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```

The app uses static data and a sample profile link. No backend or environment file is required. See the [full guide](../README.md#customization-and-integration) for the current integration points and implementation scope.
