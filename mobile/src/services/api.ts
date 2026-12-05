// Android Emulator : 10.0.2.2 désigne le PC hôte (là où tourne le backend).
// Téléphone réel : remplacez par l'adresse IPv4 locale de votre PC (ex: http://192.168.1.20:8000)
// et connectez le téléphone au même Wi-Fi.
export const API_URL = "http://10.0.2.2:8000";

const HEALTH_TIMEOUT_MS = 6_000; // le serveur doit répondre vite, sinon il est injoignable
const ANALYZE_TIMEOUT_MS = 90_000; // analyse + upload du CV

export type AnalysisResult = {
  score: number;
  tier: string;
  message: string;
  matched_skills?: string[];
  missing_skills?: string[];
};

// fetch() n'a pas de timeout par défaut : si le serveur ne répond pas, l'indicateur de
// chargement tournerait indéfiniment. AbortController garantit que l'attente se termine.
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function unreachableError() {
  return new Error(
    `Impossible de joindre le serveur (${API_URL}).\n` +
      "Vérifiez que le backend est lancé (uvicorn ... --host 0.0.0.0 --port 8000) " +
      "et que l'adresse de l'API est correcte."
  );
}

// FastAPI renvoie `detail` en texte (erreurs métier) ou en liste (erreurs de validation).
function extractErrorMessage(body: any, fallback: string): string {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const messages = detail.map((d) => d?.msg).filter(Boolean);
    if (messages.length > 0) return messages.join("\n");
  }
  return fallback;
}

export async function analyzeCv(
  file: { uri: string; name: string; mimeType?: string },
  jobDescription: string
): Promise<AnalysisResult> {
  // 1) Vérification rapide : échoue en quelques secondes si le backend est injoignable.
  try {
    await fetchWithTimeout(`${API_URL}/health`, {}, HEALTH_TIMEOUT_MS);
  } catch {
    throw unreachableError();
  }

  // 2) Envoi du CV + description du poste.
  const form = new FormData();
  form.append("file", {
    uri: file.uri,
    name: file.name,
    type:
      file.mimeType ??
      (file.name.toLowerCase().endsWith(".pdf")
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
  } as any);
  form.append("job_description", jobDescription);

  let response: Response;
  try {
    response = await fetchWithTimeout(
      `${API_URL}/analyze`,
      { method: "POST", body: form },
      ANALYZE_TIMEOUT_MS
    );
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Le serveur met trop de temps à répondre. Réessayez.");
    }
    throw unreachableError();
  }

  const raw = await response.text();
  let body: any = null;
  try {
    body = JSON.parse(raw);
  } catch {
    // réponse non-JSON (ex: page d'erreur) : on utilisera le message générique
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(body, `Erreur serveur (${response.status}).`));
  }
  return body as AnalysisResult;
}
