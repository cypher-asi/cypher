/*
 * The arithmetic behind the cryptography explainer's figures. Every number a
 * figure shows is computed here, never typed in by hand, and crypto.test.ts
 * checks these functions against the worked examples and Node's own crypto.
 * Toy sizes only: none of this is constant-time or fit for real keys.
 */

/** `base^exp mod m` by square-and-multiply; exact while m² stays below 2^53. */
export function modPow(base: number, exp: number, m: number): number {
  let result = 1 % m;
  let b = ((base % m) + m) % m;
  for (let e = exp; e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) result = (result * b) % m;
    b = (b * b) % m;
  }
  return result;
}

/** `n mod m`, always in 0..m-1. */
export const mod = (n: number, m: number): number => ((n % m) + m) % m;

/** The inverse of `a` modulo a prime `p`. */
export const modInverse = (a: number, p: number): number => modPow(a, p - 2, p);

/* Elliptic curves y² = x³ + ax + b. */

export interface Curve {
  a: number;
  b: number;
  p: number;
}

/** A point on a curve; `null` is the point at infinity, the group's zero. */
export type Point = readonly [number, number] | null;

/** The article's toy curve: y² ≡ x³ + 2x + 2 (mod 17), with G = (5, 1). */
export const TOY_CURVE: Curve = { a: 2, b: 2, p: 17 };
export const TOY_G: Point = [5, 1];

/** Every affine point of a curve over the integers mod p, by x then y. */
export function curvePoints({ a, b, p }: Curve): [number, number][] {
  const points: [number, number][] = [];
  for (let x = 0; x < p; x++) {
    for (let y = 0; y < p; y++) {
      if (mod(y * y - (x * x * x + a * x + b), p) === 0) points.push([x, y]);
    }
  }
  return points;
}

/** P + Q on a curve mod p: the chord rule, or the tangent when P = Q. */
export function ecAdd(P: Point, Q: Point, { a, p }: Curve): Point {
  if (P === null) return Q;
  if (Q === null) return P;
  const [x1, y1] = P;
  const [x2, y2] = Q;
  if (x1 === x2 && mod(y1 + y2, p) === 0) return null;
  const slope =
    x1 === x2 && y1 === y2
      ? mod((3 * x1 * x1 + a) * modInverse(mod(2 * y1, p), p), p)
      : mod((y2 - y1) * modInverse(mod(x2 - x1, p), p), p);
  const x3 = mod(slope * slope - x1 - x2, p);
  return [x3, mod(slope * (x1 - x3) - y1, p)];
}

/** kG by double-and-add. */
export function ecMul(k: number, G: Point, curve: Curve): Point {
  let result: Point = null;
  let addend = G;
  for (let n = k; n > 0; n >>= 1) {
    if (n & 1) result = ecAdd(result, addend, curve);
    addend = ecAdd(addend, addend, curve);
  }
  return result;
}

/** G, 2G, 3G, … up to the multiple that reaches the point at infinity (not included). */
export function multiples(G: Point, curve: Curve): [number, number][] {
  const out: [number, number][] = [];
  for (let P = G; P !== null; P = ecAdd(P, G, curve)) out.push(P as [number, number]);
  return out;
}

/** The same chord-and-tangent rule on the curve over the real numbers. */
export function realAdd(P: readonly [number, number], Q: readonly [number, number], a: number): [number, number] {
  const [x1, y1] = P;
  const [x2, y2] = Q;
  const same = x1 === x2 && y1 === y2;
  const slope = same ? (3 * x1 * x1 + a) / (2 * y1) : (y2 - y1) / (x2 - x1);
  const x3 = slope * slope - x1 - x2;
  return [x3, slope * (x1 - x3) - y1];
}

/* ChaCha20 (RFC 8439). */

const rotl32 = (v: number, n: number): number => ((v << n) | (v >>> (32 - n))) >>> 0;

/** The ChaCha20 constants, "expand 32-byte k" read as four little-endian words. */
export const CHACHA_CONSTANTS = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574] as const;

const words = (bytes: Uint8Array): number[] =>
  Array.from({ length: bytes.length / 4 }, (_, i) => new DataView(bytes.buffer, bytes.byteOffset).getUint32(i * 4, true));

/** The 16-word starting state: constants, key, counter and nonce. */
export function chachaState(key: Uint8Array, counter: number, nonce: Uint8Array): Uint32Array {
  return Uint32Array.from([...CHACHA_CONSTANTS, ...words(key), counter >>> 0, ...words(nonce)]);
}

