import { createCipheriv, createHash, hkdfSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  AES_BLOCK,
  AES_CHANGED,
  AES_KEY,
  CHACHA_COUNTER,
  CHACHA_KEY,
  CHACHA_NONCE,
  FINGERPRINT,
  LAMPORT,
  TRAFFIC_KEYS,
  X25519_ALICE_PUBLIC,
  X25519_SHARED,
} from './data';
import {
  aesRounds,
  ascii,
  chachaBlock,
  curvePoints,
  ecAdd,
  ecMul,
  fromHex,
  hex,
  modInverse,
  modPow,
  multiples,
  realAdd,
  TOY_CURVE,
  TOY_G,
} from './math';

const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

describe('the worked examples', () => {
  it('XOR: 1011 ⊕ 0110 = 1101, and back', () => {
    expect((0b1011 ^ 0b0110).toString(2)).toBe('1101');
    expect((0b1101 ^ 0b0110).toString(2)).toBe('1011');
    expect(0b1101 ^ 0b1101).toBe(0b0000);
    expect((0b1101 ^ 0b0010).toString(2)).toBe('1111');
  });

  it('RSA with 5 and 11: 7 → 13 → 7', () => {
    expect((5 - 1) * (11 - 1)).toBe(40);
    expect((3 * 27) % 40).toBe(1);
    expect(modPow(7, 3, 55)).toBe(13);
    expect(modPow(13, 27, 55)).toBe(7);
    expect(modPow(7, 40, 55)).toBe(1);
    expect(modPow(7, 81, 55)).toBe(7);
  });

  it('clock arithmetic: 10 + 4 ≡ 2 (mod 12), 5 × 5 ≡ 2 (mod 23)', () => {
    expect((10 + 4) % 12).toBe(2);
    expect((5 * 5) % 23).toBe(2);
  });

  it('Diffie–Hellman mod 23 from 5: 8, 19, then 2 on both sides', () => {
    expect(modPow(5, 6, 23)).toBe(8);
    expect(modPow(5, 15, 23)).toBe(19);
    expect(modPow(19, 6, 23)).toBe(2);
    expect(modPow(8, 15, 23)).toBe(2);
    expect(modPow(5, 90, 23)).toBe(2);
    const powers = Array.from({ length: 22 }, (_, i) => modPow(5, i + 1, 23));
    expect(new Set(powers).size).toBe(22);
  });

  it('the toy curve: G = (5,1) fits, 2G = (6,3), 3G = (10,6), and G has order 19', () => {
    expect((5 ** 3 + 2 * 5 + 2) % 17).toBe(1);
    expect(5 ** 3 + 2 * 5 + 2).toBe(137);
    expect(ecAdd(TOY_G, TOY_G, TOY_CURVE)).toEqual([6, 3]);
    expect(ecMul(3, TOY_G, TOY_CURVE)).toEqual([10, 6]);
    expect(ecMul(19, TOY_G, TOY_CURVE)).toBeNull();
    expect(multiples(TOY_G, TOY_CURVE)).toHaveLength(18);
    expect(curvePoints(TOY_CURVE)).toHaveLength(18);
    expect(ecMul(21, TOY_G, TOY_CURVE)).toEqual(ecMul(2, TOY_G, TOY_CURVE));
    expect(ecMul(3, ecMul(7, TOY_G, TOY_CURVE), TOY_CURVE)).toEqual(ecMul(7, ecMul(3, TOY_G, TOY_CURVE), TOY_CURVE));
  });

  it('the real curve: chord and tangent land back on y² = x³ + 2x + 2', () => {
    const y = (x: number) => Math.sqrt(x ** 3 + 2 * x + 2);
    const on = ([x, yy]: [number, number]) => Math.abs(yy * yy - (x ** 3 + 2 * x + 2)) < 1e-9;
    expect(on(realAdd([-0.5, y(-0.5)], [1, y(1)], 2))).toBe(true);
    expect(on(realAdd([0, y(0)], [0, y(0)], 2))).toBe(true);
  });

  it('LWE rows mod 17 publish 12 and 12', () => {
    expect((2 * 3 + 1 * 5 + 1) % 17).toBe(12);
    expect((1 * 3 + 2 * 5 - 1) % 17).toBe(12);
  });

  it('the ML-DSA cancellation: Az − c(As) = Ay', () => {
    const A = [
      [3, 1],
      [4, 2],
    ];
    const mul = (v: number[]) => A.map((row) => row[0] * v[0] + row[1] * v[1]);
    const [s, y, c] = [[1, -1], [5, 2], 3];
    const z = y.map((yi, i) => yi + c * s[i]);
    const As = mul(s);
    expect(mul(z).map((v, i) => v - c * As[i])).toEqual(mul(y));
  });

  it('modInverse inverts mod a prime', () => {
    for (let a = 1; a < 17; a++) expect((a * modInverse(a, 17)) % 17).toBe(1);
  });
});

describe('ChaCha20 and AES against Node', () => {
  it('chachaBlock matches the RFC 8439 §2.3.2 block and Node’s chacha20', () => {
    const key = fromHex(CHACHA_KEY);
    expect(hex(chachaBlock(key, 1, fromHex('000000090000004a00000000'))).slice(0, 32)).toBe(
      '10f1e7e4d13b5915500fdd1fa32071c4',
    );
    const nonce = fromHex(CHACHA_NONCE);
    const iv = new Uint8Array(16);
    new DataView(iv.buffer).setUint32(0, CHACHA_COUNTER, true);
    iv.set(nonce, 4);
    const node = createCipheriv('chacha20', key, iv).update(new Uint8Array(64));
    expect(hex(chachaBlock(key, CHACHA_COUNTER, nonce))).toBe(hex(node));
  });

  it('aesRounds ends at the FIPS 197 C.1 ciphertext and at Node’s aes-128-ecb', () => {
    const key = fromHex(AES_KEY);
    const fips = aesRounds(key, fromHex('00112233445566778899aabbccddeeff'));
    expect(hex(fips[10])).toBe('69c4e0d86a7b0430d8cdb78070b4c55a');
    const cipher = createCipheriv('aes-128-ecb', key, null).setAutoPadding(false);
    expect(hex(aesRounds(key, ascii(AES_BLOCK))[10])).toBe(hex(cipher.update(ascii(AES_BLOCK))));
  });

  it('one flipped bit reaches one column after round 1 and the whole block after round 2', () => {
    const key = fromHex(AES_KEY);
    const [a, b] = [aesRounds(key, ascii(AES_BLOCK)), aesRounds(key, ascii(AES_CHANGED))];
    const changed = (r: number) => a[r].filter((byte, i) => byte !== b[r][i]).length;
    expect(changed(0)).toBe(1);
    expect(changed(1)).toBe(4);
    expect(changed(2)).toBe(16);
  });
});

describe('the fixed byte strings', () => {
  it('fingerprint and traffic keys are SHA-256 and HKDF of the RFC 7748 values', () => {
    expect(sha256(fromHex(X25519_ALICE_PUBLIC))).toBe(FINGERPRINT);
    for (const { label, key } of TRAFFIC_KEYS) {
      expect(hex(new Uint8Array(hkdfSync('sha256', fromHex(X25519_SHARED), new Uint8Array(), label, 32)))).toBe(key);
    }
  });

  it('each Lamport public value is the hash of its secret', () => {
    LAMPORT.forEach(({ secret, hash }, n) => {
      expect(sha256(ascii(`lamport secret ${n}`))).toBe(secret);
      expect(sha256(fromHex(secret))).toBe(hash);
    });
  });
});
