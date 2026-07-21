/**
 * Mix per-scene MP3s into one timed narration track using startSec from script.json.
 *
 * Input:  public/voiceover/flink-cdc/<id>.mp3
 * Output: out/audio/FlinkCDC-voiceover.m4a
 *
 * Requires: ffmpeg on PATH
 */
import {access, mkdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const scriptPath = path.join(root, 'voiceover/flink-cdc/script.json');
const clipsDir = path.join(root, 'public/voiceover/flink-cdc');
const outDir = path.join(root, 'out/audio');
const outFile = path.join(outDir, 'FlinkCDC-voiceover.m4a');

const which = spawnSync('ffmpeg', ['-version'], {encoding: 'utf8'});
if (which.status !== 0) {
  console.error('ffmpeg not found. Install ffmpeg and retry.');
  process.exit(1);
}

const script = JSON.parse(await readFile(scriptPath, 'utf8'));
const scenes = script.scenes;

const missing = [];
for (const scene of scenes) {
  const file = path.join(clipsDir, `${scene.id}.mp3`);
  try {
    await access(file);
  } catch {
    missing.push(path.relative(root, file));
  }
}

if (missing.length) {
  console.error('Missing voiceover clips:');
  for (const m of missing) console.error(`  - ${m}`);
  console.error('\nPut MP3s in public/voiceover/flink-cdc/ or run: npm run voiceover:generate');
  process.exit(1);
}

await mkdir(outDir, {recursive: true});

const totalSec = Math.max(...scenes.map((s) => s.endSec));
const args = ['-y'];

for (const scene of scenes) {
  args.push('-i', path.join(clipsDir, `${scene.id}.mp3`));
}

// adelay in ms; amix all delayed streams onto a silent base lasting totalSec
const filterParts = [];
const mixInputs = [];

for (let i = 0; i < scenes.length; i++) {
  const delayMs = Math.round(scenes[i].startSec * 1000);
  filterParts.push(
    `[${i}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,adelay=${delayMs}|${delayMs}[a${i}]`,
  );
  mixInputs.push(`[a${i}]`);
}

filterParts.push(
  `${mixInputs.join('')}amix=inputs=${scenes.length}:duration=longest:normalize=0,apad=whole_dur=${totalSec}[aout]`,
);

args.push(
  '-filter_complex',
  filterParts.join(';'),
  '-map',
  '[aout]',
  '-c:a',
  'aac',
  '-b:a',
  '192k',
  '-t',
  String(totalSec),
  outFile,
);

console.log('Building timed voiceover track…');
const result = spawnSync('ffmpeg', args, {encoding: 'utf8'});
if (result.status !== 0) {
  console.error(result.stderr || result.stdout);
  process.exit(result.status ?? 1);
}

console.log(`✓ ${path.relative(root, outFile)} (${totalSec}s)`);
