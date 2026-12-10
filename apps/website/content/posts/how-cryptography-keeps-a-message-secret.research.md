# Research notes: How cryptography keeps a message secret

Each link below was fetched on Dec 10, 2026 and returned HTTP 200 with the title shown, except where noted. The last column says what the post cites it for.

| # | Source | Checked | What the post cites it for |
|---|---|---|---|
| 1 | NSA press release, Dec 2, 2026 | archived copy (web.archive.org, Dec 10, 2026); nsa.gov answers automated clients with 403 | advises NSS owners, operators and vendors to "immediately accelerate the transition to post-quantum cryptography"; "Adversaries are already collecting encrypted information to decrypt once the capabilities become available" |
| 2 | Anthropic and OpenAI joint statement, Dec 5, 2026 | page text | "while testing unreleased models, researchers at Anthropic and OpenAI separately found weaknesses in some of the cryptography that protects the internet"; "in the underlying mathematics"; "do not affect NIST's post-quantum standards"; "aren't an immediate threat to the public"; "not publishing our methods" |
| 3 | FIPS 203 (ML-KEM), Aug 13, 2024 | page text | ML-KEM; security related to Module Learning with Errors; believed secure against quantum adversaries |
| 4 | FIPS 204 (ML-DSA), Aug 13, 2024 | title | ML-DSA, the lattice signature standard |
| 5 | FIPS 205 (SLH-DSA), Aug 13, 2024 | title (first request 503, retry 200) | SLH-DSA, the stateless hash-based signature standard |
| 6 | NIST news, Apr 21, 2014 | page text | NIST removed Dual_EC_DRBG from SP 800-90A Rev. 1; commenters feared a weakness that would let attackers "figure out the secret cryptographic keys" |
| 7 | Shumow and Ferguson, CRYPTO 2007 rump session | PDF text | "If an attacker knows d such that d*P = Q … [they can] predict future outputs": secret knowledge of the parameters makes the output predictable |
| 8 | ProPublica with NYT and The Guardian, Sep 5, 2013 | page text | NSA memos "appear to confirm that the fatal weakness, discovered by two Microsoft cryptographers in 2007, was engineered by the agency": the "NSA controversy" |

Figure sources, linked in the figures' captions: RFC 8439 (ChaCha20), FIPS 197 (AES), RFC 7748 §6.1 (X25519 test keys) and RFC 5869 (HKDF).

## Worked examples

Every number in the text and the figures is checked by `src/features/terminal/charts/crypto/math.test.ts`:

- XOR: 1011 ⊕ 0110 = 1101; 1101 ⊕ 0110 = 1011; key 1101 fits 0000, key 0010 fits 1111.
- Clocks: 10 + 4 ≡ 2 (mod 12); 5 × 5 ≡ 2 (mod 23).
- RSA: 5 × 11 = 55; 4 × 10 = 40; 3 × 27 = 81 ≡ 1 (mod 40); 7³ ≡ 13 and 13²⁷ ≡ 7 (mod 55); 7⁴⁰ ≡ 1 (mod 55).
- Diffie–Hellman: 5⁶ ≡ 8, 5¹⁵ ≡ 19, 19⁶ ≡ 8¹⁵ ≡ 5⁹⁰ ≡ 2 (mod 23). 5 generates all 22 nonzero values.
- Curve: 5³ + 2·5 + 2 = 137 ≡ 1 ≡ 1² (mod 17); 2G = (6, 3), 3G = (10, 6); G has order 19 and the curve has 18 affine points. The ECDH figure's 3 × 7G = 7 × 3G = 21G = 2G.
- LWE: 2·3 + 1·5 + 1 = 12; 1·3 + 2·5 − 1 = 12 (mod 17).
- ML-DSA: Az − c(As) = Ay, checked on a small integer example.
- ChaCha20 against Node's `chacha20` and RFC 8439 §2.3.2; AES-128 against Node's `aes-128-ecb` and FIPS 197 C.1; the fingerprint, HKDF keys and Lamport hashes against Node's SHA-256 and HKDF.

## Changes from the submitted draft

- "independently found weaknesses in some of the mathematics protecting deployed systems" now reads "while testing unreleased models, had separately found weaknesses in the mathematics underneath some of the cryptography that protects the internet", the statement's own words.
- "The disclosures leave the practical cost of recovering a real P-256 private key unestablished" now reads "Neither statement names the affected systems, so the practical cost of recovering, say, a real P-256 private key remains unestablished". Neither source mentions P-256 or elliptic curves.
- "operators of US national security systems" now reads "owners and operators", as the NSA release does.
- Harvest now, decrypt later gains the NSA's statement that adversaries are already collecting encrypted traffic, cited to the release.
- The Dual_EC_DRBG sentence gains sources 7 and 8: NIST's notice alone doesn't say the output was predictable from the parameters, nor mention the NSA.
- Inline link pairs became numbered citations with a Sources list, as the site's posts cite.
- The ASCII diagrams became 15 figures, and 7 figures were added: every message that fits 1101, AES diffusion, powers of 5 mod 23, the real curve, the security-bits bars, the 2D lattice and ML-KEM's rounding.
- Small wording only otherwise, such as "phone able to open", "adds a small error" and "do the same recognizable job".
