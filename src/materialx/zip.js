// Minimal zip support: writing (stored, uncompressed) and reading (stored or deflated, via DecompressionStream).

const CRC_TABLE = (() =>
{
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; ++n)
    {
        let c = n;
        for (let k = 0; k < 8; ++k) c = (c & 1) ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
    }
    return t;
})();

function crc32(bytes)
{
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; ++i) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
}

// files: [{ path, data: Uint8Array | string | Blob }] -> Blob (application/zip)
export async function writeZip(files)
{
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    for (const f of files)
    {
        let data = f.data;
        if (typeof data === 'string') data = enc.encode(data);
        else if (data instanceof Blob) data = new Uint8Array(await data.arrayBuffer());
        const name = enc.encode(f.path);
        const crc = crc32(data);
        const lh = new DataView(new ArrayBuffer(30));
        lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
        lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
        lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
        parts.push(lh.buffer, name, data);
        const ch = new DataView(new ArrayBuffer(46));
        ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
        ch.setUint16(10, 0, true); ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
        ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
        ch.setUint32(42, offset, true);
        central.push(ch.buffer, name);
        offset += 30 + name.length + data.length;
    }
    const cdSize = central.reduce((s, b) => s + (b.byteLength ?? b.length), 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}

// Read a zip archive: returns [{ path, blob }] for its files
export async function readZip(blob)
{
    const buf = new Uint8Array(await blob.arrayBuffer());
    const dv = new DataView(buf.buffer);
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); --i)
        if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Not a zip archive');
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    const out = [];
    for (let k = 0; k < count; ++k)
    {
        if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('Corrupt zip central directory');
        const method = dv.getUint16(p + 10, true);
        const csize = dv.getUint32(p + 20, true);
        const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
        const lho = dv.getUint32(p + 42, true);
        const path = dec.decode(buf.subarray(p + 46, p + 46 + nlen));
        p += 46 + nlen + xlen + clen;
        if (path.endsWith('/')) continue;
        const lnlen = dv.getUint16(lho + 26, true), lxlen = dv.getUint16(lho + 28, true);
        const start = lho + 30 + lnlen + lxlen;
        const raw = buf.subarray(start, start + csize);
        let data;
        if (method === 0) data = new Blob([raw]);
        else if (method === 8)
        {
            const ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
            data = await new Response(ds).blob();
        }
        else { console.warn(`zip entry ${path}: unsupported compression method ${method}`); continue; }
        out.push({ path, blob: data });
    }
    return out;
}
