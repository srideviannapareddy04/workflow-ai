import { existsSync, readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const serverRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

const envPaths = [
  path.join(serverRoot, ".env"),
  path.resolve(process.cwd(), "server", ".env"),
  path.resolve(process.cwd(), ".env"),
];

function readEnvFileContent(filePath: string): string {
  const buf = readFileSync(filePath);
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    return buf.toString("utf16le");
  }
  let text = buf.toString("utf8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  return text;
}

function applyEnvFromContent(content: string): void {
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim().replace(/^\ufeff/, "");
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

let loadedFrom: string | null = null;

for (const envPath of envPaths) {
  if (!existsSync(envPath)) continue;
  try {
    applyEnvFromContent(readEnvFileContent(envPath));
    loadedFrom = envPath;
    break;
  } catch {
    // try next path
  }
}

export const envFileLoaded = loadedFrom;
export const groqKeyLoaded = Boolean(process.env.GROQ_API_KEY?.trim());
