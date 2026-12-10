/*
 * Byte strings the explainer's figures show that need a hash function, fixed
 * here because browsers only hash asynchronously. crypto.test.ts recomputes
 * every one with Node's crypto, so none can drift from what it claims to be.
 */

/** RFC 7748 §6.1: Alice's X25519 public key, and the secret she and Bob share. */
export const X25519_ALICE_PUBLIC = '8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a';
export const X25519_SHARED = '4a5d9d5ba4ce2de1728e3bf480350f25e07e21c947d19e3376f09b3c1e161742';

/** SHA-256 of X25519_ALICE_PUBLIC: the fingerprint two people would compare. */
export const FINGERPRINT = '300c9c9603b92a4b39ed3958bf9240114804db4fd373012c0ca47432d63425ae';

/** HKDF-SHA256 of X25519_SHARED with an empty salt, 32 bytes for each label. */
export const TRAFFIC_KEYS = [
  { label: 'Alice to Bob', key: 'ebc98d3d10432aec017fa08fc2100ee93ef249f8ca6635e3bd6569aa6fb36a67' },
  { label: 'Bob to Alice', key: 'a187bf5005903e5b1b59498cf8cc53c6ec7f90618b31773f84ca91bd9804edcf' },
] as const;

/** A Lamport key for one bit: each secret is SHA-256 of "lamport secret n", each public value SHA-256 of the secret. */
export const LAMPORT = [
  {
    secret: '018b0d0d52ddf252452ea8148a632650874c3e51ad5fccdb25b71b763e22cc6f',
    hash: '1dbd5e8d749dddbc2398df727f0d13298a18c169ab5efb1634abe3b44f3eeebe',
  },
  {
    secret: '2e5b5eff5a35459224a7b7dcdcebadfaad5630806a22d40a9bfd587df8995acd',
    hash: '7d7da6f6078a810cde075f79bedde6664a203c122469b88b42796eed9fbe3488',
  },
] as const;

/** RFC 8439 §2.4.2's key and nonce, with the block counter at 1. */
export const CHACHA_KEY = '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f';
export const CHACHA_NONCE = '000000000000004a00000000';
export const CHACHA_COUNTER = 1;
/** Alice's message in the ChaCha20 figure; any short text would do. */
export const CHACHA_MESSAGE = 'Meet at nine.';

/** FIPS 197 Appendix C.1's key, and two blocks that differ in one bit of their first byte ("T" against "t"). */
export const AES_KEY = '000102030405060708090a0b0c0d0e0f';
export const AES_BLOCK = 'The source is R.';
export const AES_CHANGED = 'the source is R.';
