import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type TextProps,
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

const REFERENCE_WIDTH = 390;
const CONTENT_HEIGHT = 775;
const FOOTER_HEIGHT = 69;

const actionArtwork = {
  scan: require('../assets/icons/scan.png'),
  'add-money': require('../assets/icons/add-money.png'),
  transfer: require('../assets/icons/transfer.png'),
  history: require('../assets/icons/history.png'),
  statistics: require('../assets/icons/statistics.png'),
  bills: require('../assets/icons/bills.png'),
  card: require('../assets/icons/card.png'),
  more: require('../assets/icons/more.png'),
};

const navigationArtwork = {
  home: require('../assets/icons/nav-home.png'),
  wallet: require('../assets/icons/nav-wallet.png'),
  payments: require('../assets/icons/nav-payments.png'),
  rewards: require('../assets/icons/nav-rewards.png'),
  together: require('../assets/icons/nav-together.png'),
};

const quickActions = [
  { id: 'scan', label: 'Scan & Pay' },
  { id: 'add-money', label: 'Add Money' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'history', label: 'History' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'bills', label: 'Bills' },
  { id: 'card', label: 'Card' },
  { id: 'more', label: 'More' },
] as const;

const navigation = [
  { id: 'home', label: 'Home', center: 76 },
  { id: 'wallet', label: 'Wallet', center: 140 },
  { id: 'payments', label: 'Payments', center: 202 },
  { id: 'rewards', label: 'Rewards', center: 259 },
  { id: 'together', label: 'Together', center: 318 },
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

function ReferenceText({ style, ...props }: TextProps) {
  const weight = StyleSheet.flatten(style)?.fontWeight;
  const fontFamily =
    weight === '700'
      ? 'Inter-Bold'
      : weight === '600'
      ? 'Inter-SemiBold'
      : weight === '500'
      ? 'Inter-Medium'
      : 'Inter-Regular';
  return (
    <Text
      {...props}
      allowFontScaling={false}
      style={[styles.text, style, styles.fontFace, { fontFamily }]}
    />
  );
}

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
        hitSlop={10}
        style={styles.support}
      >
        <Icon name="support" color="#CBC8D9" size={21} />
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

function Balance() {
  const [balanceVisible, setBalanceVisible] = useState(false);

  return (
    <View style={styles.balance}>
      <ReferenceText style={styles.balanceLabel}>
        Combined Wallet Balance
      </ReferenceText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          balanceVisible ? 'Hide wallet balance' : 'Show wallet balance'
        }
        accessibilityValue={{ text: balanceVisible ? '₹ 45,000' : 'Hidden' }}
        accessibilityState={{ expanded: balanceVisible }}
        onPress={() => setBalanceVisible(visible => !visible)}
        style={styles.balanceToggle}
      >
        <ReferenceText style={styles.balanceAmount} numberOfLines={1}>
          {balanceVisible ? '₹ 45,000' : '...'}
        </ReferenceText>
      </Pressable>
      <ReferenceText style={styles.balanceStatus}>
        Wallet &amp; Card Active
      </ReferenceText>
    </View>
  );
}

function WalletCard() {
  return (
    <>
      <View
        style={styles.walletCard}
        accessibilityLabel="RuPay Platinum Coupl card"
      >
        <Image
          source={require('../assets/wallet-texture.png')}
          resizeMode="stretch"
          style={StyleSheet.absoluteFill}
          accessible={false}
        />
        <View style={styles.cardAvatar}>
          <ReferenceText style={styles.cardAvatarText}>SK</ReferenceText>
        </View>
        <ReferenceText style={styles.cardName}>
          RUPAY PLATINUM COUPL CARD
        </ReferenceText>
        <View style={styles.cardNumberGroup}>
          <ReferenceText style={styles.cardNumber}>
            3456 5678 2728 6778
          </ReferenceText>
          <ReferenceText style={styles.cardCaption}>Card No.</ReferenceText>
        </View>
        <View style={styles.firstDivider} />
        <View style={styles.expiryGroup}>
          <ReferenceText style={styles.cardNumber}>12/28</ReferenceText>
          <ReferenceText style={styles.cardCaption}>Exp.</ReferenceText>
        </View>
        <View style={styles.secondDivider} />
        <View style={styles.cvvGroup}>
          <ReferenceText style={styles.cardNumber}>234</ReferenceText>
          <ReferenceText style={styles.cardCaption}>CVV</ReferenceText>
        </View>
      </View>
    </>
  );
}

