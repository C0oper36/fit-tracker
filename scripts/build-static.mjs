import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const apiDir = path.join(root, 'src', 'app', 'api');
const hiddenApiDir = path.join(root, 'src', '_api_disabled');

function moveIfExists(from, to) {
  if (fs.existsSync(from)) {
    fs.renameSync(from, to);
    return true;
  }
  return false;
}

let moved = false;
try {
  execSync('node scripts/bundle-catalog-worker.mjs', { stdio: 'inherit' });
  moved = moveIfExists(apiDir, hiddenApiDir);
  execSync('npx next build', {
    stdio: 'inherit',
    env: {
      ...process.env,
      STATIC_EXPORT: '1',
      NEXT_PUBLIC_LOCAL_ONLY: 'true',
    },
  });
} finally {
  if (moved) {
    moveIfExists(hiddenApiDir, apiDir);
  }
}
