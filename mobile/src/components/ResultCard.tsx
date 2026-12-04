import React from "react";
import { Text, View } from "react-native";

type Props = { score: number; tier: string; message: string };

export default function ResultCard({ score, tier, message }: Props) {
  return (
    <View style={{ marginTop: 20, padding: 16, borderRadius: 12, backgroundColor: "#eaf2ff", gap: 8 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold" }}>Résultat de l'analyse</Text>
      <Text style={{ fontSize: 30, fontWeight: "bold" }}>{score.toFixed(1)} / 100</Text>
      <Text>Niveau : {tier}</Text>
      <Text>{message}</Text>
    </View>
  );
}
