# How cryptography keeps a message secret · direction sheet

## Decisions

Record [narration](narration.md) in order, omitting `## NN` slates. Within each slate the paragraphs are pickup points; the beats below follow the words, not fixed cuts. Use a conversational voice, slower on residues; distinguish pairs (“six, three”) from decimals, little r from capital R. Euler sounds like “Oiler”; Diffie–Hellman like “Diffy Hellman”; SHA like “shah”; NIST rhymes with “list”. Typeset standard algorithm names rather than the reader's phonetics. Break subtitles on operations, never inside bit strings; hold at questions before giving away the answer. Count off each new operand; leave the completed equation readable for a second pass. No running music under mental arithmetic. Let paired notes mark agreement; drop the second note on a failed check.

Use [Sixteen paths](../../preview3d.md) as the motion reference, not a length or audio template. Match its 1920×1080/24 layout, /C and Cypher Research bug, warm key tint, mono digits and front-facing raised cells. Keep the area below y=879 for captions. In delivery shots the near and far desks are endpoints; a raised middle rail is what crosses the network. A move onto it removes private overlays. In proofs use depth for alternatives, layers or earlier results; label the change of viewpoint. Crane square overhead before comparing lengths or areas. Keep labels screen-facing, no perspective on measured axes. Reserve red plus a broken outline for an actual adverse outcome. Pin givens, reveal answers only on the matching clause, and clear the board when letters change jobs. All small-number systems get a persistent “Teaching example” label. Do not reuse the four bits as real message bytes or the named source.

## 01 · Two clocks

Leave a blank name card at Alice’s desk; cross to the server with only an opaque payload, address and timestamp; Bob's desk is dark. Track along the overnight rail until it collapses into the first tick of a ten-year ruler. Bank the questions beside their objects: payload, edit, identity, route. A detached recording stays behind on the fifth question.

## 02 · Read down

Cut to a separate sandbox. Give the first row four sockets, then lower `0110` under `1011`. Introduce `⊕` with a four-pair legend `00→0 01→1 10→1 11→0`. Only one column comes forward at a time. Lock `1101` and slide it to Bob's top row. Replay with `0110`, flipping only hinges two and three. End with the two plaintext rows registered.

## 03 · Reverse the view

Adapt the preview's low push along the `0000` rail, reverse bank cut to `1111`, then crane up. Pin `1101` facing us. Pair messages `0000…0111` on one bank and `1000…1111` on the other with keys computed as message XOR `1101`. Each hinge has exactly one setting. Illuminate all sixteen rails only on “sixteen explanations.” Uniform widths mean one compatible key each, never probability mass.

## 04 · Change the denominator

Pull a rack of sixteen key slots out behind each candidate. Light one slot per rack. Label `chance of this observation given each message = 1/16`. On “turn the question around” keep the server fixed but turn overhead. For the two-message example, dim the other fourteen racks to zero. Give `0000` three rows of sixteen tickets and `1111` one. Index by key: retain column `1101` in each of the first three rows, column `0010` in the last. Lift survivors into the same plane: `48:16 → 3:1`, `48/64 = 3/4`. Restore all racks, now with arbitrary starting bars. Name `w` as one message’s starting weight. Scale all by 1/16; total `1 → 1/16`; normalize `(w/16)/(1/16) = w`. Keep a zero bar empty.

## 05 · Cost of the guarantee

Swap the pinned outcome and recompute winning slots; bars stay put. Put five conditions beside the pad as spoken. Extend separate secret and data reels equally to 1 GB. Replace only the secret spool with a short seed; change the label from “no information” to “computational assumption”.

## 06 · The state

Show `Meet at nine.` including spaces. Pair four-bit strips under `0…9 A…F`. Fold 64 bytes into the ChaCha20 grid, four bytes deep per cell. Row one: constants from `expand 32-byte k`; rows two and three: test key bytes `00…1f`; bottom: counter 1 and nonce bytes `000000000000004a00000000`. If showing numeric words read each group little-endian. Lift only the counter on “blocks”.

## 07 · Follow M

