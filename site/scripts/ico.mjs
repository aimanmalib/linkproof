// ICO container holding one PNG image (PNG-in-ICO: valid since Windows Vista, read by every current browser).
// Used by scripts/gambar.mjs for public/favicon.ico.
export function pngToIco(png, px) {
  if (px < 1 || px > 256) throw new RangeError(`icon size ${px} is outside 1–256`);
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); // reserved
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(px === 256 ? 0 : px, 6); // width (0 = 256)
  head.writeUInt8(px === 256 ? 0 : px, 7); // height
  head.writeUInt16LE(1, 10); // colour planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14); // image size
  head.writeUInt32LE(22, 18); // image offset
  return Buffer.concat([head, png]);
}
