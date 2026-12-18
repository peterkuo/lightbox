import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length),input,number(crc32(input))]);
}
mkdirSync('icons',{recursive:true});
for (const n of [180,192,512]) {
  const data = Buffer.alloc((n*3+1)*n);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    // Supersample the same three sheets used in the header.
    const rgb = [0,0,0];
    for (const a of [.25,.75]) for (const b of [.25,.75]) {
      const u = Math.abs((x+a)/n - .5);
      const v = (y+b)/n;
      let color = [53,54,50];
      for (const center of [.625,.51,.395]) {
        const d = u * .54 + Math.abs(v-center);
        if (d < .19) color = d > .162 ? [53,54,50] :
          center === .395 ? [255,205,104] : [248,247,239];
      }
      rgb.forEach((_,i) => rgb[i] += color[i] / 4);
    }
    data.set(rgb, y*(n*3+1)+1+x*3);
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([number(n),number(n),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-'+n+'.png',png);
}
