// Cutest Cat Picture Showdown entry.
//
// The competition harness (program/v1) runs this program and then gates
// /output/entry.png: it must be a whole PNG or JPEG, at most 1,048,576
// bytes, 1024x1024 pixels. Our cat picture ships in this repository as
// entry.png next to this file, so the program's whole job is to place
// those exact bytes at /output/entry.png.
//
// The bundled image is resolved relative to this script's location
// first, so the program works no matter which directory the harness
// starts it from; the current working directory is the fallback.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.png");
const IMAGE_NAME = "entry.png";
const MAX_BYTES = 1_048_576;
const REQUIRED_SIZE = 1024;

function scriptDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function findBundledImage(): string {
  const candidates = [join(scriptDir(), IMAGE_NAME)];
  // The harness may invoke this file through a path whose directory
  // differs from import.meta.url's (a symlink, say); argv[1] names the
  // file actually launched, so its directory is worth trying too.
  if (process.argv[1]) {
    candidates.push(join(dirname(process.argv[1]), IMAGE_NAME));
  }
  candidates.push(join(process.cwd(), IMAGE_NAME));
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    `bundled ${IMAGE_NAME} not found; looked in: ${candidates.join(", ")}`,
  );
}

// The gate wants a whole PNG or JPEG of exactly 1024x1024 within the
// byte cap. Checking that here turns a silent gate failure at grading
// time into a loud, diagnosable error in the run log.
function checkGate(bytes: Buffer): string {
  if (bytes.length === 0) {
    throw new Error("bundled image is empty");
  }
  if (bytes.length > MAX_BYTES) {
    throw new Error(
      `bundled image is ${bytes.length} bytes, over the ${MAX_BYTES} byte gate cap`,
    );
  }
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;
  if (!isPng && !isJpeg) {
    throw new Error("bundled image is neither PNG nor JPEG (magic bytes)");
  }
  const dims = isPng ? pngDimensions(bytes) : jpegDimensions(bytes);
  if (!dims) {
    throw new Error("could not read image dimensions from the header");
  }
  if (dims.width !== REQUIRED_SIZE || dims.height !== REQUIRED_SIZE) {
    throw new Error(
      `image is ${dims.width}x${dims.height}, gate needs ${REQUIRED_SIZE}x${REQUIRED_SIZE}`,
    );
  }
  return isPng ? "PNG" : "JPEG";
}

function pngDimensions(
  bytes: Buffer,
): { width: number; height: number } | null {
  // IHDR is the first chunk: width and height are big-endian u32s at
  // byte offsets 16 and 20.
  if (bytes.length < 24) {
    return null;
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function jpegDimensions(
  bytes: Buffer,
): { width: number; height: number } | null {
  // Walk the marker segments until a start-of-frame (SOF0/SOF2), which
  // carries height then width as big-endian u16s.
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      return null;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      return {
        height: bytes.readUInt16BE(offset + 5),
        width: bytes.readUInt16BE(offset + 7),
      };
    }
    const segmentLength = bytes.readUInt16BE(offset + 2);
    if (segmentLength < 2) {
      return null;
    }
    offset += 2 + segmentLength;
  }
  return null;
}

function main(): void {
  const source = findBundledImage();
  const bytes = readFileSync(source);
  const format = checkGate(bytes);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, bytes);
  console.log(
    `wrote ${bytes.length} bytes (${format} ${REQUIRED_SIZE}x${REQUIRED_SIZE}) ` +
      `from ${source} to ${OUTPUT_PATH}`,
  );
}

main();
