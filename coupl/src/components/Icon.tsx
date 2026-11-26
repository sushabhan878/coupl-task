import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

type IconName =
  | 'support'
  | 'chevron'
  | 'home'
  | 'wallet'
  | 'payments'
  | 'rewards'
  | 'heart'
  | 'plus-circle'
  | 'statistics'
  | 'scan'
  | 'add-money'
  | 'transfer'
  | 'history'
  | 'bills'
  | 'card'
  | 'more'
  | 'close'
  | 'share'
  | 'link';
type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export default function Icon({
  name,
  size = 22,
  color = '#9692AD',
  strokeWidth = 1.55,
}: IconProps) {
  const shapes: Record<IconName, ReactNode> = {
    close: <Path d="m6 6 12 12M18 6 6 18" />,
    share: (
      <Path d="M12 16V3m-4 4 4-4 4 4M6 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1" />
    ),
    link: (
      <Path d="m10 13 4-4m-5 6-1.5 1.5a3.5 3.5 0 0 1-5-5L6 8a3.5 3.5 0 0 1 5 0m2 8a3.5 3.5 0 0 0 5 0l3.5-3.5a3.5 3.5 0 0 0-5-5L15 9" />
    ),
    support: (
      <>
        <Path d="M5 13V10a7 7 0 0 1 14 0v3M18.5 18v1a2 2 0 0 1-2 2H14" />
        <Rect
          x="2.5"
          y="11"
          width="5"
          height="8"
          rx="2"
          fill={color}
          stroke="none"
        />
        <Rect
          x="16.5"
          y="11"
          width="5"
          height="8"
          rx="2"
          fill={color}
          stroke="none"
        />
        <Rect
          x="11"
          y="19.5"
          width="4"
          height="2.5"
          rx="1.2"
          fill={color}
          stroke="none"
        />
      </>
    ),
    chevron: <Path d="m9 5 7 7-7 7" strokeWidth="2.6" />,
    'plus-circle': (
      <>
        <Circle cx="12" cy="12" r="9" />
        <Path d="M12 8v8M8 12h8" />
      </>
    ),
    statistics: (
      <Path d="M5 20v-7M12 20V8M19 20V3" strokeWidth={strokeWidth + 0.4} />
    ),
    scan: (
      <>
        <Path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3" />
        <Rect x="7" y="7" width="3" height="3" rx="0.4" />
        <Rect x="14" y="7" width="3" height="3" rx="0.4" />
        <Rect x="7" y="14" width="3" height="3" rx="0.4" />
        <Path d="M14 14h3v3h-3v-3Z" />
      </>
    ),
    'add-money': <Path d="M7 5h10M7 8.5h10M8 5h3a4 4 0 0 1 0 8H8l7 6" />,
    transfer: <Path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4" />,
    history: <Path d="M3.5 9A9 9 0 1 1 5.1 18.3M3.5 3.5V9H9M12 7v5l3 2" />,
    bills: (
      <Path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6ZM14 3v6h6M8 13h8M8 17h6" />
    ),
    card: (
      <>
        <Rect x="3" y="5" width="18" height="14" rx="2.5" />
        <Path d="M3 10h18M7 15h4" />
      </>
    ),
    more: (
      <G fill={color} stroke="none">
        <Circle cx="5" cy="12" r="1.6" />
        <Circle cx="12" cy="12" r="1.6" />
        <Circle cx="19" cy="12" r="1.6" />
      </G>
    ),
    home: (
      <Path d="m3 10 9-7.5 9 7.5v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" />
    ),
    wallet: (
      <>
        <Path d="m4 7 13.1-3.5A1.5 1.5 0 0 1 19 5v2" />
        <Rect x="3" y="7" width="18" height="14" rx="2.5" />
        <Path d="M21 11.5h-4.5a3 3 0 0 0 0 6H21" />
        <Circle cx="16.5" cy="14.5" r="0.75" fill={color} stroke="none" />
      </>
    ),
    payments: (
      <>
        <Circle cx="12" cy="12" r="9.5" />
        <Path
          d="M8.3 7.2h7.4M8.3 10h7.4M9.1 7.2h1.6a3 3 0 0 1 0 6H9l5.3 4.8"
          strokeWidth={strokeWidth * 0.8}
        />
      </>
    ),
    rewards: (
      <>
        <Path d="M7 4H4v3a4 4 0 0 0 4 4m9-7h3v3a4 4 0 0 1-4 4M7 3h10v7a5 5 0 0 1-10 0V3ZM12 15v6m-4 0h8" />
      </>
    ),
    heart: (
      <Path d="M20.6 4.6a5.4 5.4 0 0 0-7.6 0l-1 1-1-1a5.4 5.4 0 0 0-7.6 7.6L12 21l8.6-8.8a5.4 5.4 0 0 0 0-7.6Z" />
    ),
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <G
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {shapes[name]}
      </G>
    </Svg>
  );
}
