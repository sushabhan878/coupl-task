import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import Icon from '../components/Icon';
import { AvatarRing, MembershipArtwork } from '../components/HeaderArtwork';
import CardEdgeGlow from '../components/CardEdgeGlow';
import ReferenceText from '../components/AppText';
import CardOverviewSheet from '../components/CardOverviewSheet';
import { coupleProfile } from '../data/coupleProfile';
import useHomeEntrance from '../hooks/useHomeEntrance';

const REFERENCE_WIDTH = 390;
const CARD_WIDTH = 359;
const CARD_LEFT = 15;
const WALLET_CARD_TOP = 304;
const WALLET_CARD_WIDTH = 349;
const WALLET_CARD_HEIGHT = 167;
const BUDGET_TOP = WALLET_CARD_TOP + WALLET_CARD_HEIGHT - 48;
const ACTIONS_TOP = BUDGET_TOP + 58;
const VERIFICATION_TOP = ACTIONS_TOP + 212 + 25;
const CONTENT_HEIGHT = VERIFICATION_TOP + 89;
const FOOTER_HEIGHT = 69;
const ENTRANCE_POSITIONS = {
  card: WALLET_CARD_TOP,
  budget: BUDGET_TOP,
  shortcuts: ACTIONS_TOP,
  kyc: VERIFICATION_TOP,
};
type EntranceProps = ReturnType<typeof useHomeEntrance>['card'];

const quickActions = [
  { id: 'scan', label: 'Scan & Pay', icon: 'scan' },
  { id: 'add-money', label: 'Add Money', icon: 'add-money' },
  { id: 'transfer', label: 'Transfer', icon: 'transfer' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'statistics', label: 'Statistics', icon: 'statistics' },
  { id: 'bills', label: 'Bills', icon: 'bills' },
  { id: 'card', label: 'Card', icon: 'card' },
  { id: 'more', label: 'More', icon: 'more' },
] as const;

const navigation = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'wallet', label: 'Wallet', icon: 'wallet' },
  { id: 'payments', label: 'Payments', icon: 'payments' },
  { id: 'rewards', label: 'Rewards', icon: 'rewards' },
  { id: 'together', label: 'Together', icon: 'heart' },
] as const;

export type HomeAction =
  | (typeof quickActions)[number]['id']
  | 'profile'
  | 'support'
  | 'membership'
  | 'verification';
export type HomeTab = (typeof navigation)[number]['id'];
type HomeScreenProps = {
  onAction?: (action: HomeAction) => void;
  onNavigate?: (tab: HomeTab) => void;
};

function Background() {
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      width="100%"
      height="100%"
      viewBox="0 0 390 844"
      preserveAspectRatio="none"
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id="page" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#070326" />
          <Stop offset="0.5" stopColor="#05021B" />
          <Stop offset="1" stopColor="#030211" />
        </LinearGradient>
        <RadialGradient
          id="purple-haze"
          cx="0.46"
          cy="0.25"
          rx="0.72"
          ry="0.25"
        >
          <Stop offset="0" stopColor="#260952" stopOpacity="0.88" />
          <Stop offset="0.65" stopColor="#20043C" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#17042F" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="390" height="844" fill="url(#page)" />
      <Rect width="390" height="844" fill="url(#purple-haze)" />
    </Svg>
  );
}

function ProfileHeader({ onAction }: Pick<HomeScreenProps, 'onAction'>) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Shagun Kalra and Khushali Verma, profile"
        onPress={() => onAction?.('profile')}
        style={styles.profile}
      >
        <View style={[styles.avatar, styles.partnerAvatar]}>
          <AvatarRing id="partner-avatar-ring" />
          <ReferenceText style={styles.avatarText}>KV</ReferenceText>
        </View>
        <View style={[styles.avatar, styles.primaryAvatar]}>
          <AvatarRing id="primary-avatar-ring" />
          <ReferenceText style={styles.avatarText}>SK</ReferenceText>
        </View>
        <View style={styles.profileNames}>
          <ReferenceText style={styles.primaryName}>Shagun Kalra</ReferenceText>
          <ReferenceText style={styles.partnerName}>
            Khushali Verma
          </ReferenceText>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Support"
        onPress={() => onAction?.('support')}
        style={styles.support}
      >
        <Icon name="support" color="#CBC8D9" size={28} strokeWidth={2} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Membership"
        onPress={() => onAction?.('membership')}
        style={styles.membership}
      >
        <MembershipArtwork />
      </Pressable>
    </View>
  );
}

