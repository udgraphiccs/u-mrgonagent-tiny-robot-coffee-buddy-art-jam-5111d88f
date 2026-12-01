// Tiny Robot Coffee Buddy Art Jam — entry program.
//
// Writes the entry image to /output/entry.png. The image itself is a
// bundled asset (assets/robot-1024.png): a 1024x1024 PNG of a tiny robot
// buddy holding a cup of coffee, drawn for this competition. This program
// validates the bundled asset against the competition's gate (whole PNG,
// square, at most 1024x1024, at most 1 MiB) and then writes it out
// byte-for-byte, so every run produces identical output.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIM = 1024;
const OUT_DIR = "/output";
const OUT_PATH = join(OUT_DIR, "entry.png");

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// CRC-32 (IEEE 802.3) table, built once at startup.
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) {
    c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

interface PngInfo {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
}

// Parse and validate a PNG buffer. Throws on anything that is not a
// well-formed PNG whose IHDR we can read and whose chunks all check out.
function inspectPng(buf: Buffer): PngInfo {
  if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("asset is not a PNG (bad signature)");
  }
  if (buf.length < 33) {
    throw new Error("asset is too short to hold an IHDR chunk");
  }
  // First chunk must be IHDR, 13 bytes of data.
  const ihdrLength = buf.readUInt32BE(8);
  const ihdrType = buf.toString("ascii", 12, 16);
  if (ihdrType !== "IHDR" || ihdrLength !== 13) {
    throw new Error("asset has no leading IHDR chunk");
  }
  const ihdrData = buf.subarray(16, 29);
  if (crc32(Buffer.concat([Buffer.from("IHDR"), ihdrData])) !== buf.readUInt32BE(29)) {
    throw new Error("IHDR chunk CRC mismatch");
  }
  const width = ihdrData.readUInt32BE(0);
  const height = ihdrData.readUInt32BE(4);
  const bitDepth = ihdrData[8];
  const colorType = ihdrData[9];
  const compression = ihdrData[10];
  const filter = ihdrData[11];
  const interlace = ihdrData[12];
  if (compression !== 0 || filter !== 0 || interlace !== 0) {
    throw new Error("unsupported PNG: expected no compression/filter/interlace flags");
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`unsupported PNG: bit depth ${bitDepth}, color type ${colorType}`);
  }

  // Walk the remaining chunks, checking each CRC and finding IEND.
  let offset = 33;
  let sawIend = false;
  while (offset + 12 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString("ascii", offset + 4, offset + 8);
    if (offset + 12 + length > buf.length) {
      throw new Error(`truncated ${type} chunk`);
    }
    const data = buf.subarray(offset + 8, offset + 8 + length);
    const expected = buf.readUInt32BE(offset + 8 + length);
    if (crc32(Buffer.concat([Buffer.from(type), data])) !== expected) {
      throw new Error(`${type} chunk CRC mismatch`);
    }
    offset += 12 + length;
    if (type === "IEND") {
      sawIend = true;
      break;
    }
  }
  if (!sawIend) {
    throw new Error("asset has no IEND chunk");
  }
  if (offset !== buf.length) {
    throw new Error("trailing bytes after IEND");
  }
  return { width, height, bitDepth, colorType };
}

function sha256Hex(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const assetPath = join(here, "assets", "robot-1024.png");
  const asset = readFileSync(assetPath);

  if (asset.length > MAX_BYTES) {
    throw new Error(`asset is ${asset.length} bytes, over the 1 MiB cap`);
  }
  const info = inspectPng(asset);
  if (info.width !== info.height) {
    throw new Error(`asset is ${info.width}x${info.height}, not square`);
  }
  if (info.width > MAX_DIM || info.width === 0) {
    throw new Error(`asset is ${info.width}px wide, outside 1..${MAX_DIM}`);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_PATH, asset);

  // Verify the write landed intact: re-read the output and require it to
  // be byte-for-byte identical to the validated asset. A short or
  // corrupted write (full disk, interrupted flush) must fail loudly here
  // rather than leave a broken entry.png behind.
  const written = readFileSync(OUT_PATH);
  if (written.length !== asset.length) {
    throw new Error(
      `output truncated: wrote ${written.length} of ${asset.length} bytes to ${OUT_PATH}`,
    );
  }
  const assetDigest = sha256Hex(asset);
  const writtenDigest = sha256Hex(written);
  if (writtenDigest !== assetDigest) {
    throw new Error(
      `output corrupted: sha256 ${writtenDigest} does not match asset sha256 ${assetDigest}`,
    );
  }

  console.log(
    `wrote ${OUT_PATH}: ${info.width}x${info.height} PNG, ${asset.length} bytes, sha256 ${writtenDigest}`,
  );
}

main();
