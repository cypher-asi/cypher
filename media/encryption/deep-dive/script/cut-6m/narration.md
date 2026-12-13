# How cryptography keeps a message secret

## 01

Alice sends Bob the name of a confidential source. His phone is offline. A server has to hold the message overnight without reading it. The name must stay private for ten years.

How can Bob spot an edit? How does Alice know it’s really Bob’s phone? And what can the server learn just by watching?

## 02

Let four bits stand for the name. Each bit is zero or one. Alice lines up a secret key underneath. Compare each pair. Matching bits give zero. Different bits give one. That’s exclusive or.

In the first column, one and zero differ. Write one. Next, zero and one differ. Write one. Two ones match. Write zero. The last pair differs. Write one.

Bob applies the key again. Wherever the key has a one, the bit flips twice. He’s back at the original message.

## 03

Now take the server’s seat. You see only the encrypted result, or ciphertext. One, one, zero, one. Could Alice have sent four zeros? Yes, with the key one, one, zero, one. Four ones? Yes, with zero, zero, one, zero.

Pick any message. Each bit that needs flipping forces a one in the key. Each unchanged bit forces a zero. So exactly one key works for each message.

## 04

Suppose Alice chooses her key independently of the message, with all sixteen keys equally likely. Whatever she sends, the chance of seeing this particular result is one in sixteen.

Imagine two possible messages. Forty-eight reports say yes and sixteen say no. On average, this result turns up three times among the yeses and once among the noes. The odds started at three to one. They’re still three to one.

Keep that random key secret, as long as the message, and use it once. That’s a one-time pad. Even unlimited computing power can’t improve those odds from the ciphertext alone.

## 05

But sending a gigabyte takes a gigabyte of fresh secret key. Instead, ChaCha twenty uses a short shared key, a unique message number and a block counter to generate a long stream of bits. Both phones can recreate it. Outsiders shouldn’t be able to predict it.

An authenticated scheme also produces a tag. Bob checks it before accepting the message. Change the ciphertext and you’d need a valid tag for the change.

## 06

Where did that shared key come from? Before going offline, Bob published a public key. Its private partner stays on his phone.

Alice uses the public key to make a fresh secret and a package. She derives her encryption key from the secret. The server holds the package and encrypted message. In the morning Bob opens the package with his private key and derives the same encryption key.

## 07

But what if the server supplied a stranger’s public key? The stranger could open the package.

So before sending, Alice checks a digital signature authorizing Bob’s phone key. She needs an identity key she already trusts to verify that signature. She and Bob might have compared fingerprints of that key in person.

## 08

Why can’t everyone work backwards from public information? On an elliptic curve, for example, you can add a starting point to itself repeatedly. Doubling makes even enormous counts manageable. Recovering the count from the final point is believed hard on carefully chosen curves with ordinary computers.

A powerful enough quantum computer could change that. Newer designs use different problems, like recovering hidden numbers from equations with small errors. At carefully chosen sizes, no efficient solution is known, even with quantum computers.

## 09

Now count five ways the name could escape.

First, a mathematical shortcut could expose the secret behind an exchange. Second, someone could record tonight’s traffic and wait for better computers. Tomorrow’s upgrade won’t change their copy.

Third, Alice could accept that stranger’s key. Fourth, software could repeat a stream of bits. Compare the two encrypted messages and the identical masks cancel, exposing where the original messages differ.

## 10

Fifth, someone finds Bob’s phone in year nine. With forward secrecy, stealing a long-term key alone won’t unlock past sessions. That takes fresh session secrets and careful erasure. Our simple package doesn’t guarantee it.

And if the finder has a readable backup? The name is right there.

The server could see who contacted whom all along. To judge what stayed secret, ask what each observer actually has.
