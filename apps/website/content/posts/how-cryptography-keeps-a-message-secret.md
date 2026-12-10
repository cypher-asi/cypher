---
title: "How cryptography keeps a message secret"
slug: how-cryptography-keeps-a-message-secret
summary: Alice sends Bob a source's name that must stay private for ten years. From four bits of XOR to elliptic curves, lattices and hash-based signatures, worked by hand, here is what protects it and five ways it could still get out.
site: cypher
kind: news
date: 2026-12-06
---

Alice sends Bob the name of a confidential source. His phone is offline. A server will hold the message until morning, and the name needs to stay private for ten years.

```chart
delivery-timeline
```

From the server's point of view, this sounds almost contradictory. It must deliver something it cannot read to a person who was absent when it arrived. Alice has a harder problem still. She needs to be sure that the phone able to open the message really belongs to Bob.

Four questions follow. **Confidentiality:** who can read the message? **Integrity:** can somebody alter it without detection? **Authentication:** how does each person recognize the other? **Metadata:** even if the name stays secret, who can see that Alice contacted Bob?

The recent NSA warning about cryptography raised a fifth question. What if the mathematics we rely on today becomes easier to solve while someone still has a copy of the message? To understand what that would mean, it helps to start with something smaller than an elliptic curve. Four bits will do.

## A secret you can work out by hand

Suppose Alice's message is `1011`, and she and Bob share the secret key `0110`. They can combine the two using **XOR**, a rule so simple you can apply it by eye. Two matching bits give 0. Two different bits give 1.

```chart
xor
```

Applying the same key twice gets Bob back to the beginning. Now take the observer's seat. You see only `1101`. Could the message have been `0000`? Yes, if the key was `1101`. Could it have been `1111`? Also yes, if the key was `0010`. Every possible four-bit message has a key that fits what you saw.

```chart
xor-candidates
```

If the key is uniformly random, kept secret, as long as the message, and used just once, this is a **one-time pad**. Even unlimited computing power cannot tell an observer which plaintext Alice sent from the ciphertext alone. The practical difficulty is getting a gigabyte of fresh secret key to Bob whenever Alice wants to send a gigabyte of data.

### How AES and ChaCha20 use a short key

Modern **symmetric encryption** starts with a short secret key shared by both devices. ChaCha20 takes that key, a per-message value called a *nonce*, and a counter. It repeatedly adds numbers, rotates their bits, and XORs them together. The resulting bytes form a *keystream* that Alice combines with her message. Bob can generate the same stream.

```chart
chacha20
```

AES takes a different route. It arranges 16 input bytes in a four-by-four square. In each main round, it substitutes bytes, shifts rows, mixes columns, and combines the result with material derived from the key. After several rounds, changing one input byte affects bytes across the block. Someone who knows the key can reverse the whole transformation.

```chart
aes-diffusion
```

Both are commonly used in schemes that produce an **authentication tag** as well as ciphertext. AES-GCM and ChaCha20-Poly1305 let Bob check that tag before accepting the message. An observer who changes the encrypted name must also produce a valid tag for the changed bytes.

We now have an efficient way to protect the name. We still owe Alice and Bob an explanation of how they came to share a secret.

## How Alice can send while Bob is offline

**Public-key cryptography** gives Bob two related keys. He publishes one and keeps the other private. In a *key-encapsulation mechanism*, or KEM, Alice uses Bob's public key to produce a shared secret and a package called a KEM ciphertext. She keeps the secret and sends the package. Bob uses his private key to recover the same secret later.

```chart
kem
```

The message itself can be much larger than the package. The devices use the shared secret to derive a symmetric key, then use symmetric encryption for the text, photographs, or attachments. This division of labor is why a single conversation can depend on several algorithms.

But suppose the server gives Alice a stranger's public key and labels it "Bob." Everything in the diagram can work perfectly. The stranger gets the secret.

### How Bob authorizes a phone

A **digital signature** lets someone who already trusts Bob's identity key verify a statement from him. When Bob buys a phone, for example, his identity key can sign a statement authorizing the phone's public key. Alice can check that signature before entrusting the phone with a message.

```chart
signature
```

That word *trusted* carries real weight. Alice might establish the original connection by comparing a key fingerprint with Bob in person. A **cryptographic hash** makes the comparison manageable. It mixes the bytes representing a public key into a fixed-length digest. For a well-chosen hash and fingerprint length, finding a different key that matches the fingerprint should be computationally infeasible.

