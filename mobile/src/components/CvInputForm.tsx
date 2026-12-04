import React, { useState } from "react";
import { ActivityIndicator, Button, Text, TextInput, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";

type Props = {
  loading: boolean;
  onAnalyze: (file: { uri: string; name: string; mimeType?: string }, description: string) => void;
};

export default function CvInputForm({ loading, onAnalyze }: Props) {
  const [file, setFile] = useState<{ uri: string; name: string; mimeType?: string } | null>(null);
  const [description, setDescription] = useState("");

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
      setFile({ uri: asset.uri, name: asset.name, mimeType: asset.mimeType ?? undefined });
    }
  }

  return (
    <View style={{ gap: 12 }}>
      <Button title={file ? "Changer le CV" : "Choisir un CV (PDF/DOCX)"} onPress={chooseFile} />
      <Text>{file ? `Fichier : ${file.name}` : "Aucun fichier sélectionné"}</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Collez ici la description du poste..."
        multiline
        textAlignVertical="top"
        style={{ minHeight: 140, borderWidth: 1, borderColor: "#aaa", borderRadius: 8, padding: 12 }}
      />
      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <Button
          title="Analyser mon CV"
          disabled={!file || !description.trim()}
          onPress={() => file && onAnalyze(file, description)}
        />
      )}
    </View>
  );
}
