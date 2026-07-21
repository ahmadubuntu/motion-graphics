/**
 * Mux silent FlinkCDC video + timed voiceover track → final MP4.
 *
 * Requires:
 *   out/FlinkCDC-silent.mp4
 *   out/audio/FlinkCDC-voiceover.m4a
 *   ffmpeg
 */
import {access} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const video = path.join(root, 'out/FlinkCDC-silent.mp4');
const audio = path.join(root, 'out/audio/FlinkCDC-voiceover.m4a');
const out = path.join(root, 'out/FlinkCDC-final.mp4');

const which = spawnSync('ffmpeg', ['-version'], {encoding: 'utf8'});
if (which.status !== 0) {
  console.error('ffmpeg not found. Install ffmpeg and retry.');
  process.exit(1);
}

for (const file of [video, audio]) {
  try {
    await access(file);
  } catch {
    console.error(`Missing: ${path.relative(root, file)}`);
    console.error('Run first:');
    console.error('  npm run render:silent');
    console.error('  npm run voiceover:track');
    process.exit(1);
  }
}

const args = [
  '-y',
  '-i',
  video,
  '-i',
  audio,
  '-map',
  '0:v:0',
  '-map',
  '1:a:0',
  '-c:v',
  'copy',
  '-c:a',
  'aac',
  '-b:a',
  '192k',
  '-shortest',
  out,
];

console.log('Muxing final video…');
const result = spawnSync('ffmpeg', args, {encoding: 'utf8'});
if (result.status !== 0) {
  console.error(result.stderr || result.stdout);
  process.exit(result.status ?? 1);
}

console.log(`✓ ${path.relative(root, out)}`);
