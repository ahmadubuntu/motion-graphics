/**
 * Generate Persian VO MP3s for FlinkCDC via ElevenLabs TTS.
 *
 * Requires: ELEVENLABS_API_KEY
 * Optional: ELEVENLABS_VOICE_ID (defaults to a multilingual-capable voice)
 *
 * Usage: npm run voiceover:generate
 */
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const scriptPath = path.join(root, 'voiceover/flink-cdc/script.json');
const outDir = path.join(root, 'public/voiceover/flink-cdc');

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';

const script = JSON.parse(await readFile(scriptPath, 'utf8'));

if (!apiKey) {
  console.log('No ELEVENLABS_API_KEY set — skipping TTS generation.');
  console.log(`Script ready for another TTS tool: ${scriptPath}`);
  console.log('Plain text: voiceover/flink-cdc/script.txt');
  console.log(`Expected audio output folder: ${outDir}`);
  for (const scene of script.scenes) {
    console.log(`  - ${scene.id}.mp3  (${scene.startSec}s–${scene.endSec}s)`);
  }
  process.exit(0);
}

await mkdir(outDir, {recursive: true});

for (const scene of script.scenes) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: scene.text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.25,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `ElevenLabs failed for ${scene.id}: ${response.status} ${body}`,
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const outFile = path.join(outDir, `${scene.id}.mp3`);
  await writeFile(outFile, buffer);
  console.log(`✓ ${path.relative(root, outFile)} (${buffer.length} bytes)`);
}

console.log('Done. Drop these into the composition with <Audio> / Sequence when ready.');
