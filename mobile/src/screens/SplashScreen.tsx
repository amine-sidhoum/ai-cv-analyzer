import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { colors, gradient } from "../theme";

type Props = { onFinish: () => void };

// Écran de bienvenue animé (~2,5 s) affiché à l'ouverture de l'application.
export default function SplashScreen({ onFinish }: Props) {
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textShift = useRef(new Animated.Value(18)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Halo qui pulse derrière le logo (en boucle jusqu'à la fin).
    const pulseLoop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    pulseLoop.start();

    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(textShift, { toValue: 0, duration: 450, useNativeDriver: true }),
      ]),
      Animated.timing(bar, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      Animated.timing(screenOpacity, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(({ finished }) => {
      pulseLoop.stop();
      if (finished) onFinish();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const haloScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] });
  const haloOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] });
  const barWidth = bar.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: screenOpacity }]}>
      <LinearGradient
        colors={[...gradient, "#4338CA"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        {/* Cercles décoratifs */}
        <View
          style={{
            position: "absolute",
            top: -90,
            right: -90,
            width: 260,
            height: 260,
            borderRadius: 130,
            backgroundColor: "rgba(255,255,255,0.08)",
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: -110,
            left: -80,
            width: 300,
            height: 300,
            borderRadius: 150,
            backgroundColor: "rgba(255,255,255,0.06)",
          }}
        />

        {/* Logo */}
        <View style={{ alignItems: "center", justifyContent: "center", width: 140, height: 140 }}>
          <Animated.View
            style={{
              position: "absolute",
              width: 112,
              height: 112,
              borderRadius: 34,
              backgroundColor: "#fff",
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            }}
          />
          <Animated.View
            style={{
              width: 112,
              height: 112,
              borderRadius: 34,
              backgroundColor: "#fff",
              alignItems: "center",
              justifyContent: "center",
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.25,
              shadowRadius: 20,
              elevation: 12,
            }}
          >
            <Ionicons name="document-text" size={58} color={colors.primary} />
            <View
              style={{
                position: "absolute",
                right: -8,
                top: -8,
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: colors.accent,
                borderWidth: 3,
                borderColor: "#fff",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="sparkles" size={18} color="#fff" />
            </View>
          </Animated.View>
        </View>

        {/* Titre */}
        <Animated.View
          style={{
            alignItems: "center",
            marginTop: 30,
            opacity: textOpacity,
            transform: [{ translateY: textShift }],
          }}
        >
          <Text style={{ fontSize: 34, fontWeight: "800", color: "#fff", letterSpacing: -0.8 }}>
            AI CV Analyzer
          </Text>
          <Text style={{ fontSize: 16, color: "rgba(255,255,255,0.85)", marginTop: 8 }}>
            Analysez votre CV en un instant
          </Text>
        </Animated.View>

        {/* Barre de chargement */}
        <View
          style={{
            position: "absolute",
            bottom: 90,
            width: 150,
            height: 5,
            borderRadius: 3,
            backgroundColor: "rgba(255,255,255,0.25)",
            overflow: "hidden",
          }}
        >
          <Animated.View style={{ width: barWidth, height: "100%", backgroundColor: "#fff", borderRadius: 3 }} />
        </View>
      </LinearGradient>
    </Animated.View>
  );
}
