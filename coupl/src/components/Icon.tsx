import type { ReactNode } from 'react';
import Svg, { G, Path, Rect } from 'react-native-svg';

type IconName = 'support' | 'chevron';
type IconProps = { name: IconName; size?: number; color?: string };

export default function Icon({
  name,
  size = 22,
  color = '#9692AD',
}: IconProps) {
  const shapes: Record<IconName, ReactNode> = {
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
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {shapes[name]}
      </G>
    </Svg>
  );
}