A **key derivation function** does another job. Given secret input, a function such as HKDF can derive several keys with distinct labels. Both phones can derive the same key for Alice's outgoing messages and a separate one for Bob's replies.

```chart
fingerprint-hkdf
```

This is also why a *256-bit root secret* can simply be 32 random bytes. An application can derive a symmetric key from it or use derived bytes as a seed for a public-key algorithm. The length of the root tells you nothing by itself about elliptic curves.

## The mathematical ideas behind public keys

"Signature" names a job. "Elliptic curve" names a mathematical structure. Several structures can do the same job, and the same structure can support several jobs. The clearest way to see the differences is to try the arithmetic at sizes small enough to do by hand.

### RSA uses multiplication and factoring

Start with a clock. Four hours after 10 on a 12-hour clock is 2. Mathematicians write \(10+4\equiv2\pmod{12}\). Multiplication wraps around in the same way. On a 23-position clock, \(5\times5\) lands on 2.

RSA builds a much larger clock by multiplying two secret prime numbers. Take 5 and 11. Their product, 55, becomes the public clock size. Knowing the factors lets us calculate \((5-1)(11-1)=40\). We can now choose two exponents, 3 and 27, whose product is 1 modulo 40.

Watch what happens to the message 7:

```chart
rsa
```

The two steps together raise 7 to the power 81. Euler's theorem tells us that \(7^{40}\equiv1\pmod{55}\), so \(7^{81}=(7^{40})^2\times7\) brings us back to 7. The factors gave us an efficient way to find an exponent that reverses the public operation.

Anyone can factor 55. Real RSA uses primes hundreds of digits long, and deployed schemes add carefully designed encodings. RSA-OAEP uses this structure for encryption. RSA-PSS uses it for signatures. Anyone who could efficiently factor a real public modulus could reconstruct the private key.

### Diffie–Hellman lets two people compute the same secret

Alice and Bob publicly agree to work modulo 23 and to start from 5. Alice chooses the private number 6. Bob chooses 15. Each raises 5 to their private power and sends the result.

```chart
diffie-hellman
```

They arrive at the same number because \((5^{15})^6\) and \((5^6)^{15}\) both equal \(5^{90}\). Neither private number crossed the network.

Given 5, 23, and Alice's public value 8, you can try powers of 5 until you find hers. Recovering that exponent is the **discrete logarithm problem**. At real sizes in a carefully chosen group, it is believed to be hard for a classical computer. Diffie–Hellman relies on the related difficulty of computing the shared result from the public values alone.

```chart
dh-powers
```

### Elliptic curves give us a different arithmetic

An elliptic curve supplies points and a rule for adding them. For a small example, take the equation

\[
y^2 \equiv x^3+2x+2 \pmod{17}.
\]

The point \(G=(5,1)\) fits. The left side is 1; the right side is 137, which is also 1 modulo 17.

Where does addition come from? On a smooth drawing of this curve over the real numbers, a line through two points generally meets the curve at a third. Reflect that third point across the horizontal axis to get the sum. To add a point to itself, use the tangent.

```chart
ec-real
```

The algebra behind this construction also works on our finite clock, where the curve becomes a scatter of points. Here are the first few results:

```chart
ec-finite
```

Choose a large secret integer \(k\). The corresponding public point is \(Q=kG\). A phone can compute it efficiently by doubling points and adding the ones it needs, just as you can assemble 13 from \(8+4+1\). Recovering the secret integer from \(G\) and \(Q\) is the **elliptic-curve discrete logarithm problem**.

Now the Diffie–Hellman idea works with points:

```chart
ecdh
```

That is elliptic-curve Diffie–Hellman. X25519 is a widely used curve-based key-agreement function.

Curves also support signatures. A simplified equation shows the idea behind the EdDSA family, which includes Ed25519. Alice's private number is \(k\), and her public point is \(Q=kG\). To sign, she chooses a secret per-message value \(r\) and publishes \(R=rG\). She hashes \(R\), her public key, and the message to get a challenge \(e\). Her response is \(s=r+ek\), computed modulo the order of the base point.

Bob checks whether \(sG=R+eQ\). Both sides match because multiplying \(r+ek\) by \(G\) gives \(rG+e(kG)\). Change the message and Bob gets a different challenge, so the original signature should fail. ECDSA uses another signing equation with the same underlying point arithmetic.

