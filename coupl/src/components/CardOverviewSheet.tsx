import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import Clipboard from '@react-native-clipboard/clipboard';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  findNodeHandle,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { coupleProfile } from '../data/coupleProfile';
import AppText from './AppText';
import Icon from './Icon';

type CardOverviewSheetProps = { onClose: () => void };

function FullCard() {
  return (
    <View style={styles.card}>
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 340 210"
        preserveAspectRatio="none"
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Defs>
          <LinearGradient id="overview-card-base" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#341842" />
            <Stop offset="1" stopColor="#172B5D" />
          </LinearGradient>
          <RadialGradient
            id="overview-card-light"
            cx="0.85"
            cy="1"
            rx="0.85"
            ry="1"
          >
            <Stop offset="0" stopColor="#5052DF" stopOpacity={0.65} />
            <Stop offset="1" stopColor="#5052DF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="340" height="210" fill="url(#overview-card-base)" />
        <Rect width="340" height="210" fill="url(#overview-card-light)" />
        <Rect
          x="0.5"
          y="0.5"
          width="339"
          height="209"
          rx="21"
          fill="none"
          stroke="#C5AEFA"
          strokeOpacity={0.35}
        />
      </Svg>
      <View style={styles.cardContent}>
        <View style={styles.cardHeading}>
          <View style={styles.cardAvatars}>
            {coupleProfile.members.map((member, index) => (
              <View
                key={member.initials}
                style={[
                  styles.cardAvatar,
                  index === 1 && styles.partnerCardAvatar,
                ]}
              >
                <AppText style={styles.cardInitials}>{member.initials}</AppText>
              </View>
            ))}
          </View>
          <View>
            <AppText style={styles.cardBrand}>RUPAY PLATINUM</AppText>
            <AppText style={styles.cardBrandCaption}>COUPL CARD</AppText>
          </View>
        </View>
        <AppText
          accessibilityLabel={`Card number ${coupleProfile.card.number}`}
          style={styles.cardNumber}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          {coupleProfile.card.number}
        </AppText>
        <View style={styles.cardFields}>
          <View style={styles.cardField}>
            <AppText style={styles.cardFieldLabel}>Expiry date</AppText>
            <AppText style={styles.cardFieldValue}>
              {coupleProfile.card.expiry}
            </AppText>
          </View>
          <View style={styles.cardField}>
            <AppText style={styles.cardFieldLabel}>CVV</AppText>
            <AppText style={styles.cardFieldValue}>
              {coupleProfile.card.cvv}
            </AppText>
          </View>
          <AppText style={styles.cardWordmark}>coupl</AppText>
        </View>
      </View>
    </View>
  );
}

export default function CardOverviewSheet({ onClose }: CardOverviewSheetProps) {
  const { height } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const sheetHeight = Math.min(height * 0.9, 760);
  const [offset] = useState(() => new Animated.Value(sheetHeight));
  const animation = useRef<Animated.CompositeAnimation | null>(null);
  const reducedMotion = useRef(false);
  const closing = useRef(false);
  const mounted = useRef(true);
  const sharing = useRef(false);
  const heading = useRef<ComponentRef<typeof View>>(null);
  const shareButton = useRef<ComponentRef<typeof View>>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const [shareError, setShareError] = useState(false);

  useEffect(() => {
    mounted.current = true;
    const open = (reduce: boolean) => {
      if (!mounted.current || closing.current) {
        return;
      }
      reducedMotion.current = reduce;
      animation.current?.stop();
      if (reduce) {
        offset.setValue(0);
      } else {
        animation.current = Animated.timing(offset, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        });
        animation.current.start();
      }
    };
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      open,
    );
    AccessibilityInfo.isReduceMotionEnabled()
      .then(open)
      .catch(() => open(false));
    return () => {
      mounted.current = false;
      animation.current?.stop();
      subscription.remove();
    };
  }, [offset, sheetHeight]);

  const close = useCallback(() => {
    if (closing.current) {
      return;
    }
    closing.current = true;
    animation.current?.stop();
    if (reducedMotion.current) {
      onClose();
      return;
    }
    animation.current = Animated.timing(offset, {
      toValue: sheetHeight,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.current.start(({ finished }) => {
      if (finished && mounted.current) {
        onClose();
      }
    });
  }, [offset, onClose, sheetHeight]);

  const resetDrag = useCallback(() => {
    if (reducedMotion.current) {
      offset.setValue(0);
      return;
    }
    animation.current = Animated.spring(offset, {
      toValue: 0,
      damping: 28,
      stiffness: 280,
      mass: 1,
      useNativeDriver: true,
    });
    animation.current.start();
  }, [offset]);

  const drag = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderGrant: () => animation.current?.stop(),
        onPanResponderMove: (_, gesture) =>
          offset.setValue(Math.max(0, Math.min(sheetHeight, gesture.dy))),
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 80 || (gesture.dy > 15 && gesture.vy > 0.8)) {
            close();
          } else {
            resetDrag();
          }
        },
        onPanResponderTerminate: resetDrag,
      }),
    [close, offset, resetDrag, sheetHeight],
  );

  const shareProfile = async () => {
    if (sharing.current) {
      return;
    }
    sharing.current = true;
    setIsSharing(true);
    setShareStatus('');
    setShareError(false);
    let copied = false;
    try {
      Clipboard.setString(coupleProfile.profileUrl);
      copied = true;
      setShareStatus('Link copied');
      const anchor = findNodeHandle(shareButton.current);
      await Share.share(
        { title: 'Our Coupl profile', message: coupleProfile.profileUrl },
        {
          dialogTitle: 'Share to someone',
          subject: 'Our Coupl profile',
          tintColor: '#9A77D3',
          ...(anchor ? { anchor } : {}),
        },
      );
    } catch {
      if (mounted.current) {
        setShareError(!copied);
        setShareStatus(
          copied
            ? 'Link copied. Paste it into a message.'
            : 'Couldn’t copy the link. Please try again.',
        );
      }
    } finally {
      sharing.current = false;
      if (mounted.current) {
        setIsSharing(false);
      }
    }
  };

  const backdropOpacity = offset.interpolate({
    inputRange: [0, sheetHeight],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <Modal
      transparent
      visible
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
      onShow={() => {
        const target = findNodeHandle(heading.current);
        if (target) {
          AccessibilityInfo.setAccessibilityFocus(target);
        }
      }}
    >
      <View style={styles.modal} accessibilityViewIsModal>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.backdrop,
            { opacity: backdropOpacity },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Dismiss overview"
            onPress={close}
          />
        </Animated.View>
        <Animated.View
          onAccessibilityEscape={close}
          style={[
            styles.sheet,
            { height: sheetHeight, transform: [{ translateY: offset }] },
          ]}
        >
          <View
            testID="overview-drag-handle"
            style={styles.dragArea}
            {...drag.panHandlers}
          >
            <View style={styles.grabber} />
          </View>
          <View style={styles.header}>
            <View
              ref={heading}
              accessible
              accessibilityRole="header"
              accessibilityLabel="Overview, card and couple profile"
            >
              <AppText style={styles.title}>Overview</AppText>
              <AppText style={styles.subtitle}>Card & couple profile</AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close overview"
              onPress={close}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
              ]}
            >
              <Icon name="close" size={21} color="#C4B8D5" strokeWidth={1.8} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <FullCard />
            <AppText style={styles.sectionTitle}>Couple profile</AppText>
            <View style={styles.profiles}>
              {coupleProfile.members.map((member, index) => (
                <View
                  key={member.initials}
                  style={[styles.member, index === 0 && styles.firstMember]}
                >
                  <View
                    style={[
                      styles.memberAvatar,
                      index === 1 && styles.partnerAvatar,
                    ]}
                  >
                    <AppText style={styles.memberInitials}>
                      {member.initials}
                    </AppText>
                  </View>
                  <View style={styles.memberDetails}>
                    <AppText style={styles.memberName}>{member.name}</AppText>
                    <AppText style={styles.memberRole}>{member.role}</AppText>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
          <View
            style={[
              styles.shareSection,
              { paddingBottom: Math.max(bottom, 16) },
            ]}
          >
            <View style={styles.shareHeading}>
              <AppText style={styles.shareTitle}>Share your profile</AppText>
              <AppText
                style={[styles.shareStatus, shareError && styles.shareError]}
                accessibilityLiveRegion="polite"
              >
                {shareStatus}
              </AppText>
            </View>
            <View style={styles.linkRow}>
              <Icon name="link" size={15} color="#91859F" />
              <AppText
                style={styles.link}
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {coupleProfile.profileUrl.replace('https://', '')}
              </AppText>
            </View>
            <Pressable
              ref={shareButton}
              accessibilityRole="button"
              accessibilityLabel="Share to someone"
              accessibilityState={{ busy: isSharing, disabled: isSharing }}
              disabled={isSharing}
              onPress={shareProfile}
              style={({ pressed }) => [
                styles.shareButton,
                pressed && styles.shareButtonPressed,
                isSharing && styles.shareButtonBusy,
              ]}
            >
              <Icon name="share" size={20} color="#291B3D" strokeWidth={1.9} />
              <AppText style={styles.shareButtonLabel}>
                {isSharing ? 'Opening share menu…' : 'Share to someone'}
              </AppText>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  backdrop: { backgroundColor: '#000000B3' },
  sheet: {
    width: '100%',
    maxWidth: 520,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#342A44',
    backgroundColor: '#0E0A1B',
    overflow: 'hidden',
  },
  dragArea: { height: 28, alignItems: 'center', justifyContent: 'center' },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#574B66',
  },
  header: {
    paddingHorizontal: 22,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 23, lineHeight: 30, fontWeight: '600' },
  subtitle: { fontSize: 12, lineHeight: 18, color: '#9C90AD', marginTop: 2 },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1B1428',
  },
  closeButtonPressed: { backgroundColor: '#2B203D' },
  content: { flex: 1 },
  contentContainer: { paddingHorizontal: 22, paddingBottom: 24 },
  card: {
    minHeight: 208,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#252046',
  },
  cardContent: { padding: 18 },
  cardHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardAvatars: { flexDirection: 'row', paddingRight: 10 },
  cardAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#6845A9',
    borderWidth: 1,
    borderColor: '#B08BDD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerCardAvatar: {
    marginLeft: -8,
    backgroundColor: '#404D9D',
    borderColor: '#8C9FDF',
  },
  cardInitials: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: '#F4EDFF',
  },
  cardBrand: {
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '500',
    color: '#EEE7F8',
    textAlign: 'right',
    letterSpacing: 0.7,
  },
  cardBrandCaption: {
    fontSize: 10,
    lineHeight: 15,
    color: '#C6B7DD',
    textAlign: 'right',
    letterSpacing: 1.5,
  },
  cardNumber: {
    fontSize: 21,
    lineHeight: 29,
    fontWeight: '500',
    letterSpacing: 0.7,
    marginTop: 20,
    color: '#F8F3FF',
  },
  cardFields: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 20,
    gap: 26,
  },
  cardField: { minWidth: 58 },
  cardFieldLabel: { fontSize: 11, lineHeight: 15, color: '#BDAED2' },
  cardFieldValue: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
    marginTop: 2,
    color: '#F0EAF8',
  },
  cardWordmark: {
    marginLeft: 'auto',
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600',
    color: '#D4C6ED',
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
    color: '#D6CBDF',
  },
  profiles: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A2239',
    backgroundColor: '#151020',
    paddingHorizontal: 14,
  },
  member: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  firstMember: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#30263E',
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#382650',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerAvatar: { backgroundColor: '#252E52' },
  memberInitials: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: '#CBB4EC',
  },
  memberDetails: { flex: 1, minWidth: 0 },
  memberName: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  memberRole: { fontSize: 11, lineHeight: 17, marginTop: 2, color: '#9A8DA9' },
  shareSection: {
    paddingHorizontal: 22,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#30263E',
  },
  shareHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  shareTitle: { fontSize: 14, lineHeight: 21, fontWeight: '500' },
  shareStatus: {
    flex: 1,
    textAlign: 'right',
    fontSize: 11,
    lineHeight: 16,
    color: '#7CD6A3',
  },
  shareError: { color: '#F0A3AA' },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  link: { flex: 1, fontSize: 11, lineHeight: 17, color: '#9A8DA9' },
  shareButton: {
    height: 48,
    marginTop: 15,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#D0BEF2',
  },
  shareButtonPressed: { backgroundColor: '#B9A2E0' },
  shareButtonBusy: { opacity: 0.65 },
  shareButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: '#291B3D',
  },
});