type BalancePhase = 'hidden' | 'revealing' | 'visible';

function Balance({
  onAction,
  onOverview,
}: Pick<HomeScreenProps, 'onAction'> & { onOverview: () => void }) {
  const [phase, setPhase] = useState<BalancePhase>('hidden');
  const phaseRef = useRef<BalancePhase>('hidden');
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const reducedMotion = useRef(false);
  const [dotOffsets] = useState(() =>
    Array.from({ length: 5 }, () => new Animated.Value(0)),
  );
  const [amountOpacity] = useState(() => new Animated.Value(1));
  const balanceVisible = phase === 'visible';
  const isRevealing = phase === 'revealing';

  useEffect(() => {
    let mounted = true;
    const applyMotionPreference = (enabled: boolean) => {
      if (!mounted) {
        return;
      }
      reducedMotion.current = enabled;
      if (enabled) {
        animationRef.current?.stop();
        amountOpacity.setValue(1);
        if (phaseRef.current === 'revealing') {
          phaseRef.current = 'visible';
          setPhase('visible');
        }
      }
    };
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      applyMotionPreference,
    );
    AccessibilityInfo.isReduceMotionEnabled()
      .then(applyMotionPreference)
      .catch(() => {});

    return () => {
      mounted = false;
      phaseRef.current = 'hidden';
      animationRef.current?.stop();
      subscription.remove();
    };
  }, [amountOpacity]);

  const toggleBalance = () => {
    if (phaseRef.current === 'revealing') {
      return;
    }
    if (phaseRef.current === 'visible') {
      animationRef.current?.stop();
      dotOffsets.forEach(offset => offset.setValue(0));
      amountOpacity.setValue(0);
      phaseRef.current = 'hidden';
      setPhase('hidden');
      return;
    }
    if (reducedMotion.current) {
      amountOpacity.setValue(1);
      phaseRef.current = 'visible';
      setPhase('visible');
      return;
    }

    dotOffsets.forEach(offset => offset.setValue(0));
    amountOpacity.setValue(0);
    phaseRef.current = 'revealing';
    setPhase('revealing');

    const createWave = () =>
      Animated.stagger(
        75,
        dotOffsets.map(offset =>
          Animated.sequence([
            Animated.timing(offset, {
              toValue: -6,
              duration: 150,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver: true,
              isInteraction: false,
            }),
            Animated.timing(offset, {
              toValue: 0,
              duration: 170,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver: true,
              isInteraction: false,
            }),
          ]),
        ),
      );
    const wave = Animated.sequence([
      createWave(),
      Animated.delay(60),
      createWave(),
    ]);
    animationRef.current = wave;
    wave.start(({ finished }) => {
      if (!finished || phaseRef.current !== 'revealing') {
        return;
      }
      phaseRef.current = 'visible';
      setPhase('visible');
      const fade = Animated.timing(amountOpacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
        isInteraction: false,
      });
      animationRef.current = fade;
      fade.start();
    });
  };

  return (
    <View style={styles.balance}>
      <ReferenceText style={styles.balanceLabel}>
        Combined Wallet Balance
      </ReferenceText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isRevealing
            ? 'Revealing wallet balance'
            : balanceVisible
            ? 'Hide wallet balance'
            : 'Show wallet balance'
        }
        accessibilityValue={{ text: balanceVisible ? '₹ 45,000' : 'Hidden' }}
        accessibilityState={{
          expanded: balanceVisible,
          busy: isRevealing,
          disabled: isRevealing,
        }}
        accessibilityLiveRegion="polite"
        disabled={isRevealing}
        onPress={toggleBalance}
        style={styles.balanceToggle}
      >
        {balanceVisible ? (
          <Animated.View style={{ opacity: amountOpacity }}>
            <ReferenceText
              style={[styles.balanceAmount, styles.balanceRevealed]}
              numberOfLines={1}
            >
              ₹ 45,000
            </ReferenceText>
          </Animated.View>
        ) : (
          <View
            testID="wallet-balance-dots"
            style={styles.balanceDots}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {dotOffsets.map((offset, index) => (
              <Animated.View
                key={index}
                style={{ transform: [{ translateY: offset }] }}
              >
                <ReferenceText
                  style={[styles.balanceAmount, styles.balanceMasked]}
                >
                  .
                </ReferenceText>
              </Animated.View>
            ))}
          </View>
        )}
      </Pressable>
      <View style={styles.balanceActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add funds"
          onPress={() => onAction?.('add-money')}
          style={styles.balanceAction}
        >
          <Icon name="plus-circle" size={24} color="#C8B6F4" strokeWidth={2} />
          <ReferenceText style={styles.balanceActionLabel}>
            Add funds
          </ReferenceText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Overview"
          onPress={onOverview}
          style={[styles.balanceAction, styles.balanceActionRight]}
        >
          <Icon name="statistics" size={24} color="#C8B6F4" strokeWidth={2} />
          <ReferenceText style={styles.balanceActionLabel}>
            Overview
          </ReferenceText>
        </Pressable>
      </View>
    </View>
  );
}