function quarterRound(s: Uint32Array, a: number, b: number, c: number, d: number): void {
  s[a] += s[b];
  s[d] = rotl32(s[d] ^ s[a], 16);
  s[c] += s[d];
  s[b] = rotl32(s[b] ^ s[c], 12);
  s[a] += s[b];
  s[d] = rotl32(s[d] ^ s[a], 8);
  s[c] += s[d];
  s[b] = rotl32(s[b] ^ s[c], 7);
}

/** One 64-byte keystream block: 20 rounds of add, rotate and XOR, plus the starting state. */
export function chachaBlock(key: Uint8Array, counter: number, nonce: Uint8Array): Uint8Array {
  const start = chachaState(key, counter, nonce);
  const s = Uint32Array.from(start);
  for (let round = 0; round < 10; round++) {
    quarterRound(s, 0, 4, 8, 12);
    quarterRound(s, 1, 5, 9, 13);
    quarterRound(s, 2, 6, 10, 14);
    quarterRound(s, 3, 7, 11, 15);
    quarterRound(s, 0, 5, 10, 15);
    quarterRound(s, 1, 6, 11, 12);
    quarterRound(s, 2, 7, 8, 13);
    quarterRound(s, 3, 4, 9, 14);
  }
  const out = new Uint8Array(64);
  const view = new DataView(out.buffer);
  s.forEach((word, i) => view.setUint32(i * 4, (word + start[i]) >>> 0, true));
  return out;
}

/* AES-128 (FIPS 197), kept round by round so a figure can show diffusion. */

const xtime = (b: number): number => ((b << 1) ^ (b & 0x80 ? 0x1b : 0)) & 0xff;
const rotl8 = (b: number, n: number): number => ((b << n) | (b >> (8 - n))) & 0xff;

/** The S-box, built from inverses in GF(2^8) and the affine map rather than copied in. */
const SBOX: Uint8Array = (() => {
  const box = new Uint8Array(256);
  let p = 1;
  let q = 1;
  do {
    p = p ^ xtime(p);
    q ^= q << 1;
    q ^= q << 2;
    q ^= q << 4;
    q &= 0xff;
    if (q & 0x80) q ^= 0x09;
    box[p] = q ^ rotl8(q, 1) ^ rotl8(q, 2) ^ rotl8(q, 3) ^ rotl8(q, 4) ^ 0x63;
  } while (p !== 1);
  box[0] = 0x63;
  return box;
})();

function expandKey(key: Uint8Array): Uint8Array {
  const w = new Uint8Array(176);
  w.set(key);
  let rcon = 1;
  for (let i = 16; i < 176; i += 4) {
    let t = [w[i - 4], w[i - 3], w[i - 2], w[i - 1]];
    if (i % 16 === 0) {
      t = [SBOX[t[1]] ^ rcon, SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]];
      rcon = xtime(rcon);
    }
    for (let j = 0; j < 4; j++) w[i + j] = w[i - 16 + j] ^ t[j];
  }
  return w;
}

function mixColumn(s: Uint8Array, c: number): void {
  const [a0, a1, a2, a3] = [s[4 * c], s[4 * c + 1], s[4 * c + 2], s[4 * c + 3]];
  const all = a0 ^ a1 ^ a2 ^ a3;
  s[4 * c] ^= all ^ xtime(a0 ^ a1);
  s[4 * c + 1] ^= all ^ xtime(a1 ^ a2);
  s[4 * c + 2] ^= all ^ xtime(a2 ^ a3);
  s[4 * c + 3] ^= all ^ xtime(a3 ^ a0);
}

/**
 * The AES-128 state after each round, 0 (the first AddRoundKey) to 10 (the
 * ciphertext). Bytes are in FIPS 197 order: byte i sits in row i % 4, column ⌊i/4⌋.
 */
export function aesRounds(key: Uint8Array, block: Uint8Array): Uint8Array[] {
  const w = expandKey(key);
  const s = Uint8Array.from(block, (b, i) => b ^ w[i]);
  const states = [Uint8Array.from(s)];
  for (let round = 1; round <= 10; round++) {
    const shifted = Uint8Array.from(s, (_, i) => SBOX[s[(i + 4 * (i % 4)) % 16]]);
    s.set(shifted);
    if (round < 10) for (let c = 0; c < 4; c++) mixColumn(s, c);
    for (let i = 0; i < 16; i++) s[i] ^= w[16 * round + i];
    states.push(Uint8Array.from(s));
  }
  return states;
}

/* Small helpers for showing bytes. */

export const hex = (bytes: ArrayLike<number>): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export const fromHex = (text: string): Uint8Array =>
  Uint8Array.from(text.match(/../g) ?? [], (pair) => parseInt(pair, 16));

export const ascii = (text: string): Uint8Array => Uint8Array.from(text, (c) => c.charCodeAt(0));
