import ReactTestRenderer, { act } from 'react-test-renderer';
import { AccessibilityInfo, Animated, Text } from 'react-native';
import App from '../App';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

beforeEach(() => {
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(false);
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders home controls without the card eye and copy buttons', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  const labels = renderer.root
    .findAll(
      node =>
        node.props.accessibilityRole === 'button' ||
        node.props.accessibilityRole === 'tab',
    )
    .map(node => node.props.accessibilityLabel);
  expect(labels).toEqual(
    expect.arrayContaining([
      'Scan & Pay',
      'Add Money',
      'Transfer',
      'History',
      'Statistics',
      'Bills',
      'Card',
      'More',
      'Home',
      'Wallet',
      'Payments',
      'Rewards',
      'Together',
      'Support',
      'Membership',
      'KYC Status: Approval pending',
      'Show wallet balance',
      'Add funds',
      'Overview',
    ]),
  );
  expect(labels).not.toContain('Copy card number');
  expect(labels).not.toContain('Hide card details');
  expect(labels).not.toContain('Show card details');
  expect(
    renderer.root.findAllByType(Text).map(node => node.props.children),
  ).not.toContain('Wallet & Card Active');
  await act(() => renderer.unmount());
});

test('keeps the amount hidden during the wave, then reveals and hides it on tap', async () => {
  const emptyAnimation = Animated.sequence([]);
  let completeReveal: Parameters<Animated.CompositeAnimation['start']>[0];
  const startReveal = jest
    .fn<void, Parameters<Animated.CompositeAnimation['start']>>()
    .mockImplementation(callback => {
      completeReveal = callback;
    });
  jest
    .spyOn(Animated, 'sequence')
    .mockReturnValue({ ...emptyAnimation, start: startReveal });
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  const texts = () =>
    renderer.root.findAllByType(Text).map(node => node.props.children);
  expect(
    renderer.root.findAllByProps({ testID: 'wallet-balance-dots' }).length,
  ).toBeGreaterThan(0);
  expect(texts()).not.toContain('₹ 45,000');
  const revealBalance = renderer.root.findByProps({
    accessibilityLabel: 'Show wallet balance',
  });
  expect(revealBalance.props.accessibilityValue.text).toBe('Hidden');
  await act(() => revealBalance.props.onPress());
  expect(texts()).not.toContain('₹ 45,000');
  const revealingBalance = renderer.root.findByProps({
    accessibilityLabel: 'Revealing wallet balance',
  });
  expect(revealingBalance.props.accessibilityState.busy).toBe(true);
  expect(revealingBalance.props.disabled).toBe(true);
  await act(() => revealingBalance.props.onPress());
  expect(startReveal).toHaveBeenCalledTimes(1);
  expect(completeReveal).toBeDefined();
  await act(() => completeReveal?.({ finished: true }));
  expect(texts()).toContain('₹ 45,000');
  expect(
    renderer.root.findAllByProps({ testID: 'wallet-balance-dots' }),
  ).toHaveLength(0);
  const hideBalance = renderer.root.findByProps({
    accessibilityLabel: 'Hide wallet balance',
  });
  await act(() => hideBalance.props.onPress());
  expect(
    renderer.root.findAllByProps({ testID: 'wallet-balance-dots' }).length,
  ).toBeGreaterThan(0);
  expect(texts()).not.toContain('₹ 45,000');
  await act(() => renderer.unmount());
});

test('reveals the amount immediately when reduced motion is enabled', async () => {
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(true);
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  const button = renderer.root.findByProps({
    accessibilityLabel: 'Show wallet balance',
  });
  await act(() => button.props.onPress());
  expect(
    renderer.root.findAllByType(Text).map(node => node.props.children),
  ).toContain('₹ 45,000');
  expect(
    renderer.root.findAllByProps({ testID: 'wallet-balance-dots' }),
  ).toHaveLength(0);
  await act(() => renderer.unmount());
});