function Budget() {
  return (
    <View style={styles.budget} accessibilityLabel="Budget 60 percent">
      <ReferenceText style={styles.budgetLabel}>Budget</ReferenceText>
      <View style={styles.budgetDots}>
        {Array.from({ length: 13 }, (_, index) => (
          <View
            key={index}
            style={[
              styles.budgetDot,
              index < 10 ? styles.budgetDotUsed : styles.budgetDotUnused,
            ]}
          />
        ))}
      </View>
      <ReferenceText style={styles.budgetPercentage}>60%</ReferenceText>
    </View>
  );
}

function QuickActions({ onAction }: Pick<HomeScreenProps, 'onAction'>) {
  return (
    <View style={styles.actions}>
      {quickActions.map((action, index) => (
        <Pressable
          key={action.id}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={() => onAction?.(action.id)}
          style={[
            styles.quickAction,
            { left: 13 + (index % 4) * 83 },
            index < 4 ? styles.firstActionRow : styles.secondActionRow,
          ]}
        >
          <Image
            source={actionArtwork[action.id]}
            style={styles.actionArtwork}
            accessible={false}
          />
          <ReferenceText style={styles.actionLabel}>
            {action.label}
          </ReferenceText>
        </Pressable>
      ))}
    </View>
  );
}

function Verification({ onAction }: Pick<HomeScreenProps, 'onAction'>) {
  return (
    <View style={styles.verificationSection}>
      <View style={styles.bannerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="KYC Status: Approval pending"
          onPress={() => onAction?.('verification')}
          style={styles.kycBanner}
        >
          <Svg width="329" height="54" style={StyleSheet.absoluteFill}>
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
            <Rect width="329" height="54" rx="27" fill="url(#kyc)" />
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
          <Svg width="329" height="54">
            <Defs>
              <LinearGradient id="next" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#2010B0" />
                <Stop offset="1" stopColor="#4927AE" />
              </LinearGradient>
            </Defs>
            <Rect width="329" height="54" rx="27" fill="url(#next)" />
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
    </View>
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
            <RadialGradient id="footer-glow" cx="0.2" cy="1" rx="0.3" ry="1.1">
              <Stop offset="0" stopColor="#240C3A" stopOpacity="0.63" />
              <Stop offset="1" stopColor="#000000" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="390" height="69" fill="#000000" />
          <Rect width="390" height="69" fill="url(#footer-glow)" />
        </Svg>
        {navigation.map(item => (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: item.id === 'home' }}
            onPress={() => onNavigate?.(item.id)}
            style={[styles.navItem, { left: item.center - 22 }]}
          >
            <Image
              source={navigationArtwork[item.id]}
              style={styles.navigationArtwork}
              accessible={false}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function HomeScreen({ onAction, onNavigate }: HomeScreenProps) {
  const { width, height } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const scale = width / REFERENCE_WIDTH;
  const footerHeight = FOOTER_HEIGHT * scale + bottom;

  return (
    <View style={styles.screen}>
      <Background />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          minHeight: Math.max(CONTENT_HEIGHT * scale, height - footerHeight),
        }}
        style={styles.scroll}
      >
        <View style={{ width, height: CONTENT_HEIGHT * scale }}>
          <View style={[styles.canvas, { transform: [{ scale }] }]}>
            <ProfileHeader onAction={onAction} />
            <Balance />
            <WalletCard />
            <Budget />
            <QuickActions onAction={onAction} />
            <Verification onAction={onAction} />
          </View>
        </View>
      </ScrollView>
      <BottomNavigation
        scale={scale}
        bottomInset={bottom}
        onNavigate={onNavigate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#05021B' },
  scroll: { flex: 1 },
  fontFace: { fontWeight: 'normal' },
  canvas: {
    width: REFERENCE_WIDTH,
    height: CONTENT_HEIGHT,
    transformOrigin: 'top left',
  },
  text: {
    color: '#EEEAF5',
    fontFamily: 'Inter-Regular',
    fontWeight: '400',
    includeFontPadding: false,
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
    right: 53,
    top: 9,
    width: 24,
    height: 24,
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
  balanceLabel: { fontSize: 12, lineHeight: 18, color: '#9C8DB2' },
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
  balanceStatus: {
    fontSize: 12,
    lineHeight: 16,
    color: '#00C32B',
    letterSpacing: 0.2,
    marginTop: 2,
  },
  walletCard: {
    position: 'absolute',
    top: 268,
    left: 15,
    width: 359,
    height: 177,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#202052',
  },
  cardAvatar: {
    position: 'absolute',
    top: 21,
    left: 30,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF05',
  },
  cardAvatarText: { fontSize: 14, fontWeight: '600', lineHeight: 18 },
  cardName: {
    position: 'absolute',
    left: 73,
    top: 31,
    fontSize: 10,
    lineHeight: 14,
    color: '#E1DCEA',
  },
  cardNumberGroup: { position: 'absolute', left: 30, top: 71 },
  cardNumber: { fontSize: 16, lineHeight: 21, letterSpacing: 0.6 },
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
  expiryGroup: { position: 'absolute', left: 233, top: 71 },
  cvvGroup: { position: 'absolute', left: 303, top: 71 },
  budget: {
    position: 'absolute',
    left: 15,
    top: 399,
    width: 359,
    height: 58,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 0.8,
    borderColor: '#8043EF',
    backgroundColor: '#06021B',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 1,
  },
  budgetLabel: {
    position: 'absolute',
    left: 54,
    top: 20,
    fontSize: 14,
    lineHeight: 19,
    color: '#9454FF',
  },
  budgetDots: {
    position: 'absolute',
    left: 111,
    top: 25,
    flexDirection: 'row',
    gap: 3,
  },
  budgetDot: { width: 8, height: 8, borderRadius: 4 },
  budgetDotUsed: { backgroundColor: '#CA291C' },
  budgetDotUnused: { backgroundColor: '#383347' },
  budgetPercentage: {
    position: 'absolute',
    left: 260,
    top: 18,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    color: '#985AFF',
  },
  actions: {
    position: 'absolute',
    left: 15,
    top: 457,
    width: 359,
    height: 212,
    borderRadius: 31,
    borderWidth: 0.6,
    borderColor: '#344000',
    backgroundColor: '#08041B',
  },
  quickAction: {
    position: 'absolute',
    width: 83,
    height: 69,
    alignItems: 'center',
  },
  firstActionRow: { top: 30 },
  secondActionRow: { top: 119 },
  actionArtwork: { width: 40, height: 40 },
  navigationArtwork: { width: 22, height: 22 },
  actionLabel: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 7,
    color: '#B2A9C5',
    letterSpacing: 0.1,
  },
  verificationSection: {
    position: 'absolute',
    left: 0,
    top: 686,
    width: 390,
    height: 89,
  },
  bannerRow: {
    width: 390,
    height: 54,
    flexDirection: 'row',
    overflow: 'hidden',
    paddingLeft: 16,
    gap: 10,
  },
  kycBanner: {
    width: 329,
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
    width: 329,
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
  navItem: {
    position: 'absolute',
    top: 10,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