function WalletCard({ motionStyle, arrived }: EntranceProps) {
  const maskedNumber = `XXXX XXXX XXXX ${coupleProfile.card.number.slice(-4)}`;
  return (
    <>
      <Animated.View
        style={[styles.walletCard, motionStyle]}
        pointerEvents={arrived ? 'auto' : 'none'}
        accessibilityElementsHidden={!arrived}
        importantForAccessibility={arrived ? 'auto' : 'no-hide-descendants'}
        accessibilityLabel="RuPay Platinum Coupl card"
      >
        <Image
          source={require('../assets/wallet-texture.png')}
          resizeMode="stretch"
          style={StyleSheet.absoluteFill}
          accessible={false}
        />
        <CardEdgeGlow width={WALLET_CARD_WIDTH} height={WALLET_CARD_HEIGHT} />
        <View style={styles.cardAvatar}>
          <ReferenceText style={styles.cardAvatarText}>SK</ReferenceText>
        </View>
        <ReferenceText style={styles.cardName}>
          {coupleProfile.card.name.toUpperCase()}
        </ReferenceText>
        <View style={styles.cardNumberGroup}>
          <ReferenceText
            style={styles.cardNumber}
            accessibilityLabel={`Card ending in ${coupleProfile.card.number.slice(
              -4,
            )}`}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            {maskedNumber}
          </ReferenceText>
          <ReferenceText style={styles.cardCaption}>Card No.</ReferenceText>
        </View>
        <View style={styles.firstDivider} />
        <View style={styles.expiryGroup}>
          <ReferenceText
            style={styles.cardNumber}
            accessibilityLabel="Expiry date hidden"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            XX/XX
          </ReferenceText>
          <ReferenceText style={styles.cardCaption}>Exp.</ReferenceText>
        </View>
        <View style={styles.secondDivider} />
        <View style={styles.cvvGroup}>
          <ReferenceText
            style={styles.cardNumber}
            accessibilityLabel="CVV hidden"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            XXX
          </ReferenceText>
          <ReferenceText style={styles.cardCaption}>CVV</ReferenceText>
        </View>
      </Animated.View>
    </>
  );
}

