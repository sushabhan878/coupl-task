import ReactTestRenderer, { act } from 'react-test-renderer';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  type AppStateStatus,
} from 'react-native';
import HomeScreen from '../src/screens/HomeScreen';

jest.mock('react-native/Libraries/AppState/AppState', () => ({
  __esModule: true,
  default: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

type StageAnimation = { finish: () => void; stop: jest.Mock; native: boolean };
let animations: StageAnimation[];

beforeEach(() => {
  jest.useFakeTimers();
  jest.mocked(AppState.addEventListener).mockClear();
  jest.replaceProperty(AppState, 'currentState', 'active');
  animations = [];
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(false);
  const idle = Animated.sequence([]);
  jest.spyOn(Animated, 'timing').mockImplementation((value, config) => {
    let complete: Parameters<Animated.CompositeAnimation['start']>[0];
    const stop = jest.fn(() => complete?.({ finished: false }));
    animations.push({
      native: config.useNativeDriver,
      stop,
      finish: () => {
        if (
          value instanceof Animated.Value &&
          typeof config.toValue === 'number'
        ) {
          value.setValue(config.toValue);
        }
        complete?.({ finished: true });
      },
    });
    return {
      ...idle,
      start: callback => {
        complete = callback;
      },
      stop,
    };
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function arrivals(renderer: ReactTestRenderer.ReactTestRenderer) {
  return [
    { accessibilityLabel: 'RuPay Platinum Coupl card' },
    { accessibilityLabel: 'Budget' },
    { testID: 'home-shortcuts' },
    { testID: 'home-kyc' },
  ].map(
    props =>
      !renderer.root.findByProps(props).props.accessibilityElementsHidden,
  );
}

async function completeLayout(renderer: ReactTestRenderer.ReactTestRenderer) {
  await act(async () =>
    renderer.root.findByProps({ testID: 'home-canvas' }).props.onLayout(),
  );
  await act(async () => jest.advanceTimersByTime(200));
}

async function mountHome(layout = true) {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(<HomeScreen />);
  });
  if (layout) {
    await completeLayout(renderer);
  }
  return renderer;
}

test('the card, budget, shortcuts, and KYC arrive in order and do not replay on a Home update', async () => {
  const renderer = await mountHome();
  expect(arrivals(renderer)).toEqual([false, false, false, false]);
  expect(animations).toHaveLength(1);
  for (let index = 0; index < 4; index++) {
    await act(async () => animations[index].finish());
    expect(arrivals(renderer)).toEqual(
      [0, 1, 2, 3].map(stage => stage <= index),
    );
    expect(animations).toHaveLength(Math.min(index + 2, 4));
  }
  expect(animations.every(animation => animation.native)).toBe(true);
  await act(async () => renderer.update(<HomeScreen onAction={jest.fn()} />));
  expect(animations).toHaveLength(4);
  expect(arrivals(renderer)).toEqual([true, true, true, true]);
  await act(() => renderer.unmount());
});

test('the entrance waits until native layout and the first paint opportunity', async () => {
  const renderer = await mountHome(false);
  await act(async () => jest.advanceTimersByTime(1000));
  expect(animations).toHaveLength(0);
  expect(arrivals(renderer)).toEqual([false, false, false, false]);
  await act(async () =>
    renderer.root.findByProps({ testID: 'home-canvas' }).props.onLayout(),
  );
  expect(animations).toHaveLength(0);
  await act(async () => jest.advanceTimersByTime(200));
  expect(animations).toHaveLength(1);
  await act(() => renderer.unmount());
});

test('a hidden app waits, then restarts an interrupted entrance when it becomes active', async () => {
  jest.replaceProperty(AppState, 'currentState', 'background');
  const subscriptions = jest.spyOn(AppState, 'addEventListener');
  const renderer = await mountHome();
  expect(animations).toHaveLength(0);
  const changeState = subscriptions.mock.calls.find(
    ([event]) => event === 'change',
  )?.[1] as (state: AppStateStatus) => void;
  expect(changeState).toBeDefined();
  await act(async () => changeState('active'));
  await act(async () => jest.advanceTimersByTime(200));
  expect(animations).toHaveLength(1);
  await act(async () => animations[0].finish());
  expect(arrivals(renderer)).toEqual([true, false, false, false]);
  await act(async () => changeState('background'));
  expect(animations[1].stop).toHaveBeenCalled();
  expect(arrivals(renderer)).toEqual([false, false, false, false]);
  await act(async () => changeState('active'));
  await act(async () => jest.advanceTimersByTime(200));
  expect(animations).toHaveLength(3);
  for (let index = 2; index < 6; index++) {
    await act(async () => animations[index].finish());
  }
  expect(arrivals(renderer)).toEqual([true, true, true, true]);
  await act(async () => {
    changeState('background');
    changeState('active');
  });
  await act(async () => jest.advanceTimersByTime(1000));
  expect(animations).toHaveLength(6);
  await act(() => renderer.unmount());
});

test('Reduce Motion displays the whole stack immediately without running the entrance', async () => {
  jest.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true);
  const renderer = await mountHome();
  expect(arrivals(renderer)).toEqual([true, true, true, true]);
  expect(animations).toHaveLength(0);
  await act(() => renderer.unmount());
});

test('enabling Reduce Motion during the entrance settles every panel and cancels later stages', async () => {
  const listeners = jest.spyOn(AccessibilityInfo, 'addEventListener');
  const renderer = await mountHome();
  expect(animations).toHaveLength(1);
  const motionListeners = listeners.mock.calls
    .filter(([event]) => event === 'reduceMotionChanged')
    .map(([, listener]) => listener as (enabled: boolean) => void);
  await act(async () => motionListeners.forEach(listener => listener(true)));
  expect(animations[0].stop).toHaveBeenCalled();
  expect(arrivals(renderer)).toEqual([true, true, true, true]);
  await act(async () => motionListeners.forEach(listener => listener(false)));
  expect(animations).toHaveLength(1);
  await act(() => renderer.unmount());
  animations[0].finish();
  expect(animations).toHaveLength(1);
});