Keep a second copy of the input below the working plane. Animate `1011 → 0111` in an isolated rotation inset. Alternate column and diagonal selections ten times, add back the untouched plane wordwise, serialize. Match thirteen text cells to stream `22 4f 51 f3 40 1b d9 e1 2f de 27 6f b8` and result `6f 2a 34 87 60 7a ad c1 41 b7 49 0a 96`. Expand only `4d ⊕ 22 = 6f` into bits. Repeat from Bob’s side.

## 08 · Diffusion

Stack `The source is R.` over `the source is R.`; align the periods. Lift the differing bit `54 ⊕ 74 = 20` (hex). Feed twin AES-128 states column-first, test key bytes `00…0f`. Step substitution, row offsets 0/1/2/3 left, mixing, round key. Superpose a difference stencil at rounds 0, 1, 2 and 10; changed bytes 1, 4, 16, 16. Graph differing **bits** across all eleven samples `1 20 63 66 63 61 64 58 63 67 59`; dashed expectation 64, not a target. Skip MixColumns at 10.

## 09 · Acceptance

In the unauthenticated inset, hinge `6f → 6e`, hence `4d → 4c`. Clear it. On a new authenticated envelope show AES-GCM or ChaCha20-Poly1305. The altered packet with unchanged tag stops at a comparison gate. Never reveal rejected content at Bob’s desk. Only a fresh valid demonstration reaches the inbox.

## 10 · Two ciphertexts

Mark the public key “assume authentic”. Alice’s encapsulation splits in depth: secret stays; KEM ciphertext travels. Under it a separate rail carries nonce, encrypted content and tag. Scrub back from morning to last night to show Alice deriving the key without waiting. Stretch only the content as a photo arrives. Keep the private key behind Bob’s desk.

## 11 · Authority

Rotate the directory label to reveal a different owner. Rewind to before sending. Stage the signed statement between private identity signing key and trusted public verification key. Highlight the phone key inside the statement. Show the difference between substituting that field (fails) and substituting the entire untrusted chain. Freeze at the first trust anchor.

## 12 · Compare in person

Move the desks physically together off the network. Use matching complete SHA-256 digests on both screens from `data.ts` (generic sample input from RFC 7748, not a signing key assignment). Magnify `8520… → 300c…`; show `16⁴ = 65,536` under the crop only. Pull out to compare the full fingerprints. Return to the authorization gate before letting anything leave.

## 13 · Two directions

Separate the public demonstration from the secret HKDF-SHA256 plane. Use RFC sample shared bytes `4a5d…`, empty salt, 32-byte outputs, literal labels `Alice to Bob` and `Bob to Alice`. Trace `ebc9…` in both local copies, then `a187…` in reverse roles. No key travels. Fan a generic 32-byte root toward two possible uses, not two additional entropy sources.

## 14 · Arithmetic surface

Move from time of day to indexed positions 0–11. Unroll 14 and fold away 12; introduce `10+4 ≡ 2 (mod 12)`. Swap to 23 positions before `25 → 2`. Build `5³` out of three factors, not three additions.

## 15 · Count the units

Raise 55 posts in five rows of eleven. Mark multiples of five and eleven on separate transparent sheets. Align to show the overlap at 55. Count `55−11−5+1 = (5−1)(11−1) = 40`. Lift the survivors, pairing each with its image under multiplication by seven modulo 55. Overlay the product rows to cancel the same forty entries; retain `7⁴⁰ ≡ 1`. Label condition `gcd(7,55)=1` after explaining it.

## 16 · Nested clocks

Place the exponent dial 40 above the message dial 55. On top park `3·27 = 2·40+1`. Below roll `343 = 6·55+13`. Keep a powers shelf indexed `1 2 4 8 16`, residues `13 4 16 36 31`. Pull down 16, 8, 2, 1 only: `1116 → 16`, `64 → 9`, `117 → 7`. Align with `7⁸¹ ≡ (7⁴⁰)²·7`. Close the toy; split real use cards RSA-OAEP and RSA-PSS.

## 17 · Two private choices

