# Picture and recording sheet · 05:45

## Decisions

Read [narration.md](narration.md) in order, skipping all headings. Numbers below are edit IDs. The 711 words are whitespace tokens, counting contractions and hyphenated words once. Allow 304 seconds for a conversational read including normal breaths (140.3 words/min), 29 seconds of additional silence at teaching beats, 5 for title and 7 for credits. This is a timing budget, not measured audio. All transitions, music tails and branding fit inside the intervals. Out points exclusive.

| ID | In | Out | Words | Read s | Hold/card s |
|---|---|---|---:|---:|---:|
| Title | 00:00 | 00:05 | 0 | 0 | 5 |
| 01 | 00:05 | 00:30 | 55 | 23 | 2 |
| 02 | 00:30 | 01:10 | 83 | 36 | 4 |
| 03 | 01:10 | 01:43 | 67 | 29 | 4 |
| 04 | 01:43 | 02:31 | 99 | 43 | 5 |
| 05 | 02:31 | 03:04 | 72 | 31 | 2 |
| 06 | 03:04 | 03:35 | 68 | 29 | 2 |
| 07 | 03:35 | 03:59 | 52 | 22 | 2 |
| 08 | 03:59 | 04:36 | 81 | 34 | 3 |
| 09 | 04:36 | 05:07 | 67 | 28 | 3 |
| 10 | 05:07 | 05:38 | 67 | 29 | 2 |
| Credits | 05:38 | 05:45 | 0 | 0 | 7 |

Record to the beat lengths, not a metronome. Conform to actual takes. With every hold intact, speech must not exceed 319 s (about 134 words/min minimum). Retake overlong cues before sacrificing a proof hold. At 24 fps target 8,280 frames. Reject an export longer than 8,640 frames or any stream ending past 360 s including audio tail.

## Cue sheet

Follow the [verified preview](../../../preview3d.md) for bank cuts, gold rails and overhead reveal. Rebuild to this read, not the old soundtrack or captions. Keep results front-facing, captions below the preview rule, private facts on the near phone planes and public traffic in the center. Only travel when changing whose information we see. Silent holds below are already counted.

- **Title.** Cypher Research / How cryptography keeps a message secret. The dot of light under the title becomes Alice’s phone.
- **01.** Alice left, offline Bob right. Only the addressed envelope reaches the server. Pivot from its one-night wait to a ten-year strip. Hold 2 s on the mismatch. Leave routing labels visible under the questions.
- **02.** Label “toy message, not a name encoding.” Stack message `1011` over secret key `0110`. Introduce `⊕` only on “exclusive or.” Bring one column at a time into focus. Fill `1101` left to right, hold 2 s. Bob slides the same key over the result. Animate flips only in columns two and three; hold recovered `1011` for 2 s.
- **03.** Occlude both private planes; pin `1101` at center. Run low along `0000 ⊕ 1101`, cut across to `1111 ⊕ 0010`. Rise overhead. Two banks of eight, messages in order `0000` through `1111`, each key computed as message XOR `1101`, padded to four bits. Hold 4 s on all rows. Label “possible explanations,” not “equally likely messages.” Never suggest the server sees the actual key.
- **04.** Select two possible messages, YES `0000` and NO `1111`. For each, bring forward a row of 16 equiprobable keys and light just the one yielding `1101`. Hold 2 s. Swap to a separate frequency plane: 48 vs 16 equal-weight report tokens. Apply the same factor `× 1/16` to both. Label **expected counts**, not a guarantee about one batch. Hold 3 s on `48:16 = 3:1` beside `3:1 after`. The example assumes prior odds 3:1. Even with other priors, multiplying every weight by the same likelihood preserves the odds. Reset on “one-time pad.”
- **05.** Equal-length key and data strips exhaust the screen. Replace with matching generators on both phones: `short key + nonce + counter → stream`. Mark nonce “unique per key”; advance counter per block. XOR stream with text. Switch label from “ChaCha20” to “ChaCha20-Poly1305” before attaching the tag. Freeze a changed ciphertext with unchanged tag at Bob’s reject gate for 2 s. No signature icon yet.
- **06.** Label “key encapsulation · assuming the right public key.” Public key crosses before Bob dims. Separate the package from the secret at Alice. Only package, nonce, encrypted content and tag enter the central tray. Hold 2 s. At dawn match the two derived keys on private planes. Don’t imply the secret itself traverses the server.
- **07.** Rewind to key selection. A substituted key sends the opening operation to a stranger. Stop for 2 s. Restore Bob’s signed statement binding the phone key. Alice verifies against her trusted public identity key, not the phone key. Match hash fingerprints on two phones side by side in person. Resume send only after verification.
- **08.** On the article’s mod-17 point plot, define `G` as start. Highlight `G → 2G → 4G → 8G`, then `8G + 4G + G = 13G`. Each label counts copies, not coordinate multiplication. Remove step history; hold 3 s on “How many copies?” Mark toy size easy. Show “sufficiently capable, fault-tolerant” with the quantum caveat. Replace dots with `2×3 + 5 = 11` and `3 + 2×5 = 13`; veil the secret pair, shift totals by `+1, −1` to public `12, 12`. Multiply rows into the distance on “carefully chosen sizes.” These two rows illustrate noise, not security.
- **09.** One numeral per risk. 1: expose exchange secret. 2: detach and freeze a recorded copy while the live lane upgrades; hold 1 s. 3: replay substitution. 4: stack `1011 ⊕ 0110 = 1101` and `1111 ⊕ 0110 = 1001`. Align the identical masks in depth and cancel. Hold 2 s on `1101 ⊕ 1001 = 0100 = 1011 ⊕ 1111`. A difference pattern, not both messages recovered.
- **10.** 5: return to year nine. In separate trays show a long-term key with erased session secrets, then a readable backup. Keep “forward-secret protocol” distinct from the earlier static package. Pause 2 s after “right there.” Pull back to the original routing labels; no name appears at the server.
- **Credits.** Static card: “Cypher Research · Based on How cryptography keeps a message secret · Figures adapted from the article.” No additional sting after 05:45.
