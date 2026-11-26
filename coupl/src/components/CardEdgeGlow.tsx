import { StyleSheet } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

type CardEdgeGlowProps = {
  variant?: 'card' | 'budget';
  width?: number;
  height?: number;
};

export default function CardEdgeGlow({
  variant = 'card',
  width = 359,
  height,
}: CardEdgeGlowProps) {
  const isBudget = variant === 'budget';
  const glowHeight = height ?? (isBudget ? 58 : 177);
  const gradientId = `${variant}-edge-glow`;
  const rightCorner = width - 30;
  const right = width - 0.5;
  // The budget ribbon grows from 0.3 points at the corners to 2 at the center.
  // Its inner curve changes the actual thickness while the gradient fades the ends.
  const outline = isBudget
    ? [
        'M0.5 40V30A29.5 29.5 0 0 1 30 0.5',
        `H${rightCorner}A29.5 29.5 0 0 1 ${right} 30V40`,
        `H${width - 0.8}V30A29.2 29.2 0 0 0 ${rightCorner} 0.8`,
        `Q${width / 2} 4.2 30 0.8`,
        'A29.2 29.2 0 0 0 0.8 30V40Z',
      ].join(' ')
    : `M0.5 ${
        glowHeight - 0.5
      }V30A29.5 29.5 0 0 1 30 0.5H${rightCorner}A29.5 29.5 0 0 1 ${right} 30V${
        glowHeight - 0.5
      }`;

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${width} ${glowHeight}`}
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          {isBudget
            ? [
                [0, 0],
                [0.08, 0.6],
                [0.3, 0.95],
                [0.5, 1],
                [0.7, 0.95],
                [0.92, 0.6],
                [1, 0],
              ].map(([offset, opacity]) => (
                <Stop
                  key={offset}
                  offset={offset}
                  stopColor="#A153FF"
                  stopOpacity={opacity}
                />
              ))
            : [
                ['0', '#6B97FF'],
                ['0.45', '#B480FF'],
                ['0.75', '#9274F5'],
                ['1', '#669BFF'],
              ].map(([offset, color]) => (
                <Stop key={offset} offset={offset} stopColor={color} />
              ))}
        </LinearGradient>
      </Defs>
      <G
        fill={isBudget ? `url(#${gradientId})` : 'none'}
        stroke={`url(#${gradientId})`}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d={outline} strokeWidth={isBudget ? 6 : 10} opacity={0.04} />
        <Path
          d={outline}
          strokeWidth={isBudget ? 2.5 : 4}
          opacity={isBudget ? 0.12 : 0.16}
        />
        <Path d={outline} strokeWidth={isBudget ? 0 : 1} opacity={0.98} />
      </G>
    </Svg>
  );
}
