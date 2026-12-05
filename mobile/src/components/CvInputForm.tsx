import React, { useState } from "react";
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { colors, gradient, radius, shadow } from "../theme";

type PickedFile = { uri: string; name: string; mimeType?: string; size?: number };

type Props = {
  loading: boolean;
  onAnalyze: (file: { uri: string; name: string; mimeType?: string }, description: string) => void;
};

function formatSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function StepTitle({ step, title }: { step: number; title: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: colors.primary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14 }}>{step}</Text>
      </View>
      <Text style={{ fontSize: 17, fontWeight: "700", color: colors.text }}>{title}</Text>
    </View>
  );
}

export default function CvInputForm({ loading, onAnalyze }: Props) {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [description, setDescription] = useState("");
  const [focused, setFocused] = useState(false);

  const canSubmit = !!file && description.trim().length > 0 && !loading;

  async function chooseFile() {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setFile({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType ?? undefined,
        size: asset.size ?? undefined,
      });
    }
  }

  const isPdf = file?.name.toLowerCase().endsWith(".pdf");

  return (
    <View style={{ gap: 16 }}>
      {/* Étape 1 : CV */}
      <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, gap: 14, ...shadow }}>
        <StepTitle step={1} title="Votre CV" />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={chooseFile}
          style={{
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: file ? colors.primary : colors.disabled,
            backgroundColor: file ? "#EEF2FF" : colors.inputBg,
            borderRadius: radius.md,
            padding: 18,
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: file ? colors.primary : "#E0E7FF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={file ? (isPdf ? "document-text" : "document") : "cloud-upload-outline"}
              size={26}
              color={file ? "#fff" : colors.primary}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "700", color: colors.text }}>
              {file ? file.name : "Choisir un CV"}
            </Text>
            <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>
              {file ? `${isPdf ? "PDF" : "DOCX"}${file.size ? " • " + formatSize(file.size) : ""}` : "PDF ou DOCX"}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Ionicons name={file ? "swap-horizontal" : "add-circle"} size={20} color={colors.primary} />
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.primary }}>
              {file ? "Changer" : "Ajouter"}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Étape 2 : description du poste */}
      <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, gap: 14, ...shadow }}>
        <StepTitle step={2} title="Description du poste" />

        <TextInput
          value={description}
          onChangeText={setDescription}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Collez ici l'offre d'emploi (missions, compétences requises...)"
          placeholderTextColor="#94A3B8"
          multiline
          textAlignVertical="top"
          style={{
            minHeight: 150,
            fontSize: 15,
            lineHeight: 22,
            color: colors.text,
            backgroundColor: colors.inputBg,
            borderWidth: 1.5,
            borderColor: focused ? colors.primary : colors.border,
            borderRadius: radius.md,
            padding: 14,
          }}
        />
        <Text style={{ alignSelf: "flex-end", fontSize: 12, color: colors.textMuted }}>
          {description.length} caractères
        </Text>
      </View>

      {/* Bouton */}
      <TouchableOpacity activeOpacity={0.85} disabled={!canSubmit} onPress={() => file && onAnalyze(file, description)}>
        <LinearGradient
          colors={canSubmit || loading ? gradient : ([colors.disabled, colors.disabled] as const)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            height: 58,
            borderRadius: radius.md,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            ...(canSubmit || loading ? shadow : {}),
          }}
        >
          {loading ? (
            <>
              <ActivityIndicator color="#fff" />
              <Text style={{ color: "#fff", fontSize: 17, fontWeight: "800" }}>Analyse en cours…</Text>
            </>
          ) : (
            <>
              <Ionicons name="sparkles" size={20} color="#fff" />
              <Text style={{ color: "#fff", fontSize: 17, fontWeight: "800" }}>Analyser mon CV</Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>

      {!canSubmit && !loading && (
        <Text style={{ textAlign: "center", fontSize: 13, color: colors.textMuted, marginTop: -6 }}>
          Ajoutez votre CV et la description du poste pour continuer.
        </Text>
      )}
    </View>
  );
}
