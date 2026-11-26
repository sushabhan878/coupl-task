import { useEffect, useMemo, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  Platform,
} from 'react-native';

const STAGES = ['card', 'budget', 'shortcuts', 'kyc'] as const;
const DURATIONS = [600, 400, 500, 320];
type Stage = (typeof STAGES)[number];

function entranceStyle(progress: Animated.Value, distance: number) {
  return {
    opacity: progress.interpolate({
      inputRange: [0, 0.25, 1],
      outputRange: [0, 1, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [Math.max(64, distance), 0],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
}

export default function useHomeEntrance(
  origin: number,
  positions: Record<Stage, number>,
  layoutReady: boolean,
) {
  const [progress] = useState(() => ({
    card: new Animated.Value(0),
    budget: new Animated.Value(0),
    shortcuts: new Animated.Value(0),
    kyc: new Animated.Value(0),
  }));
  const [settled, setSettled] = useState(0);

  useEffect(() => {
    if (!layoutReady) {
      return;
    }
    let cancelled = false;
    let started = false;
    let completed = false;
    let preferenceChanged = false;
    let active: Animated.CompositeAnimation | null = null;
    let appActive = AppState.currentState === 'active';
    let focused = true;
    let reduceMotion: boolean | null = null;
    let frame: number | null = null;
    let startTimer: ReturnType<typeof setTimeout> | null = null;
    let generation = 0;

    // A refresh can preserve Animated.Values from the previous completed run.
    STAGES.forEach(stage => progress[stage].setValue(0));
    setSettled(0);

    const clearScheduledStart = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      if (startTimer !== null) {
        clearTimeout(startTimer);
        startTimer = null;
      }
    };

    const finishAll = () => {
      if (cancelled || completed) {
        return;
      }
      completed = true;
      generation++;
      clearScheduledStart();
      active?.stop();
      STAGES.forEach(stage => progress[stage].setValue(1));
      setSettled(STAGES.length);
    };

    const play = (index: number, run: number) => {
      if (cancelled || completed || run !== generation) {
        return;
      }
      active = Animated.timing(progress[STAGES[index]], {
        toValue: 1,
        duration: DURATIONS[index],
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
        isInteraction: false,
      });
      active.start(({ finished }) => {
        if (cancelled || completed || run !== generation || !finished) {
          return;
        }
        setSettled(index + 1);
        if (index + 1 < STAGES.length) {
          play(index + 1, run);
        } else {
          completed = true;
        }
      });
    };

    const scheduleStart = () => {
      if (
        cancelled ||
        completed ||
        started ||
        reduceMotion === null ||
        !appActive ||
        !focused
      ) {
        return;
      }
      if (reduceMotion) {
        finishAll();
        return;
      }
      started = true;
      const run = ++generation;
      // Let the laid-out native screen paint before the first card starts moving.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          frame = null;
          startTimer = setTimeout(() => {
            startTimer = null;
            play(0, run);
          }, 120);
        });
      });
    };

    const pauseEntrance = () => {
      if (cancelled || completed || !started) {
        return;
      }
      generation++;
      clearScheduledStart();
      active?.stop();
      started = false;
      STAGES.forEach(stage => progress[stage].setValue(0));
      setSettled(0);
    };

    const applyPreference = (reduce: boolean) => {
      if (cancelled) {
        return;
      }
      reduceMotion = reduce;
      if (reduce) {
        finishAll();
      } else {
        scheduleStart();
      }
    };
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      reduce => {
        preferenceChanged = true;
        applyPreference(reduce);
      },
    );
    AccessibilityInfo.isReduceMotionEnabled()
      .then(reduce => {
        if (!preferenceChanged) {
          applyPreference(reduce);
        }
      })
      .catch(() => {
        if (!preferenceChanged) {
          applyPreference(false);
        }
      });

    const appStateSubscription = AppState.addEventListener('change', state => {
      appActive = state === 'active';
      if (appActive) {
        scheduleStart();
      } else {
        pauseEntrance();
      }
    });
    const focusSubscription =
      Platform.OS === 'android'
        ? AppState.addEventListener('focus', () => {
            focused = true;
            scheduleStart();
          })
        : null;
    const blurSubscription =
      Platform.OS === 'android'
        ? AppState.addEventListener('blur', () => {
            focused = false;
            pauseEntrance();
          })
        : null;

    return () => {
      cancelled = true;
      generation++;
      clearScheduledStart();
      active?.stop();
      subscription.remove();
      appStateSubscription.remove();
      focusSubscription?.remove();
      blurSubscription?.remove();
    };
  }, [layoutReady, progress]);

  const motionStyles = useMemo(
    () => ({
      card: entranceStyle(progress.card, origin - positions.card),
      budget: entranceStyle(progress.budget, origin - positions.budget),
      shortcuts: entranceStyle(
        progress.shortcuts,
        origin - positions.shortcuts,
      ),
      kyc: entranceStyle(progress.kyc, origin - positions.kyc),
    }),
    [origin, positions, progress],
  );

  return {
    card: { motionStyle: motionStyles.card, arrived: settled > 0 },
    budget: { motionStyle: motionStyles.budget, arrived: settled > 1 },
    shortcuts: { motionStyle: motionStyles.shortcuts, arrived: settled > 2 },
    kyc: { motionStyle: motionStyles.kyc, arrived: settled > 3 },
  };
}
