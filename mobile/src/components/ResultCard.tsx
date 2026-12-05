import React, { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ScoreRing from "./ScoreRing";
import SkillChips from "./SkillChips";
import { colors, radius, shadow, tierInfo } from "../theme";

type Props = {
  score: number;
  tier: string;
  message: string;
  matched_skills?: string[];
  missing_skills?: string[];
};

export default function ResultCard({ score, tier, message, matched_skills, missing_skills }: Props) {
  const info = tierInfo(tier);

  // Apparition en fondu + légère montée.
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 450, useNativeDriver: true }).start();
  }, [appear]);

  return (
    <Animated.View
      style={{
        gap: 16,
        opacity: appear,
        transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
      }}
    >
      {/* Score */}
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          padding: 22,
          alignItems: "center",
          gap: 16,
          ...shadow,
        }}
      >
        <Text style={{ fontSize: 13, fontWeight: "700", color: colors.textMuted, letterSpacing: 1.2 }}>
          SCORE DE MATCH
        </Text>

        <ScoreRing score={score} color={info.color} />

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: info.bg,
            borderRadius: 999,
            paddingHorizontal: 16,
            paddingVertical: 8,
          }}
        >
          <Ionicons name={info.icon} size={18} color={info.color} />
          <Text style={{ fontSize: 15, fontWeight: "800", color: info.color }}>{info.label}</Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            gap: 10,
            backgroundColor: colors.inputBg,
            borderRadius: radius.md,
            padding: 14,
            alignSelf: "stretch",
          }}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.primary} style={{ marginTop: 1 }} />
          <Text style={{ flex: 1, fontSize: 15, lineHeight: 22, color: colors.text }}>{message}</Text>
        </View>
      </View>

      {/* Compétences */}
      <SkillChips
        title="Compétences en commun"
        variant="match"
        skills={matched_skills ?? []}
        emptyText="Aucune compétence de l'offre n'a été trouvée dans votre CV."
      />
      <SkillChips
        title="Compétences manquantes"
        variant="missing"
        skills={missing_skills ?? []}
        emptyText="Parfait ! Aucune compétence demandée ne manque à votre CV."
      />
    </Animated.View>
  );
}
