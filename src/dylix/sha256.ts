/* A streaming SHA-256, so a big game file can be checked piece by piece
   with a real progress bar, without loading it all into memory. */

const K = new Uint32Array(64);
const START = new Uint32Array(8);
{
  // The constants come from the square and cube roots of the first primes.
  let found = 0;
  for (let n = 2; found < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    if (!prime) continue;
    const part = (x: number) => ((x - Math.floor(x)) * 4294967296) >>> 0;
    if (found < 8) START[found] = part(Math.sqrt(n));
    K[found++] = part(Math.cbrt(n));
  }
}

export class Sha256 {
  private h = START.slice();
  private w = new Uint32Array(64);
  private rest = new Uint8Array(64);
  private used = 0;
  private total = 0;

  private block(b: Uint8Array, at: number) {
    const { w, h } = this;
    for (let i = 0; i < 16; i++, at += 4) w[i] = (b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3];
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15], y = w[i - 2];
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[i] = w[i - 16] + s0 + w[i - 7] + s1;
    }
    let a = h[0], c1 = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], k = h[7];
    for (let i = 0; i < 64; i++) {
      const s1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const t1 = (k + s1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const s0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const t2 = (s0 + ((a & c1) ^ (a & c) ^ (c1 & c))) | 0;
      k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = c1; c1 = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += c1; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += k;
  }

  update(data: Uint8Array): void {
    this.total += data.length;
    let at = 0;
    if (this.used) {
      const take = Math.min(64 - this.used, data.length);
      this.rest.set(data.subarray(0, take), this.used);
      this.used += take;
      at = take;
      if (this.used < 64) return;
      this.block(this.rest, 0);
      this.used = 0;
    }
    for (; at + 64 <= data.length; at += 64) this.block(data, at);
    this.rest.set(data.subarray(at));
    this.used = data.length - at;
  }

  finish(): string {
    const end = new Uint8Array(this.used < 56 ? 64 : 128);
    end.set(this.rest.subarray(0, this.used));
    end[this.used] = 0x80;
    const view = new DataView(end.buffer);
    view.setUint32(end.length - 8, Math.floor(this.total / 536870912));
    view.setUint32(end.length - 4, (this.total * 8) >>> 0);
    for (let at = 0; at < end.length; at += 64) this.block(end, at);
    return Array.from(this.h, (n) => n.toString(16).padStart(8, '0')).join('');
  }
}

export async function hashBlob(blob: Blob, onProgress: (part: number) => void): Promise<string> {
  const sha = new Sha256();
  const step = 4 * 1024 * 1024;
  for (let at = 0; at < blob.size; at += step) {
    sha.update(new Uint8Array(await blob.slice(at, at + step).arrayBuffer()));
    onProgress(Math.min(1, (at + step) / blob.size));
    await new Promise((resolve) => setTimeout(resolve)); // let the screen redraw
  }
  return sha.finish();
}