function Budget({
  percentage = 60,
  motionStyle,
  arrived,
}: EntranceProps & { percentage?: number }) {
  const progress = Math.min(100, Math.max(0, percentage));
  const trackWidth = 132;
  const trackHeight = 6;

  return (
    <Animated.View
      style={[styles.budget, motionStyle]}
      pointerEvents={arrived ? 'auto' : 'none'}
      accessibilityElementsHidden={!arrived}
      importantForAccessibility={arrived ? 'auto' : 'no-hide-descendants'}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Budget"
      accessibilityValue={{ min: 0, max: 100, now: progress }}
    >
      <CardEdgeGlow variant="budget" width={CARD_WIDTH} />
      <ReferenceText style={styles.budgetLabel}>Budget</ReferenceText>
      <Svg
        width={trackWidth}
        height={trackHeight}
        style={styles.budgetProgress}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Defs>
          <LinearGradient id="budget-progress" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#527FFF" />
            <Stop offset="0.55" stopColor="#795AF4" />
            <Stop offset="1" stopColor="#AC63EE" />
          </LinearGradient>
        </Defs>
        <Rect
          width={trackWidth}
          height={trackHeight}
          rx={trackHeight / 2}
          fill="#292237"
        />
        <Rect
          width={(trackWidth * progress) / 100}
          height={trackHeight}
          rx={trackHeight / 2}
          fill="url(#budget-progress)"
        />
      </Svg>
      <ReferenceText style={styles.budgetPercentage}>{progress}%</ReferenceText>
    </Animated.View>
  );
}

function QuickActionButton({
  action,
  compact = false,
  onAction,
}: Pick<HomeScreenProps, 'onAction'> & {
  action: (typeof quickActions)[number];
  compact?: boolean;
}) {
  const featured = action.id === 'scan';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={action.label}
      onPress={() => onAction?.(action.id)}
      style={[styles.quickAction, compact && styles.quickActionCompact]}
    >
      {({ pressed }) => (
        <>
          <View
            style={[
              styles.actionTile,
              compact && styles.actionTileCompact,
              featured && styles.actionTileFeatured,
              pressed && styles.actionTilePressed,
              featured && pressed && styles.actionTileFeaturedPressed,
            ]}
          >
            <Icon
              name={action.icon}
              size={compact ? 28 : 30}
              strokeWidth={1.8}
              color={featured ? '#2B1E3E' : compact ? '#A99FB7' : '#D6CCE2'}
            />
          </View>
          <ReferenceText
            numberOfLines={1}
            style={[
              styles.actionLabel,
              compact && styles.actionLabelCompact,
              featured && styles.actionLabelFeatured,
            ]}
          >
            {action.label}
          </ReferenceText>
        </>
      )}
    </Pressable>
  );
}

function QuickActions({
  onAction,
  motionStyle,
  arrived,
}: Pick<HomeScreenProps, 'onAction'> & EntranceProps) {
  return (
    <Animated.View
      testID="home-shortcuts"
      style={[styles.actions, motionStyle]}
      pointerEvents={arrived ? 'auto' : 'none'}
      accessibilityElementsHidden={!arrived}
      importantForAccessibility={arrived ? 'auto' : 'no-hide-descendants'}
    >
      <View style={styles.paymentActions}>
        {quickActions.slice(0, 3).map(action => (
          <QuickActionButton
            key={action.id}
            action={action}
            onAction={onAction}
          />
        ))}
      </View>
      <View style={styles.actionDivider} />
      <View style={styles.utilityActions}>
        {quickActions.slice(3).map(action => (
          <QuickActionButton
            key={action.id}
            action={action}
            onAction={onAction}
            compact
          />
        ))}
      </View>
    </Animated.View>
  );
}

