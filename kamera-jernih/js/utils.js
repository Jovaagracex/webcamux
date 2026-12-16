// ==================== FUNGSI BANTU ====================

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

export function formatTs(ts) {
  return new Date(ts).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Convert Blob ke Uint8Array
export function blobToBytes(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(new Uint8Array(r.result));
    r.readAsArrayBuffer(blob);
  });
}

// Data URL ke Blob
export function dataURLToBlob(url) {
  const arr = url.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8 = new Uint8Array(n);
  while (n--) u8[n] = bstr.charCodeAt(n);
  return new Blob([u8], { type: mime });
}

// Unduh blob sebagai file
export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// CRC32 untuk pembuatan ZIP
export function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (0xEDB88320 & (-(crc & 1) | 0));
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Buat ZIP sederhana (metode stored, tanpa kompresi)
export async function buildZip(entries) {
  const files = [];
  let offset = 0;
  const central = [];

  for (const e of entries) {
    const nameBytes = new TextEncoder().encode(e.name);
    const lfh = new Uint8Array(30 + nameBytes.length);
    let k = 0;
    const wr = (v, n) => {
      for (let i = 0; i < n; i++) lfh[k++] = (v >>> (8 * i)) & 0xff;
    };
    wr(0x04034b50, 4);
    wr(20, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0x2A21, 2);
    wr(0x5A41, 2);
    const crc = crc32(e.data);
    wr(crc, 4);
    wr(e.data.length, 4);
    wr(nameBytes.length, 2);
    wr(0, 2);
    files.push(lfh.buffer);
    files.push(nameBytes.buffer);
    files.push(e.data.buffer);
    central.push({ nameBytes, data: e.data, crc, offset });
    offset += 30 + nameBytes.length + e.data.length;
  }

  const cdbuf = [];
  let coff = offset;
  for (const c of central) {
    const cd = new Uint8Array(46 + c.nameBytes.length);
    let k = 0;
    const wr = (v, n) => {
      for (let i = 0; i < n; i++) cd[k++] = (v >>> (8 * i)) & 0xff;
    };
    wr(0x02014b50, 4);
    wr(0x031e, 2);
    wr(20, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0x2A21, 2);
    wr(0x5A41, 2);
    wr(c.crc, 4);
    wr(c.data.length, 4);
    wr(c.nameBytes.length, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0, 2);
    wr(0x20, 4);
    wr(c.offset, 4);
    cd.set(c.nameBytes, 46);
    cdbuf.push(cd.buffer);
    coff += 46 + c.nameBytes.length;
  }

  const eocd = new Uint8Array(22);
  let k = 0;
  const wr = (v, n) => {
    for (let i = 0; i < n; i++) eocd[k++] = (v >>> (8 * i)) & 0xff;
  };
  wr(0x06054b50, 4);
  wr(0, 2);
  wr(0, 2);
  wr(central.length, 2);
  wr(central.length, 2);
  wr(coff, 4);
  wr(central.reduce((a, c) => a + 46 + c.nameBytes.length, 0), 4);
  wr(0, 2);

  files.push(...cdbuf, eocd.buffer);

  let total = 0;
  files.forEach((f) => (total += f.byteLength));
  const out = new Uint8Array(total);
  let o = 0;
  files.forEach((f) => {
    out.set(new Uint8Array(f), o);
    o += f.byteLength;
  });
  return out;
}
