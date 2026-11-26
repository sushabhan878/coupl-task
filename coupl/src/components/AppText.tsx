import { StyleSheet, Text, type TextProps } from 'react-native';

export default function AppText({ style, ...props }: TextProps) {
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

const styles = StyleSheet.create({
  text: { color: '#EEEAF5', includeFontPadding: false },
  fontFace: { fontWeight: 'normal' },
});
