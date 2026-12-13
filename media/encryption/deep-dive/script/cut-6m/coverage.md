# Six-minute edit · coverage and cuts

## Decisions

Give the [article](../../../../../apps/website/content/posts/how-cryptography-keeps-a-message-secret.md)’s first proof room to breathe. Use the rest of the film to follow the same message through delivery and failure. This cut does **not** teach each construction. The [long reference ledger](../coverage.md) has all derivations, sources and alternate beats indexed by article line. IDs below are exclusive to the [production read](narration.md).

| Lines | Production ID | Figures and disposition |
|---|---|---|
| 1–21 | 01, 10 | `delivery-timeline`: overnight vs decade, alteration, identity and visible addressing. No news hook. |
| 22–37 | 02–04 | `xor`, `xor-candidates`: full four-column calculation, recovery, uniqueness, independence, uniformity, perfect secrecy and cost. Added yes/no frequencies distinguish equal likelihoods from equal priors. |
| 38–55 | 05 | `chacha20`: inputs, same stream and tag gate. Omit rounds, real byte samples, `aes-diffusion`, AES-GCM comparison. |
| 56–85 | 06–07 | `kem`, `signature`, `fingerprint-hkdf`: offline split, derivation, substitution and pretrusted identity check. Omit hash mechanics, HKDF labels, root sizes and attachment examples. |
| 86–121 | 08 | Cut `rsa`, `diffie-hellman`, `dh-powers`, including clock arithmetic, factoring, encodings and exponent exchange. Go directly to curve arithmetic as one example of a hard reverse problem. |
| 122–165 | 08 | `ec-finite`: doubling and 13G visual only. Omit `ec-real`, `ecdh`, `security-bits`, tangent formulas, order arithmetic, signing equations, work factors and P vs NP. |
| 166–193 | 08 | `lwe`: two shifted sums on screen and qualified quantum rationale. Cut `lattice`, `mlkem-decode`, the nearest-point analogy, decoding margins and ML-DSA derivation. |
| 194–211 | — | Cut `lamport`, `merkle` and hash signature families; keep the purpose of signatures in 07. |
| 212–229 | 09 | `harvest-now`: distinguish a shortcut from recording and waiting. Omit dated announcements, attribution claims and Shor details. No claim a break has happened. |
| 230–241 | 07, 09 | Key substitution and mask reuse. Show cancellation, not recovery of both messages. Cut historical generator controversy and separate nonce failure modes. |
| 242–253 | 10 | `forward-secrecy`: long-term key vs backup, fresh secrets and deletion, no static KEM guarantee. Omit archive-key branch; return to observer and metadata. |
| 254–263 | Credits | Credit the article. Its full bibliography stays in the source rather than flashing eight links on screen. |
