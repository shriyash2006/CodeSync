import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Minimal PNG generator for Chrome extension icons (pure Node.js, zero dependencies)
function createPng(size, r, g, b) {
  const width = size;
  const height = size;

  // Raw RGBA pixel buffer
  const rowLength = width * 4 + 1; // 1 filter byte per scanline
  const buffer = Buffer.alloc(rowLength * height);

  const radius = width / 2;
  const centerX = width / 2;
  const centerY = width / 2;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowLength;
    buffer[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      const dx = x - centerX + 0.5;
      const dy = y - centerY + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Rounded squircle / icon design
      const inCircle = dist <= radius - 1;
      const isInnerSyncRing = dist >= radius * 0.45 && dist <= radius * 0.75;

      if (inCircle) {
        if (isInnerSyncRing) {
          // Bright accent (cyan/white)
          buffer[pixelOffset] = 255;
          buffer[pixelOffset + 1] = 255;
          buffer[pixelOffset + 2] = 255;
          buffer[pixelOffset + 3] = 255;
        } else {
          // Brand color: dark slate blue / emerald gradient
          buffer[pixelOffset] = r;
          buffer[pixelOffset + 1] = g;
          buffer[pixelOffset + 2] = b;
          buffer[pixelOffset + 3] = 255;
        }
      } else {
        // Transparent
        buffer[pixelOffset] = 0;
        buffer[pixelOffset + 1] = 0;
        buffer[pixelOffset + 2] = 0;
        buffer[pixelOffset + 3] = 0;
      }
    }
  }

  const deflated = zlib.deflateSync(buffer);

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth: 8
  ihdr[9] = 6; // Color type: RGBA
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  const ihdrChunk = createChunk('IHDR', ihdr);
  const idatChunk = createChunk('IDAT', deflated);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const length = data.length;
  const chunk = Buffer.alloc(12 + length);
  chunk.writeUInt32BE(length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);

  const crcData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = crc32(crcData);
  chunk.writeUInt32BE(crc, 8 + length);

  return chunk;
}

// Standard CRC32 table
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) {
      c = 0xedb88320 ^ (c >>> 1);
    } else {
      c = c >>> 1;
    }
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

const sizes = [16, 32, 48, 128];
for (const size of sizes) {
  const png = createPng(size, 16, 185, 129); // Modern Emerald Green #10b981
  fs.writeFileSync(path.join(__dirname, `icon${size}.png`), png);
  console.log(`Generated icon${size}.png`);
}

