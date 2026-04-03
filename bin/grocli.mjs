#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { execSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const entry = join(__dirname, '..', 'src', 'index.tsx');

execSync(`npx tsx "${entry}"`, { stdio: 'inherit', cwd: join(__dirname, '..') });
