import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInitialData, getDb, setPersistenceAdapter } from './store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.VERCEL
);

function resolveSeedDbPath() {
  const candidates = [
    path.join(__dirname, '..', 'data', 'db.json'),
    path.join(process.cwd(), 'server', 'data', 'db.json'),
    path.join(process.env.LAMBDA_TASK_ROOT || process.cwd(), 'server', 'data', 'db.json'),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

const SEED_DB_PATH = resolveSeedDbPath();
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'reclaimo-data')
  : path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

let initialized = false;

export function initNodePersistence() {
  if (initialized) return;
  initialized = true;

  setPersistenceAdapter({
    readSync() {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const sourcePath = fs.existsSync(DB_PATH)
        ? DB_PATH
        : fs.existsSync(SEED_DB_PATH)
        ? SEED_DB_PATH
        : '';
      if (!sourcePath) {
        const fresh = buildInitialData();
        this.writeSync(fresh);
        return fresh;
      }
      try {
        const raw = fs.readFileSync(sourcePath, 'utf8');
        const initial = buildInitialData();
        const parsed = { ...initial, ...JSON.parse(raw) };
        if (!String(parsed.adminAccount?.passwordHash || '').startsWith('pbkdf2$')) {
          parsed.adminAccount = {
            ...parsed.adminAccount,
            passwordHash: initial.adminAccount.passwordHash,
          };
          parsed.kitchens = (parsed.kitchens || []).map((k) =>
            String(k.passwordHash || '').startsWith('pbkdf2$')
              ? k
              : { ...k, passwordHash: initial.kitchens[0]?.passwordHash || k.passwordHash }
          );
          this.writeSync(parsed);
        } else if (IS_SERVERLESS && !fs.existsSync(DB_PATH)) {
          this.writeSync(parsed);
        }
        return parsed;
      } catch {
        const fresh = buildInitialData();
        this.writeSync(fresh);
        return fresh;
      }
    },

    writeSync(state) {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const serialized = JSON.stringify(state, null, 2);
      const tmpPath = `${DB_PATH}.${process.pid}.tmp`;
      try {
        fs.writeFileSync(tmpPath, serialized, 'utf8');
        fs.renameSync(tmpPath, DB_PATH);
      } catch (err) {
        if (err && (err.code === 'EPERM' || err.code === 'EBUSY' || err.code === 'EACCES')) {
          fs.writeFileSync(DB_PATH, serialized, 'utf8');
          try {
            if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
          } catch {
            // ignore temp cleanup errors
          }
        } else {
          throw err;
        }
      }
    },
  });

  getDb();
}
