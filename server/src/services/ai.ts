import OpenAI from "openai";
import type { Task, AIVerification } from "../db/types.js";
import "../config/env.js";

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";

function getApiKey(): string | undefined {
  return process.env.GROQ_API_KEY?.trim();
}

export function getAiModel(): string {
  return process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;
}

export function isAiConfigured(): boolean {
  return Boolean(getApiKey());
}

function getClient(): OpenAI {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not set in server/.env. Get a free key at https://console.groq.com/keys then restart the server."
    );
  }
  return new OpenAI({
    apiKey,
    baseURL: GROQ_BASE_URL,
  });
}

export async function verifyWorkLog(
  task: Task,
  content: string,
  hoursSpent: number
): Promise<AIVerification> {
  const client = getClient();
  const model = getAiModel();

  const prompt = `You verify employee daily work logs for accountability.

Task title: ${task.title}
Task description: ${task.description}
Task status: ${task.status}
Priority: ${task.priority}

Employee log:
"""
${content}
"""
Hours reported: ${hoursSpent}

Respond ONLY with valid JSON:
{
  "confidence": <number 0-100>,
  "verdict": "genuine" | "review" | "flagged",
  "issues": ["..."],
  "summary": "one sentence for manager"
}

Flag vague logs, mismatched work, or completion claims without evidence.`;

  let res;
  try {
    res = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
      response_format: { type: "json_object" },
    });
  } catch {
    res = await client.chat.completions.create({
      model,
      messages: [
        {
          role: "user",
          content: `${prompt}\n\nReturn ONLY raw JSON, no markdown.`,
        },
      ],
      temperature: 0.2,
    });
  }

  const raw = res.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw) as Omit<AIVerification, "usedAI">;
  return {
    confidence: Math.min(100, Math.max(0, Number(parsed.confidence) || 50)),
    verdict: ["genuine", "review", "flagged"].includes(parsed.verdict)
      ? parsed.verdict
      : "review",
    issues: Array.isArray(parsed.issues) ? parsed.issues : [],
    summary: parsed.summary || "AI verification complete.",
    usedAI: true,
  };
}

export async function generateManagerBriefing(teamSnapshot: string): Promise<string> {
  const client = getClient();
  const model = getAiModel();

  const res = await client.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content:
          "You are a workforce ops assistant. Write a concise manager briefing: who's behind, what's at risk, overdue items, and who is overperforming. Use bullet points. Be direct.",
      },
      { role: "user", content: teamSnapshot },
    ],
    temperature: 0.4,
    max_tokens: 600,
  });

  return res.choices[0]?.message?.content ?? "Unable to generate briefing.";
}
