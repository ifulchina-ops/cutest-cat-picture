// Cutest Cat Picture Showdown entry (make.fun program/v1).
// Validates the bundled cat picture and writes it to /output/entry.png.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES: number = 1048576;
const OUTPUT_PATH: string = "/output/entry.png";

function isPng(buf: Buffer): boolean {
  return buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
}

function isJpeg(buf: Buffer): boolean {
  return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

function pngDimensions(buf: Buffer): { width: number; height: number } | null {
  if (!isPng(buf) || buf.length < 24) {
    return null;
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function jpegDimensions(buf: Buffer): { width: number; height: number } | null {
  if (!isJpeg(buf)) {
    return null;
  }
  let offset: number = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) {
      return null;
    }
    const marker: number = buf[offset + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    const segmentLength: number = buf.readUInt16BE(offset + 2);
    if (segmentLength < 2) {
      return null;
    }
    offset += 2 + segmentLength;
  }
  return null;
}

function resolveEntryPath(): string {
  const scriptDir: string = path.dirname(fileURLToPath(import.meta.url));
  const candidates: string[] = [
    path.join(scriptDir, "entry.png"),
    path.join(process.cwd(), "entry.png"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[0];
}

function main(): void {
  const entryPath: string = resolveEntryPath();
  const data: Buffer = fs.readFileSync(entryPath);

  if (data.length === 0) {
    throw new Error("entry.png is empty");
  }
  if (data.length > MAX_BYTES) {
    throw new Error(`entry.png is ${data.length} bytes, over the ${MAX_BYTES} byte cap`);
  }
  if (!isPng(data) && !isJpeg(data)) {
    throw new Error("entry.png is neither PNG nor JPEG (magic bytes mismatch)");
  }

  const format: string = isPng(data) ? "PNG" : "JPEG";
  const dimensions: { width: number; height: number } | null = isPng(data) ? pngDimensions(data) : jpegDimensions(data);
  if (dimensions === null || dimensions.width <= 0 || dimensions.height <= 0) {
    throw new Error(`entry.png has no readable ${format} dimensions`);
  }
  if (dimensions.width !== 1024 || dimensions.height !== 1024) {
    throw new Error(`entry.png is ${dimensions.width}x${dimensions.height}, the showdown gate requires 1024x1024`);
  }
  console.log(`entry.png: ${format} ${dimensions.width}x${dimensions.height}, ${data.length} bytes (cap ${MAX_BYTES})`);

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, data);

  const written: Buffer = fs.readFileSync(OUTPUT_PATH);
  if (written.length !== data.length || !written.equals(data)) {
    throw new Error("output verification failed: /output/entry.png does not match entry.png");
  }
  console.log(`verified: ${OUTPUT_PATH} written, ${written.length} bytes, byte-identical to source`);
}

main();
