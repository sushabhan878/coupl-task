import { StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

type AvatarRingProps = {
  id: string;
};

export function AvatarRing({ id }: AvatarRingProps) {
  return (
    <Svg
      width={52}
      height={52}
      viewBox="0 0 52 52"
      style={styles.artwork}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#62B4FF" />
          <Stop offset="0.38" stopColor="#697AFF" />
          <Stop offset="0.74" stopColor="#B174FF" />
          <Stop offset="1" stopColor="#7C52F4" />
        </LinearGradient>
      </Defs>
      <G fill="none" stroke={`url(#${id})`}>
        <Circle cx={26} cy={26} r={19.5} strokeWidth={8} opacity={0.035} />
        <Circle cx={26} cy={26} r={19.5} strokeWidth={4} opacity={0.09} />
        <Circle cx={26} cy={26} r={19.5} strokeWidth={0.9} opacity={0.96} />
      </G>
    </Svg>
  );
}

export function MembershipArtwork() {
  const bolt = 'M28.7 14 18.2 27.1h7.2L23.1 38 34 23.7h-7.3L28.7 14Z';

  return (
    <Svg
      width={52}
      height={52}
      viewBox="0 0 52 52"
      style={styles.artwork}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <LinearGradient id="membership-surface" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#17102F" />
          <Stop offset="1" stopColor="#09051B" />
        </LinearGradient>
        <LinearGradient id="membership-ring" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#668BFF" />
          <Stop offset="0.55" stopColor="#A26AFB" />
          <Stop offset="1" stopColor="#5942AD" />
        </LinearGradient>
        <LinearGradient id="membership-bolt" x1="0" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#E0D0FF" />
          <Stop offset="0.45" stopColor="#BB91FF" />
          <Stop offset="1" stopColor="#8065FF" />
        </LinearGradient>
        <RadialGradient id="membership-glow">
          <Stop offset="0" stopColor="#7C43E5" stopOpacity={0.32} />
          <Stop offset="1" stopColor="#7C43E5" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle
        cx={26}
        cy={26}
        r={19.5}
        fill="none"
        stroke="url(#membership-ring)"
        strokeWidth={6}
        opacity={0.07}
      />
      <Circle
        cx={26}
        cy={26}
        r={19.5}
        fill="url(#membership-surface)"
        stroke="url(#membership-ring)"
        strokeWidth={0.85}
      />
      <Circle cx={26} cy={26} r={17} fill="url(#membership-glow)" />
      <Path
        d={bolt}
        fill="none"
        stroke="#A872FF"
        strokeWidth={5}
        strokeLinejoin="round"
        opacity={0.06}
      />
      <Path
        d={bolt}
        fill="none"
        stroke="#B991FF"
        strokeWidth={2.5}
        strokeLinejoin="round"
        opacity={0.12}
      />
      <Path d={bolt} fill="url(#membership-bolt)" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  artwork: {
    position: 'absolute',
    left: -6,
    top: -6,
  },
});