Reset to modulus 23. Build a common shelf `5¹,5²,5⁴,5⁸ → 5,2,4,16`. Pick `4+2` and `8+4+2+1` in private; on Bob's side reveal product remainders `18 → 13 → 19`. Only 8 and 19 cross.

## 18 · Same destination

Stack the received-power shelves, bases 19 and 8. Show `16·3 → 2` and `4·2·18·8 → 2`. Align exponents `15·6 = 6·15`. Switch to the observer: expose powers 1–22 in order `5 2 10 4 20 8 17 16 11 9 22 18 21 13 19 3 15 6 7 12 14 1`. Pause at step six before continuing. Distinguish finding 6 from computing the shared 2. Leave sender labels unverified.

## 19 · Real curve

Draw `y²=x³+2x+2` front-on. Use positive roots at x = −0.5 and 1, as in the figure. Follow the chord to its third meeting, then reflect vertically. For doubling reset at x = 0 and bring in the other point along the curve. Use a separate identity token for a vertical sum, never the origin.

## 20 · Keep the algebra

Reveal `y=mx+b` with b named as intercept. Set `x³+2x+2−(mx+b)²=0` above `(x−x₁)(x−x₂)(x−x₃)=0`; isolate the three ways to get an x² term. Keep `x₃=m²−x₁−x₂` and `y_sum=−[y₁+m(x₃−x₁)]` on a ledge. Replace the continuous drawing with a 17×17 residue plane. Light `137=8·17+1`, then `(5,1) ↔ (5,16)`.

## 21 · Double, then add

Return briefly to real axes. Name horizontal and vertical increments h and d. Expand `2yd+d²=(3x²+2)h+3xh²+h³`, divide by h, let h tend to zero where y is nonzero. Switch back to residues before substituting. Reveal `77/2 → 9·9 → 13` with inverse check. Mark horizontal and height calculations separately `169−10 → 6`, `−14 → 3`; then chord `m=2`, `−7 → 10`, `−11 → 6`. No continuous line implying ordinary slope between residue dots.

## 22 · Two cycles

Stamp counts 1–18 in order on `(5,1) (6,3) (10,6) (3,1) (9,16) (16,13) (0,6) (13,7) (7,6) (7,11) (13,10) (0,11) (16,4) (9,1) (3,16) (10,11) (6,14) (5,16)`. Move 19 to the separate identity. Distinguish axis label `p=17` from counter `n=19`. Pull 8, 4, 1 from the doubling stack and land on `(16,4)`. Mask k, not Q, for the reverse question.

## 23 · ECDH

Exchange `3G` and `7G`; keep `(0,6)` on the plane. Stack three groups of seven over seven of three. Fold away nineteen from each, leaving `(6,3)`. Cut to a separate X25519 application label; no toy coordinates under it.

## 24 · Public verification

Separate private scalars and public points vertically. Reveal `Q=kG`, `R=rG`, then `e` from hash inputs in order `R, Q, message`. Hide r and k on Bob’s side. Distribute `sG=(r+ek)G=R+eQ`. With `k=4,r=5,e=6`, align `10G` with `29G`; freeze the signature and change the message only. For hypothetical `e′=7`, `33G=14G` misses. Never use these assumed challenges as actual hash outputs. End cards EdDSA / Ed25519 and ECDSA.

## 25 · Work scale

For the square analogy slide transparent column offsets over target minus successive row widths. A match fixes both indices. Flatten the board into a log₂ scale: 22 tries ≈4.46, 19 tries ≈4.25 (toy exhaustive cycle sizes), P-256 ≈128, uniform symmetric space 256. Mark mean distinct guesses near 255 separately. No linear ratio between bars. Wipe the scale before a new card `P vs NP`.

## 26 · Exact and noisy

Keep secret pair `(3,5)` behind a screen; expose rows `(2,1)` and `(1,2)` beside outputs 11 and 13. Double the top strip and superpose the second to cancel y. Replay with errors `+1,−1` hidden from the observer, published results 12 and 12. Ghost the misleading exact solution `(4,4)` beside the real pair. Keep `mod 17` visible.

## 27 · Lattice

