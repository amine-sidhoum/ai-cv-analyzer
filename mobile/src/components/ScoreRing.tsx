import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors } from "../theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  score: number; // 0 - 100
  color: string;
  size?: number;
  strokeWidth?: number;
};

// Jauge circulaire animée : l'anneau se remplit et le chiffre monte jusqu'au score.
export default function ScoreRing({ score, color, size = 190, strokeWidth = 16 }: Props) {
  const target = Math.max(0, Math.min(100, score));
  const center = size / 2;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;

  const progress = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    progress.setValue(0);
    const id = progress.addListener(({ value }) => setDisplay(value));
    Animated.timing(progress, {
      toValue: target,
      duration: 1300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // strokeDashoffset (SVG) ne supporte pas le driver natif
    }).start();
    return () => progress.removeListener(id);
  }, [target, progress]);

  const dashOffset = progress.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const shown = Math.abs(display - target) < 0.05 ? target.toFixed(1) : String(Math.round(display));

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={center}
          cy={center}
          r={r}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={center}
          cy={center}
          r={r}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          fill="none"
          rotation={-90}
          origin={`${center}, ${center}`}
        />
      </Svg>
      <Text style={{ fontSize: 46, fontWeight: "800", color: colors.text, letterSpacing: -1 }}>
        {shown}
      </Text>
      <Text style={{ fontSize: 13, fontWeight: "600", color: colors.textMuted, marginTop: -2 }}>
        / 100
      </Text>
    </View>
  );
}
