import React, { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import CvInputForm from "../components/CvInputForm";
import ResultCard from "../components/ResultCard";
import { analyzeCv, AnalysisResult } from "../services/api";

export default function HomeScreen() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function handleAnalyze(
    file: { uri: string; name: string; mimeType?: string },
    description: string
  ) {
    try {
      setLoading(true);
      setResult(null);
      const data = await analyzeCv(file, description);
      setResult(data);
    } catch (error) {
      Alert.alert("Erreur", error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: 22, paddingTop: 60 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ gap: 16 }}>
        <Text style={{ fontSize: 28, fontWeight: "bold" }}>AI CV Analyzer</Text>
        <Text style={{ fontSize: 16, color: "#555" }}>
          Importez votre CV et ajoutez la description du poste pour lancer l'analyse.
        </Text>
        <CvInputForm loading={loading} onAnalyze={handleAnalyze} />
        {result && <ResultCard {...result} />}
      </View>
    </ScrollView>
  );
}