Lay two rulers along `(4,1)` and `(1,3)`. Duplicate integer steps in both directions. Rise perpendicular to the plane to measure from `(6.65,6.4)` to `(6,7)`; show squared gaps. Add faint layers only after measurement, explicitly an analogy, not a projection that preserves high-dimensional distances.

## 28 · Nearest mark

In an isolated sketch label multiplier a, secret s, error e, fresh number t, encoded bit B. Stack `(as+e)t+B` over `(at)s`; cancel matching layers to leave `B+et`. Mark “cancellation only, not ML-KEM equations”. Replace with the 3329 dial. Light 0 and 1665, push +170 to 1835, compare shortest arcs 170 and 1494. Indicate the approximate quarter-turn margin, not an exact symmetric tie rule on an odd ring. Cite FIPS 203.

## 29 · Public cancellation

Reset symbols. Pass the rows of `A=[[3,1],[4,2]]` one at a time over each column vector. Keep `As=(2,2)` upstage. Show `Ay=(17,24)` then cover until reconstruction. Pull `z=(8,−1)` across. Align `Az=(23,30)` over `3As=(6,6)`, reveal the original commitment underneath. Repeat symbolically `A(y+cs)−c(As)=Ay`. Separate simplification from real bounds, rounding, hints and rejection. Cite FIPS 204.

## 30 · One reveal

Label H as hash. Put `H(s₀)` and `H(s₁)` above sealed drawers. Open right only, recompute `7d7d…`; preview left as a separate alternative. Then deliberately open both on one key to show loss of exclusivity. Use `data.ts` Lamport samples, never label the deterministic demo inputs random production secrets.

## 31 · Proof path

Build A–D upward, two children per level. Keep trusted root pinned. Move to Bob's viewpoint: A at front, B and `H(C,D)` slide in from the side; C and D stay hidden. Rebuild `H(H(A,B),H(C,D))` in order. Separate proof inputs from computed nodes. Pull back through levels `2 → 10 → 20`, keeping one sibling per tier. Cite FIPS 205 for SLH-DSA; end on three different foundations under “verify”.

## 32 · Risk 1: a shortcut

Return to the breakfast delivery. Open a parallel case shelf for five possible failures, not consecutive events. Pin “Reported by Cypher, 6 Dec 2026” on dated cards with article references 1 and 2. Keep qualifications visible with the claim. No broken P-256 icon. Fork the hypothetical consequence to old exchange versus future phone authorization.

## 33 · Risk 2: the copy

Return to the 12-year axis from the article, emphasizing years 0–10. Put the night under a magnifier. Draw the upgrade only on the future rail. A separate observer rail holds a frozen copy. Slide an unlabeled-date possibility window across the protected interval; no forecast. Link Shor to factors and discrete logs only. Cite 1.

## 34 · Risk 3: a label

Replay 11 with the directory label facing Alice and the true owner facing us. Follow the accepted key all the way to a valid check on the wrong phone. Rewind to the change prompt and hold before the decision. Show missing evidence as missing, not as a forged signature passing verification.

## 35 · Risk 4: repeat or predict

Rebuild `1011 ⊕ 0110 = 1101` above `1111 ⊕ 0110 = 1001`. Align the two masks in depth; take them away together. Leave `1101 ⊕ 1001 = 1011 ⊕ 1111 = 0100`. Return to the counter grid with the same key and nonce; separate the AES-GCM warning. Cut upstream to the generator, “Dual_EC_DRBG · 2014”, sources 6–8, potential predictability only.

## 36 · Risk 5: what survived

Stop on year nine. Successively reveal the contents of three alternative drawers: long-term key alone with session material erased; archive plus working key; readable backup. Between the first two, replay the static KEM path with a surviving private key and old package; ghost the regenerated traffic key. This is the counterexample, not forward secrecy.

## 37 · Three witnesses

Lock equal-size inventory cards in one plane. Traffic copy: still needs a way to recover content. Identity key: not in itself past decryption. Readable backup: name already present. Leave the actual name blank. Hold the final question over the three cards, then roll the source cards in [coverage](coverage.md), not additional spoken copy.