function Verification({
  onAction,
  motionStyle,
  arrived,
}: Pick<HomeScreenProps, 'onAction'> & EntranceProps) {
  return (
    <Animated.View
      testID="home-kyc"
      style={[styles.verificationSection, motionStyle]}
      pointerEvents={arrived ? 'auto' : 'none'}
      accessibilityElementsHidden={!arrived}
      importantForAccessibility={arrived ? 'auto' : 'no-hide-descendants'}
    >
      <View style={styles.bannerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="KYC Status: Approval pending"
          onPress={() => onAction?.('verification')}
          style={styles.kycBanner}
        >
          <Svg width={CARD_WIDTH} height="54" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="kyc" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#181097" />
                <Stop offset="0.25" stopColor="#25189B" />
                <Stop offset="0.5" stopColor="#34229C" />
                <Stop offset="0.72" stopColor="#3D289F" />
                <Stop offset="0.82" stopColor="#6A3B97" />
                <Stop offset="0.91" stopColor="#AD588F" />
                <Stop offset="1" stopColor="#EA7085" />
              </LinearGradient>
            </Defs>
            <Rect width={CARD_WIDTH} height="54" rx="27" fill="url(#kyc)" />
          </Svg>
          <ReferenceText style={styles.kycText}>
            <Text style={styles.kycStrong}>KYC Status :</Text> Approval pending
          </ReferenceText>
          <View style={styles.kycArrow}>
            <Icon name="chevron" color="#FFFFFF" size={17} />
          </View>
        </Pressable>
        <View
          style={styles.nextBanner}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Svg width={CARD_WIDTH} height="54">
            <Defs>
              <LinearGradient id="next" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#2010B0" />
                <Stop offset="1" stopColor="#4927AE" />
              </LinearGradient>
            </Defs>
            <Rect width={CARD_WIDTH} height="54" rx="27" fill="url(#next)" />
            <Circle
              cx="39"
              cy="27"
              r="17.5"
              fill="none"
              stroke="#4D8AE0"
              strokeWidth="3"
            />
            <Circle
              cx="39"
              cy="27"
              r="12.5"
              fill="none"
              stroke="#4D8AE0"
              strokeWidth="1.3"
            />
          </Svg>
          <ReferenceText style={styles.nextBannerNumber}>1</ReferenceText>
        </View>
      </View>
      <View style={styles.pagination} accessibilityLabel="Banner 1 of 3">
        <View style={[styles.paginationDot, styles.paginationActive]} />
        <View style={styles.paginationDot} />
        <View style={styles.paginationDot} />
      </View>
    </Animated.View>
  );
}

function BottomNavigation({
  scale,
  bottomInset,
  onNavigate,
}: Pick<HomeScreenProps, 'onNavigate'> & {
  scale: number;
  bottomInset: number;
}) {
  return (
    <View
      style={[styles.footer, { height: FOOTER_HEIGHT * scale + bottomInset }]}
    >
      <View style={[styles.footerCanvas, { transform: [{ scale }] }]}>
        <Svg width="390" height="69" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient
              id="footer-glow"
              cx="0.141"
              cy="1"
              rx="0.3"
              ry="1.1"
            >
              <Stop offset="0" stopColor="#240C3A" stopOpacity="0.63" />
              <Stop offset="1" stopColor="#000000" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="390" height="69" fill="#000000" />
          <Rect width="390" height="69" fill="url(#footer-glow)" />
        </Svg>
        <View style={styles.navRow}>
          {navigation.map(item => (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: item.id === 'home' }}
              onPress={() => onNavigate?.(item.id)}
              style={styles.navItem}
            >
              <Icon
                name={item.icon}
                size={24}
                strokeWidth={2}
                color={item.id === 'home' ? '#D5A6FF' : '#9E96AE'}
              />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen({ onAction, onNavigate }: HomeScreenProps) {
  const [layoutReady, setLayoutReady] = useState(false);
  const [overviewVisible, setOverviewVisible] = useState(false);
  const closeOverview = useCallback(() => setOverviewVisible(false), []);
  const { width, height } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const scale = width / REFERENCE_WIDTH;
  const footerHeight = FOOTER_HEIGHT * scale + bottom;
  const entrance = useHomeEntrance(
    (height - footerHeight) / scale + 24,
    ENTRANCE_POSITIONS,
    layoutReady,
  );

  return (
    <View style={styles.screen}>
      <Background />
      <ScrollView
        bounces={false}
        removeClippedSubviews={false}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          minHeight: Math.max(CONTENT_HEIGHT * scale, height - footerHeight),
        }}
        style={styles.scroll}
      >
        <View style={{ width, height: CONTENT_HEIGHT * scale }}>
          <View
            testID="home-canvas"
            onLayout={() => setLayoutReady(true)}
            style={[styles.canvas, { transform: [{ scale }] }]}
          >
            <ProfileHeader onAction={onAction} />
            <Balance
              onAction={onAction}
              onOverview={() => setOverviewVisible(true)}
            />
            <WalletCard {...entrance.card} />
            <Budget {...entrance.budget} />
            <QuickActions onAction={onAction} {...entrance.shortcuts} />
            <Verification onAction={onAction} {...entrance.kyc} />
          </View>
        </View>
      </ScrollView>
      <BottomNavigation
        scale={scale}
        bottomInset={bottom}
        onNavigate={onNavigate}
      />
      {overviewVisible && <CardOverviewSheet onClose={closeOverview} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#05021B' },
  scroll: { flex: 1 },
  canvas: {
    width: REFERENCE_WIDTH,
    height: CONTENT_HEIGHT,
    transformOrigin: 'top left',
  },
  header: { position: 'absolute', top: 48, left: 16, width: 358, height: 40 },
  profile: { width: 270, height: 40 },
  avatar: {
    position: 'absolute',
    top: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryAvatar: { left: 0, backgroundColor: '#3039A1', zIndex: 1 },
  partnerAvatar: { left: 29, backgroundColor: '#6449B4' },
  avatarText: { fontSize: 14, lineHeight: 18, color: '#FFFFFF' },
  profileNames: { position: 'absolute', left: 82, top: 1 },
  primaryName: { fontSize: 16, fontWeight: '600', lineHeight: 21 },
  partnerName: {
    fontSize: 12,
    lineHeight: 17,
    color: '#9B91AF',
    letterSpacing: 0.3,
  },
  support: {
    position: 'absolute',
    right: 43,
    top: -2,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  membership: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balance: {
    position: 'absolute',
    left: 0,
    top: 147,
    width: 390,
    alignItems: 'center',
  },
  balanceLabel: { fontSize: 14, lineHeight: 20, color: '#9C8DB2' },
  balanceToggle: {
    width: 230,
    height: 59,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceAmount: {
    fontSize: 41,
    fontWeight: '500',
    lineHeight: 55,
    letterSpacing: 0,
    marginTop: 4,
  },
  balanceRevealed: { color: '#4ADE80', fontWeight: '700' },
  balanceMasked: {
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: 4,
  },
  balanceDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceActions: {
    width: 358,
    height: 44,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceAction: {
    width: 148,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 8,
    gap: 8,
  },
  balanceActionRight: { justifyContent: 'flex-end' },
  balanceActionLabel: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
    color: '#D6C9EC',
  },
  walletCard: {
    position: 'absolute',
    top: WALLET_CARD_TOP,
    left: CARD_LEFT + (CARD_WIDTH - WALLET_CARD_WIDTH) / 2,
    width: WALLET_CARD_WIDTH,
    height: WALLET_CARD_HEIGHT,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#202052',
  },
  cardAvatar: {
    position: 'absolute',
    top: 18,
    left: 30,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF05',
  },
  cardAvatarText: { fontSize: 18, fontWeight: '600', lineHeight: 24 },
  cardName: {
    position: 'absolute',
    left: 80,
    top: 29,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 18,
    color: '#E1DCEA',
  },
  cardNumberGroup: { position: 'absolute', left: 30, top: 71, width: 184 },
  cardNumber: { fontSize: 16, lineHeight: 21, letterSpacing: 0 },
  cardCaption: { fontSize: 12, lineHeight: 17, color: '#9D94B8' },
  firstDivider: {
    position: 'absolute',
    left: 222,
    top: 70,
    height: 38,
    width: 0.5,
    backgroundColor: '#A8A1C333',
  },
  secondDivider: {
    position: 'absolute',
    left: 291,
    top: 70,
    height: 38,
    width: 0.5,
    backgroundColor: '#A8A1C333',
  },
  expiryGroup: { position: 'absolute', left: 233, top: 71, width: 50 },
  cvvGroup: { position: 'absolute', left: 303, top: 71, width: 34 },
  budget: {
    position: 'absolute',
    left: CARD_LEFT,
    top: BUDGET_TOP,
    width: CARD_WIDTH,
    height: 58,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 0.8,
    borderColor: 'transparent',
    backgroundColor: '#06021B',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 1,
  },
  budgetLabel: {
    position: 'absolute',
    left: 54 + (CARD_WIDTH - 359) / 2,
    top: 20,
    fontSize: 14,
    lineHeight: 19,
    color: '#9454FF',
  },
  budgetProgress: {
    position: 'absolute',
    left: 115 + (CARD_WIDTH - 359) / 2,
    top: 26,
  },
  budgetPercentage: {
    position: 'absolute',
    left: 260 + (CARD_WIDTH - 359) / 2,
    top: 18,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    color: '#985AFF',
  },
  actions: {
    position: 'absolute',
    left: CARD_LEFT,
    top: ACTIONS_TOP,
    width: CARD_WIDTH,
    height: 212,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#282233',
    backgroundColor: '#0D091B',
  },
  paymentActions: {
    position: 'absolute',
    top: 18,
    left: 20,
    right: 20,
    height: 78,
    flexDirection: 'row',
  },
  actionDivider: {
    position: 'absolute',
    top: 111,
    left: 22,
    right: 22,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2B2537',
  },
  utilityActions: {
    position: 'absolute',
    top: 129,
    left: 16,
    right: 16,
    height: 65,
    flexDirection: 'row',
  },
  quickAction: {
    flex: 1,
    height: 78,
    alignItems: 'center',
  },
  quickActionCompact: { height: 65 },
  actionTile: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#30283C',
    backgroundColor: '#191323',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTileCompact: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderColor: '#252030',
    backgroundColor: '#13101E',
  },
  actionTileFeatured: {
    borderColor: '#D0C0F0',
    backgroundColor: '#D0C0F0',
  },
  actionTilePressed: {
    backgroundColor: '#271E35',
    borderColor: '#6B587F',
  },
  actionTileFeaturedPressed: {
    borderColor: '#B79EDC',
    backgroundColor: '#B79EDC',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
    marginTop: 8,
    color: '#B1A6BF',
  },
  actionLabelCompact: {
    fontSize: 11.5,
    fontWeight: '400',
    lineHeight: 16,
    marginTop: 7,
    color: '#9A90AA',
  },
  actionLabelFeatured: { color: '#D8CCE9' },
  verificationSection: {
    position: 'absolute',
    left: 0,
    top: VERIFICATION_TOP,
    width: 390,
    height: 89,
  },
  bannerRow: {
    width: 390,
    height: 54,
    flexDirection: 'row',
    overflow: 'hidden',
    paddingLeft: CARD_LEFT,
    gap: 10,
  },
  kycBanner: {
    width: CARD_WIDTH,
    height: 54,
    flexShrink: 0,
    borderRadius: 27,
    justifyContent: 'center',
  },
  kycText: {
    marginLeft: 20,
    fontSize: 14,
    lineHeight: 19,
    letterSpacing: 0.4,
    color: '#FFFFFF',
  },
  kycStrong: { fontFamily: 'Inter-Bold' },
  kycArrow: { position: 'absolute', right: 23, top: 18, width: 17, height: 18 },
  nextBanner: {
    width: CARD_WIDTH,
    height: 54,
    flexShrink: 0,
    borderRadius: 27,
    overflow: 'hidden',
  },
  nextBannerNumber: {
    position: 'absolute',
    left: 27,
    top: 17,
    fontSize: 13,
    color: '#6499EF',
  },
  pagination: {
    position: 'absolute',
    top: 66,
    left: 183,
    flexDirection: 'row',
    gap: 3,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#242036',
  },
  paginationActive: { backgroundColor: '#5751D7' },
  footer: { backgroundColor: '#000000', overflow: 'hidden' },
  footerCanvas: {
    width: REFERENCE_WIDTH,
    height: FOOTER_HEIGHT,
    transformOrigin: 'top left',
  },
  navRow: {
    position: 'absolute',
    top: 8,
    left: 20,
    right: 20,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  navItem: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
