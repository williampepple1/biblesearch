import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "icons");

const COVER = [0x14, 0x24, 0x1f, 255];
const GOLD = [0xe4, 0xc0, 0x4a, 255];
const PAPER = [0xf7, 0xf8, 0xf5, 255];
const INK = [0x17, 0x21, 0x1c, 255];

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(size, pixels) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function setPixel(pixels, size, x, y, color) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const index = (y * size + x) * 4;
  pixels[index] = color[0];
  pixels[index + 1] = color[1];
  pixels[index + 2] = color[2];
  pixels[index + 3] = color[3];
}

function fillRect(pixels, size, x, y, w, h, color) {
  for (let py = y; py < y + h; py += 1) {
    for (let px = x; px < x + w; px += 1) {
      setPixel(pixels, size, px, py, color);
    }
  }
}

function drawIcon(size, maskable) {
  const pixels = Buffer.alloc(size * size * 4);
  fillRect(pixels, size, 0, 0, size, size, COVER);

  const inset = Math.round(size * (maskable ? 0.22 : 0.16));
  const bookTop = inset;
  const bookHeight = size - inset * 2;
  const bookLeft = inset;
  const bookWidth = size - inset * 2;
  const spine = Math.max(2, Math.round(size * 0.035));
  const pageWidth = Math.floor((bookWidth - spine) / 2);

  fillRect(pixels, size, bookLeft, bookTop, pageWidth, bookHeight, PAPER);
  fillRect(
    pixels,
    size,
    bookLeft + pageWidth + spine,
    bookTop,
    pageWidth,
    bookHeight,
    PAPER,
  );
  fillRect(
    pixels,
    size,
    bookLeft + pageWidth,
    bookTop,
    spine,
    bookHeight,
    GOLD,
  );

  const lineInset = Math.round(pageWidth * 0.18);
  const lineHeight = Math.max(2, Math.round(size * 0.018));
  const lineGap = Math.round(bookHeight * 0.12);
  const firstLine = bookTop + Math.round(bookHeight * 0.22);

  for (let i = 0; i < 4; i += 1) {
    const y = firstLine + i * lineGap;
    fillRect(
      pixels,
      size,
      bookLeft + lineInset,
      y,
      pageWidth - lineInset * 2,
      lineHeight,
      INK,
    );
    fillRect(
      pixels,
      size,
      bookLeft + pageWidth + spine + lineInset,
      y,
      pageWidth - lineInset * 2,
      lineHeight,
      INK,
    );
  }

  return encodePng(size, pixels);
}

mkdirSync(outDir, { recursive: true });

const files = [
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-512-maskable.png", 512, true],
  ["apple-touch-icon.png", 180, false],
];

for (const [name, size, maskable] of files) {
  writeFileSync(path.join(outDir, name), drawIcon(size, maskable));
}

console.log(`Wrote PWA icons to ${outDir}`);
