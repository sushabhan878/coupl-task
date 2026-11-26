import ReactTestRenderer, { act } from 'react-test-renderer';
import Clipboard from '@react-native-clipboard/clipboard';
import { AccessibilityInfo, Modal, Share, Text } from 'react-native';
import HomeScreen from '../src/screens/HomeScreen';
import { coupleProfile } from '../src/data/coupleProfile';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

beforeEach(() => {
  jest.mocked(Clipboard.setString).mockReset();
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(true);
  jest.spyOn(Share, 'share').mockResolvedValue({
    action: Share.dismissedAction,
    activityType: undefined,
  });
});

afterEach(() => jest.restoreAllMocks());

const texts = (renderer: ReactTestRenderer.ReactTestRenderer) =>
  renderer.root.findAllByType(Text).map(node => node.props.children);

async function openOverview() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(<HomeScreen />);
  });
  expect(texts(renderer)).not.toContain(coupleProfile.card.number);
  expect(texts(renderer)).not.toContain(coupleProfile.card.expiry);
  expect(texts(renderer)).not.toContain(coupleProfile.card.cvv);
  await act(async () => {
    renderer.root
      .findByProps({ accessibilityLabel: 'Overview' })
      .props.onPress();
  });
  return renderer;
}

test.each(['Close overview', 'Dismiss overview', 'Android Back'])(
  'Overview shows the full card and both profiles, then hides the details using %s',
  async closeAction => {
    const renderer = await openOverview();
    expect(texts(renderer)).toEqual(
      expect.arrayContaining([
        coupleProfile.card.number,
        coupleProfile.card.expiry,
        coupleProfile.card.cvv,
        ...coupleProfile.members.map(member => member.name),
      ]),
    );
    await act(async () => {
      if (closeAction === 'Android Back') {
        renderer.root.findByType(Modal).props.onRequestClose();
      } else {
        renderer.root
          .findByProps({ accessibilityLabel: closeAction })
          .props.onPress();
      }
    });
    expect(texts(renderer)).not.toContain(coupleProfile.card.number);
    expect(texts(renderer)).not.toContain(coupleProfile.card.cvv);
    await act(() => renderer.unmount());
  },
);

test('sharing copies only the profile link before opening the share menu and guards repeated taps', async () => {
  let finishShare!: (value: Awaited<ReturnType<typeof Share.share>>) => void;
  jest.mocked(Share.share).mockImplementation(
    () =>
      new Promise(resolve => {
        finishShare = resolve;
      }),
  );
  const renderer = await openOverview();
  const shareButton = renderer.root.findByProps({
    accessibilityLabel: 'Share to someone',
  });
  await act(() => {
    shareButton.props.onPress();
    shareButton.props.onPress();
  });
  expect(Clipboard.setString).toHaveBeenCalledTimes(1);
  expect(Clipboard.setString).toHaveBeenCalledWith(coupleProfile.profileUrl);
  expect(Share.share).toHaveBeenCalledTimes(1);
  expect(Share.share).toHaveBeenCalledWith(
    { title: 'Our Coupl profile', message: coupleProfile.profileUrl },
    expect.objectContaining({ dialogTitle: 'Share to someone' }),
  );
  expect(
    jest.mocked(Clipboard.setString).mock.invocationCallOrder[0],
  ).toBeLessThan(jest.mocked(Share.share).mock.invocationCallOrder[0]);
  expect(shareButton.props.disabled).toBe(true);
  expect(texts(renderer)).toContain('Link copied');
  await act(async () =>
    finishShare({ action: Share.dismissedAction, activityType: undefined }),
  );
  expect(shareButton.props.disabled).toBe(false);
  expect(texts(renderer)).toContain('Link copied');
  await act(() => renderer.unmount());
});

test('a clipboard failure gives retry feedback without opening the share menu', async () => {
  jest.mocked(Clipboard.setString).mockImplementationOnce(() => {
    throw new Error('Clipboard unavailable');
  });
  const renderer = await openOverview();
  const shareButton = renderer.root.findByProps({
    accessibilityLabel: 'Share to someone',
  });
  await act(async () => {
    await shareButton.props.onPress();
  });
  expect(Share.share).not.toHaveBeenCalled();
  expect(texts(renderer)).toContain(
    'Couldn’t copy the link. Please try again.',
  );
  expect(shareButton.props.disabled).toBe(false);
  await act(() => renderer.unmount());
});

test('a share-menu failure keeps the copied link available and restores the button', async () => {
  jest
    .mocked(Share.share)
    .mockRejectedValueOnce(new Error('Share unavailable'));
  const renderer = await openOverview();
  const shareButton = renderer.root.findByProps({
    accessibilityLabel: 'Share to someone',
  });
  await act(async () => {
    await shareButton.props.onPress();
  });
  expect(Clipboard.setString).toHaveBeenCalledWith(coupleProfile.profileUrl);
  expect(texts(renderer)).toContain('Link copied. Paste it into a message.');
  expect(shareButton.props.disabled).toBe(false);
  await act(() => renderer.unmount());
});