**What does "256-bit" mean here?** A uniformly random 256-bit symmetric key has \(2^{256}\) possibilities. A P-256 public point gives an attacker algebraic structure to work with. Generic classical attacks on its discrete logarithm problem take roughly \(2^{128}\) group operations. In curve specifications, lowercase \(p\) usually sets the clock for the coordinates, while \(n\) is the order of the base point. Add \(G\) to itself \(n\) times and you reach the group's identity, its equivalent of zero.

```chart
security-bits
```

Uppercase **P** in **P versus NP** belongs to a different question: can every decision problem whose "yes" answers are efficient to check also be solved efficiently? Someone who finds a shortcut for one widely deployed curve could change the security of millions of devices without settling that question.

### Lattice cryptography hides structure in noisy equations

Imagine Bob's secret is the pair \((3,5)\). If he releases enough exact equations involving those two numbers, you can solve them with school algebra. Now suppose he computes on a clock and adds a small error to each answer.

```chart
lwe
```

These numbers are small enough to guess. With many dimensions and carefully chosen parameters, recovering a secret from a collection of noisy equations becomes a hard problem called **learning with errors**. Its difficulty is connected to problems involving lattices, regular arrangements of points generated by integer combinations of directions.

```chart
lattice
```

**ML-KEM** uses a structured version of this arithmetic to establish a secret.[3](https://csrc.nist.gov/pubs/fips/203/final) Its central trick is that Bob's private key lets him cancel a large masking term. A small error remains, but the possible encoded values are far enough apart for him to choose the nearest one. Imagine putting two marks on opposite sides of a clock. Even if the hand lands a little to the left of its intended mark, you can tell which mark it meant.

```chart
mlkem-decode
```

**ML-DSA** uses related mathematics for signatures.[4](https://csrc.nist.gov/pubs/fips/204/final) In a simplified picture, the private value is a vector \(s\), and the public information includes a matrix \(A\) and a value related to \(As\). The signer masks the secret with another vector \(y\). For a challenge \(c\) derived from the message and a commitment, the signer responds with \(z=y+cs\). The verifier can check a relationship because the secret-dependent terms cancel:

\[
Az-c(As)=A(y+cs)-c(As)=Ay.
\]

The full scheme adds bounds, rounding, hints, and rules for discarding unsuitable responses. Those details are essential to keeping many signatures from gradually revealing the signing secret. Both ML-KEM and ML-DSA run on ordinary computers and were designed with quantum attacks in mind.

### Hash-based signatures let you prove you committed to a value

Alice can sign one bit using only a hash function. She chooses two secrets, \(s_0\) and \(s_1\), and publishes their hashes in a fixed order. To sign 0, she reveals the first secret. To sign 1, she reveals the second.

```chart
lamport
```

Bob hashes the disclosed secret and compares the result with the previously published value. Someone who has seen Alice sign 1 still needs a secret matching the other hash to sign 0. This is the idea behind a **Lamport one-time signature**. The one-time condition is visible in the diagram: if Alice signs both possibilities, both secrets become public.

A **Merkle tree** lets a verifier trust many one-time keys through one short public root. Hash neighboring leaves together, then hash the neighboring results. To verify one leaf, Bob needs only its siblings along the path to the root.

```chart
merkle
```

NIST's **SLH-DSA** builds on this idea using more efficient hash-based signing components and a hierarchy of trees.[5](https://csrc.nist.gov/pubs/fips/205/final) Its mathematical foundation differs from the lattices in ML-DSA and the curves in Ed25519. All three do the same recognizable job for Bob: checking a signature with public information.

## Five ways the name could get out

### 1. Someone finds a mathematical shortcut

On December 2, 2026, the NSA urged owners and operators of US national security systems to accelerate their transition to post-quantum cryptography.[1](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) On December 5, Anthropic and OpenAI said their researchers, while testing unreleased models, had separately found weaknesses in the mathematics underneath some of the cryptography that protects the internet. They withheld the methods, said the findings did not affect NIST's post-quantum standards, and assessed that the public faced no immediate threat.[2](https://www.anthropic.com/news/joint-statement-cryptography) Neither statement names the affected systems, so the practical cost of recovering, say, a real P-256 private key remains unestablished.

We can now say precisely why a curve-related shortcut would matter. If it exposed the secret behind a recorded key exchange, it could threaten the confidentiality of an old conversation. If it exposed Bob's identity signing key, it could let someone authorize a new phone in his name. The same kind of mathematical discovery can have two different consequences because the keys do different jobs.

### 2. Someone records the exchange and waits

Shor's algorithm gives a sufficiently capable fault-tolerant quantum computer an efficient way to factor integers and solve discrete logarithms. An observer need not own such a computer today to start collecting traffic that might become readable later, and the NSA's notice says adversaries already are.[1](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/)

```chart
harvest-now
```

This is *harvest now, decrypt later*. Installing better software tomorrow protects future exchanges. The copy made tonight stays in the observer's possession. That is why the ten-year lifetime of the source's name matters more than the overnight delivery time.

### 3. Someone persuades Alice to trust the wrong key

A directory labels a stranger's key as Bob's. Alice accepts it, encapsulates a secret to it, and encrypts her message. The stranger opens it with the corresponding private key. Every calculation succeeds.

This is why the apparently mundane "Bob changed phones" screen deserves attention. What evidence authorized the change? What happens if that evidence is missing? The answers determine who can read the next message.

### 4. The software mishandles randomness or reuses a nonce

Suppose a stream cipher produces the same keystream twice. Both messages have now been combined with the same mask. Their ciphertexts reveal a relationship between the underlying plaintexts, because XORing the ciphertexts together cancels the repeated mask. Nonce uniqueness prevents this failure in ChaCha20. Reusing a nonce under the same AES-GCM key can also undermine confidentiality and authentication.

Bad randomness can cause trouble even earlier. In 2014, NIST moved to remove Dual_EC_DRBG, a random-number generator whose output might be predictable to someone with secret knowledge of its parameters.[6](https://www.nist.gov/news-events/news/2014/04/nist-removes-cryptography-algorithm-random-number-generator-recommendations) [7](https://rump2007.cr.yp.to/15-shumow.pdf) That earlier NSA controversy involved the process that produced secrets.[8](https://www.propublica.org/article/the-nsas-secret-campaign-to-crack-undermine-internet-encryption) A cipher can behave exactly as designed and still offer little protection if an observer can predict its key.

### 5. Someone gets the phone or a backup

In year nine, Bob loses his phone. Whether the finder can read the old message depends on what the device still holds. **Forward secrecy** means that later compromise of a long-term key, by itself, does not expose past session keys. Delivering that property requires a protocol that creates fresh secrets and erases the ones it no longer needs.

```chart
forward-secrecy
```

Now return to the three people around Alice's conversation. One copied the traffic. One later stole an identity key. One found a readable backup. All three might say they "have the message." Only the last one certainly has the name.

That is the question worth asking whenever a system calls itself encrypted or post-quantum: **given exactly what this observer possesses, what would they still need to learn the secret?**

## Sources

1. National Security Agency, [NSA Advises Immediate Transition to Post-Quantum Cryptography to Protect National Security Systems](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), press release, Dec 2, 2026.
2. Anthropic and OpenAI, [Joint statement from Anthropic and OpenAI on recent advances in cryptography](https://www.anthropic.com/news/joint-statement-cryptography), Dec 5, 2026.
3. NIST, [FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard](https://csrc.nist.gov/pubs/fips/203/final), Aug 13, 2024.
4. NIST, [FIPS 204: Module-Lattice-Based Digital Signature Standard](https://csrc.nist.gov/pubs/fips/204/final), Aug 13, 2024.
5. NIST, [FIPS 205: Stateless Hash-Based Digital Signature Standard](https://csrc.nist.gov/pubs/fips/205/final), Aug 13, 2024.
6. NIST, [NIST Removes Cryptography Algorithm from Random Number Generator Recommendations](https://www.nist.gov/news-events/news/2014/04/nist-removes-cryptography-algorithm-random-number-generator-recommendations), Apr 21, 2014.
7. Shumow and Ferguson, [On the Possibility of a Back Door in the NIST SP800-90 Dual Ec Prng](https://rump2007.cr.yp.to/15-shumow.pdf), CRYPTO 2007 rump session, Aug 2007.
8. ProPublica, [Revealed: The NSA's Secret Campaign to Crack, Undermine Internet Security](https://www.propublica.org/article/the-nsas-secret-campaign-to-crack-undermine-internet-encryption), with The New York Times and The Guardian, Sep 5, 2013.
