import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import App from '../App';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

test('renders home controls without the card eye and copy buttons', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(() => {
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
    ]),
  );
  expect(labels).not.toContain('Copy card number');
  expect(labels).not.toContain('Hide card details');
  expect(labels).not.toContain('Show card details');
  await act(() => renderer.unmount());
});

test('hides the wallet balance until tapped and lets it be hidden again', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  const texts = () =>
    renderer.root.findAllByType(Text).map(node => node.props.children);
  expect(texts()).toContain('...');
  expect(texts()).not.toContain('₹ 45,000');
  const revealBalance = renderer.root.findByProps({
    accessibilityLabel: 'Show wallet balance',
  });
  expect(revealBalance.props.accessibilityValue.text).toBe('Hidden');
  await act(() => revealBalance.props.onPress());
  expect(texts()).toContain('₹ 45,000');
  expect(texts()).not.toContain('...');
  const hideBalance = renderer.root.findByProps({
    accessibilityLabel: 'Hide wallet balance',
  });
  await act(() => hideBalance.props.onPress());
  expect(texts()).toContain('...');
  expect(texts()).not.toContain('₹ 45,000');
  await act(() => renderer.unmount());
});
