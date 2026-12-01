import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT_PATH = '/output/entry.png';
const SOURCE_FILENAME = 'entry.png';

async function loadBundledImage(): Promise<Buffer> {
  const scriptDirectory = dirname(fileURLToPath(import.meta.url));
  const candidates: string[] = [
    join(scriptDirectory, SOURCE_FILENAME),
    join(process.cwd(), SOURCE_FILENAME),
  ];

  const failures: string[] = [];

  for (const candidate of candidates) {
    try {
      return await readFile(candidate);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`${candidate}: ${message}`);
    }
  }

  throw new Error(`Unable to locate ${SOURCE_FILENAME}. Tried:\n${failures.join('\n')}`);
}

async function publishEntryImage(): Promise<void> {
  const imageBytes = await loadBundledImage();
  const outputDirectory = dirname(OUTPUT_PATH);

  await mkdir(outputDirectory, { recursive: true });
  await writeFile(OUTPUT_PATH, imageBytes);

  const writtenBytes = await readFile(OUTPUT_PATH);
  const maxAllowedBytes = 1_048_576;
  if (writtenBytes.length === 0 || writtenBytes.length > maxAllowedBytes) {
    throw new Error(
      `Output check failed: ${OUTPUT_PATH} is ${writtenBytes.length} bytes (allowed 1-${maxAllowedBytes})`,
    );
  }
  if (writtenBytes.length !== imageBytes.length) {
    throw new Error(
      `Output check failed: wrote ${imageBytes.length} bytes but read back ${writtenBytes.length}`,
    );
  }

  console.log(`Wrote ${writtenBytes.length} bytes to ${OUTPUT_PATH}`);
}

publishEntryImage().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to publish entry image: ${message}`);
  process.exitCode = 1;
});
