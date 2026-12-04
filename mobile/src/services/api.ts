import * as FileSystem from "expo-file-system";

// Android Emulator : 10.0.2.2 désigne le PC hôte.
// Téléphone réel : remplacez par l'adresse IPv4 locale de votre PC.
export const API_URL = "http://10.0.2.2:8000";


export type AnalysisResult = {
  score: number;
  tier: string;
  message: string;
};

export async function analyzeCv(
  file: { uri: string; name: string; mimeType?: string },
  jobDescription: string
): Promise<AnalysisResult> {
  const form = new FormData();
  form.append("file", {
    uri: file.uri,
    name: file.name,
    type: file.mimeType ?? (file.name.toLowerCase().endsWith(".pdf")
      ? "application/pdf"
      : "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
  } as any);
  form.append("job_description", jobDescription);

  const response = await fetch(`${API_URL}/analyze`, {
    method: "POST",
    body: form,
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.detail ?? "Erreur pendant l'analyse.");
  }
  return body as AnalysisResult;
}
