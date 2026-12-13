# Source ledger · How cryptography keeps a message secret

## Decisions

Adapt the [full Cypher Research article](../../../../apps/website/content/posts/how-cryptography-keeps-a-message-secret.md) as checked at `8b29eb5c`, dated 6 December 2026, post `d103fa45-82dc-424b-ad5f-1dfe4b9b8703` per the [media README](../../README.md). Neither the `.research.md` notes nor the earlier film is the script source. The date-sensitive statements below are attributed reporting from the article, not independently confirmed findings. Keep their dates, scope and qualifications together.

Each number indexes both [spoken copy](narration.md) and [direction](scenes.md). Lines are inclusive, including separators. Figure names are the article's literal chart fences. Implementation names below resolve inside [charts/crypto](../../../../apps/website/src/features/terminal/charts/crypto); use `.tsx` for the named figure modules. Use `data.ts` for full byte strings, `math.ts` for generated states and points, `math.test.ts` for example checks. Prefixes on film are crops, never verification rules.

| Article lines | Scene IDs | Figure / module | Content carried through |
|---|---|---|---|
| 1–21 | 01 | `delivery-timeline` / messaging | Title on direction sheet; confidential source, offline delivery, server’s view, four properties, long-term change in difficulty. |
| 22–29 | 02 | `xor` / symmetric | Bit definition, both truth cases, encrypt column by column. |
| 30–37 | 02–05 | `xor-candidates` / symmetric | Involution, extreme messages, 16 unique keys, assumptions, unchanged odds, unlimited computation, gigabyte delivery. |
| 38–45 | 05–07 | `chacha20` / symmetric | Short shared key tradeoff, nonce vs counter, grid, operations and feed-forward, test bytes and recovery. |
| 46–51 | 08 | `aes-diffusion` / symmetric | Two one-bit-different blocks, rounds, inversion, byte and bit counts. |
| 52–55 | 09 | — | Tag before acceptance, two named schemes, remaining shared-key question. |
| 56–65 | 10 | `kem` / messaging | Offline public/private roles, encapsulate, derive, bulk content vs package, morning recovery. |
| 66–75 | 11, 34 | `signature` / messaging | Substitution, signed phone authorization, verification against previously trusted identity. |
| 76–85 | 12–13 | `fingerprint-hkdf` / messaging | In-person trust, fixed digest and matching difficulty, HKDF direction labels, 32-byte root, key vs seed. |
| 86–89 | 13 | — | Separate mathematical structures from jobs; teaching scale. |
| 90–105 | 14–16 | `rsa` / numbers | Both clocks, factors, count, inverse powers, 7 to 13 and back, Euler condition, real sizes, encodings and factoring risk. |
| 106–115 | 17–18 | `diffie-hellman` / numbers | Public setup, private exponents, sent powers, both routes to 2 through exponent 90. |
| 116–121 | 18 | `dh-powers` / numbers | Recover 6 by walking powers; distinguish shared-result problem and classical assumption. |
| 122–137 | 19–20 | `ec-real` / curves | Equation, G check, chord, reflection, tangent, algebra of third intersection. |
| 138–145 | 20–22 | `ec-finite` / curves | Residues, doubles, additions, finite points, inverse, order, efficient 13G, reverse problem. |
| 146–153 | 23 | `ecdh` / curves | Private 3 and 7, public points, common 21G, X25519 distinction. |
| 154–157 | 24 | — | Simplified EdDSA commitment, challenge inputs, modular response, distributive verification, edit, Ed25519 vs ECDSA. |
| 158–163 | 22, 25 | `security-bits` / numbers | Coordinate prime vs base order and identity, two toy sizes, generic P-256 scale vs uniform symmetric search. |
| 164–165 | 25 | — | Decision problems vs one-curve shortcut. |
| 166–173 | 26 | `lwe` / lattice | Exact solution, published noisy rows, ambiguity and toy guessing. |
| 174–179 | 26–27 | `lattice` / lattice | High-dimensional hardness qualification, integer combinations, noisy point and nearest neighbor analogy. |
| 180–185 | 28 | `mlkem-decode` / lattice | Structured KEM, private cancellation, residual error, circular decoding distances. |
| 186–193 | 29 | — | ML-DSA simplified identity and matrix example, essential safeguards, ordinary hardware vs quantum threat. |
| 194–203 | 30 | `lamport` / hash | Ordered commitments, both one-bit choices, preimage requirement and disclosure on reuse. |
| 204–211 | 31 | `merkle` / hash | Trusted root, sibling order and proof size, hierarchy in SLH-DSA, three families for one job. |
| 212–219 | 32 | — | First risk: dated statements, limits on inference, exchange vs signing consequences. |
| 220–229 | 33 | `harvest-now` / risks | Second: Shor prerequisites, collection claim, copy vs upgrades, confidentiality window. |
| 230–235 | 34 | — | Third: accepted stranger, successful decryption, authorization and missing evidence. |
| 236–241 | 35 | — | Fourth: mask cancellation, nonce scope, AES-GCM integrity, generator history and conditional predictability. |
| 242–249 | 36 | `forward-secrecy` / risks | Fifth: year nine, later compromise, erasure, archive key vs backup. |
| 250–253 | 37 | — | Three observers, one certainty, possession test even for post-quantum claims. |
| 254–263 | 28–29, 31–33, 35, 37 | End cards | Eight references below. |

## End cards and source callouts

Use the article's numbered links and full titles at lines 256–263 for distribution notes. Split screen credits by use:

- **32–33 · Reporting.** [1] NSA, transition advisory for national security systems, 2 Dec 2026. [2] Anthropic and OpenAI, joint cryptography statement, 5 Dec 2026.
- **28, 29, 31 · Standards.** NIST, 13 Aug 2024: [3] FIPS 203 ML-KEM; [4] FIPS 204 ML-DSA; [5] FIPS 205 SLH-DSA. Figure inputs: RFC 8439 §2.4.2 (key and nonce only), FIPS 197 Appendix C.1 (key only), RFC 7748 §6.1 (sample public and shared values).
- **35 · Generator history.** [6] NIST removal announcement, 21 Apr 2014. [7] Shumow and Ferguson, possible Dual EC back door, CRYPTO rump session, Aug 2007. [8] ProPublica with The New York Times and The Guardian, NSA reporting, 5 Sep 2013.

## Adaptation checks

- Scene 04 qualifies the candidate subtitle: uniform independent keys equalize the likelihood of an observation **given** each message. They do not equalize the messages. Tickets are an added prior, not article data.
- Scenes 09, 24, 28 and 35 add teaching examples, not standards vectors. Scene 12 uses the test bytes as generic public bytes, not a claim that the RFC’s Alice key signs Bob’s phone approval. Scene 29 borrows the numerical matrix from the chart tests.
- The full curve uses 18 affine points **plus** identity. The real graph motivates the formulas; the residue chart is not a continuous curve. The clock of 3329 has an odd circumference, so 1665 is a rounded halfway mark. The direction sheet deliberately avoids an exact tie convention.
- A tag is not proof of personal identity, a static KEM is not a forward-secrecy protocol, and quantum resistance is a design goal, not a declaration that no shortcut exists.
