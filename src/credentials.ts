import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { config } from 'dotenv';

export type Credentials = { email: string; password: string };

const CONFIG_DIR = join(homedir(), '.grocli');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

/** Load credentials from .env or ~/.grocli/config.json */
export function loadCredentials(): Credentials | null {
  // 1. Try .env file (TESCO_EMAIL + TESCO_PASSWORD)
  config(); // loads .env from cwd
  if (process.env.TESCO_EMAIL && process.env.TESCO_PASSWORD) {
    return { email: process.env.TESCO_EMAIL, password: process.env.TESCO_PASSWORD };
  }

  // 2. Try cached config
  if (existsSync(CONFIG_FILE)) {
    try {
      const data = JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
      if (data.email && data.password) {
        return { email: data.email, password: data.password };
      }
    } catch {
      // corrupt file, ignore
    }
  }

  return null;
}

/** Save credentials to ~/.grocli/config.json */
export function saveCredentials(creds: Credentials): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  writeFileSync(CONFIG_FILE, JSON.stringify(creds, null, 2), { mode: 0o600 });
}

/** Clear saved credentials */
export function clearCredentials(): void {
  if (existsSync(CONFIG_FILE)) {
    writeFileSync(CONFIG_FILE, '{}');
  }
}

export function getConfigPath(): string {
  return CONFIG_FILE;
}
