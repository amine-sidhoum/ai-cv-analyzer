import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import CvInputForm from "../components/CvInputForm";
import ResultCard from "../components/ResultCard";
import { analyzeCv, AnalysisResult } from "../services/api";
import { colors, gradient, radius, shadow, topInset } from "../theme";

const FEATURES = [
  { icon: "document-text-outline", label: "PDF & DOCX" },
  { icon: "analytics-outline", label: "Score IA" },
  { icon: "list-outline", label: "Compétences" },
] as const;

// Le bouton "retour en haut" apparaît quand on a défilé de plus de 300 px.
const SHOW_TOP_BUTTON_AFTER = 300;

export default function HomeScreen() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [showTop, setShowTop] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Animation d'apparition / disparition du bouton flottant.
  const topButton = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(topButton, {
      toValue: showTop ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [showTop, topButton]);

  function scrollToTop() {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function handleScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    setShowTop(e.nativeEvent.contentOffset.y > SHOW_TOP_BUTTON_AFTER);
  }

  async function handleAnalyze(
    file: { uri: string; name: string; mimeType?: string },
    description: string
  ) {
    try {
      setLoading(true);
      setResult(null);
      const data = await analyzeCv(file, description);
      setResult(data);
      // Descend automatiquement vers le résultat.
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 250);
    } catch (error) {
      Alert.alert("Erreur", error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* En-tête dégradé */}
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: topInset + 12,
            paddingHorizontal: 22,
            paddingBottom: 64,
            borderBottomLeftRadius: 32,
            borderBottomRightRadius: 32,
            gap: 14,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                backgroundColor: "rgba(255,255,255,0.2)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="sparkles" size={26} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 26, fontWeight: "800", color: "#fff", letterSpacing: -0.5 }}>
                AI CV Analyzer
              </Text>
              <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.85)", marginTop: 2 }}>
                Comparez votre CV à une offre d'emploi
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {FEATURES.map((f) => (
              <View
                key={f.label}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: "rgba(255,255,255,0.18)",
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Ionicons name={f.icon} size={14} color="#fff" />
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>{f.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Contenu : remonte légèrement sur l'en-tête */}
        <View style={{ paddingHorizontal: 18, marginTop: -40, gap: 16 }}>
          <CvInputForm loading={loading} onAnalyze={handleAnalyze} />

          {result && (
            <>
              <ResultCard {...result} />

              {/* Revenir en haut pour changer de CV ou modifier l'offre */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={scrollToTop}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  height: 54,
                  borderRadius: radius.md,
                  borderWidth: 1.5,
                  borderColor: colors.primary,
                  backgroundColor: colors.card,
                }}
              >
                <Ionicons name="create-outline" size={20} color={colors.primary} />
                <Text style={{ fontSize: 16, fontWeight: "800", color: colors.primary }}>
                  Modifier le CV ou l'offre
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      {/* Bouton flottant : retour en haut */}
      <Animated.View
        pointerEvents={showTop ? "auto" : "none"}
        style={{
          position: "absolute",
          right: 20,
          bottom: 28,
          opacity: topButton,
          transform: [{ scale: topButton.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
        }}
      >
        <TouchableOpacity activeOpacity={0.85} onPress={scrollToTop}>
          <LinearGradient
            colors={gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: "center",
              justifyContent: "center",
              ...shadow,
            }}
          >
            <Ionicons name="arrow-up" size={26} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}
