import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, IconName, radius, shadow } from "../theme";

type Props = {
  title: string;
  skills: string[];
  variant: "match" | "missing";
  emptyText: string;
};

const VARIANTS: Record<Props["variant"], { color: string; bg: string; icon: IconName }> = {
  match: { color: colors.success, bg: colors.successBg, icon: "checkmark-circle" },
  missing: { color: colors.danger, bg: colors.dangerBg, icon: "close-circle" },
};

const ACRONYMS = new Set([
  "sql", "aws", "api", "css", "html", "nlp", "llm", "gcp", "php", "drf", "oop",
  "ios", "rest", "ci", "cd", "ml", "dl", "ai", "pl/sql", "t-sql", "scss", "ui", "ux",
  "cnn", "rnn", "gan", "etl", "elt", "jwt", "sdk", "cli", "nosql", "http", "tcp",
  "saas", "erp", "crm", "seo", "qa", "ocr", "gpu", "cpu", "bi",
]);

// Noms qui ont une casse particulière.
const DISPLAY_NAMES: Record<string, string> = {
  fastapi: "FastAPI",
  javascript: "JavaScript",
  typescript: "TypeScript",
  github: "GitHub",
  gitlab: "GitLab",
  mongodb: "MongoDB",
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  sqlite: "SQLite",
  graphql: "GraphQL",
  tensorflow: "TensorFlow",
  pytorch: "PyTorch",
  numpy: "NumPy",
  scikit: "scikit",
  "scikit-learn": "scikit-learn",
  powerbi: "Power BI",
  "power bi": "Power BI",
  "github actions": "GitHub Actions",
  devops: "DevOps",
  nextjs: "Next.js",
  "next.js": "Next.js",
  "node.js": "Node.js",
  "vue.js": "Vue.js",
  "three.js": "Three.js",
  openai: "OpenAI",
  "c#": "C#",
  "c++": "C++",
};

// "node.js" -> "Node.js", "sql" -> "SQL", "react native" -> "React Native"
function prettySkill(skill: string): string {
  if (DISPLAY_NAMES[skill]) return DISPLAY_NAMES[skill];
  return skill
    .split(" ")
    .map((w) => (ACRONYMS.has(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

export default function SkillChips({ title, skills, variant, emptyText }: Props) {
  const v = VARIANTS[variant];

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, gap: 14, ...shadow }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: v.bg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name={v.icon} size={20} color={v.color} />
        </View>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: "700", color: colors.text }}>{title}</Text>
        <View style={{ backgroundColor: v.bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
          <Text style={{ fontSize: 13, fontWeight: "800", color: v.color }}>{skills.length}</Text>
        </View>
      </View>

      {skills.length === 0 ? (
        <Text style={{ fontSize: 14, color: colors.textMuted, fontStyle: "italic" }}>{emptyText}</Text>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {skills.map((skill) => (
            <View
              key={skill}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                backgroundColor: v.bg,
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 7,
              }}
            >
              <Ionicons name={variant === "match" ? "checkmark" : "close"} size={14} color={v.color} />
              <Text style={{ fontSize: 14, fontWeight: "600", color: v.color }}>{prettySkill(skill)}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
