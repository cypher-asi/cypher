## 01

By breakfast, Bob needs to know a name. Ten years from now, it could still be dangerous for anybody else to know it.

Alice has the name. It belongs to a confidential source. She can send it tonight, but Bob’s phone is offline. So for the next few hours, the only machine available to take delivery is a server Alice doesn’t want to tell.

Imagine running that server. You need enough information to route the delivery to Bob. You can see that Alice contacted him, and when. Those facts about the conversation are called metadata. Can you do your job without knowing what she said? That’s the question of confidentiality.

Now imagine you replace one name with another. Will Bob notice? That’s integrity. And how does Bob know it was Alice who wrote to him? For that matter, how does Alice know which phone is Bob’s? That’s authentication.

A warning from the US National Security Agency, discussed in the Cypher article, raises one more question. Suppose you make a copy tonight. What if a piece of mathematics that’s hard for you today becomes easy while the name still matters?

## 02

Let’s give you unlimited computing power right away. And let’s give Alice only four bits to hide.

A bit is a choice between zero and one. Our four bits stand in for the name. They’re one, zero, one, one. That’s the original message, or plaintext. For now, suppose Alice and Bob already share a secret instruction, called a key. Its bits are zero, one, one, zero.

Read straight down, one pair at a time. Write a one if the two bits differ, a zero if they match. This rule is exclusive or, written X O R and pronounced “zor”. The symbol is a plus inside a circle.

One against zero gives one. Zero against one gives one. Two ones match, so write zero. One against zero gives one. The encrypted message, or ciphertext, is one, one, zero, one.

Bob puts the same key underneath. One against zero, one. One against one, zero. Zero against one, one. One against zero, one. There’s the original message.

Why will that always work? A zero in the key leaves the bit above it alone. A one flips it. Flip twice, and you’re back where you started.

## 03

You’re at the server again. All you get this time is one, one, zero, one. You wonder whether Alice sent four zeros. What key would that take?

Four zeros would leave every key bit alone. So the key would have to be one, one, zero, one. Now suppose she sent four ones. They would flip every key bit. The key would have to be zero, zero, one, zero.

Pick any message. Wherever it agrees with what you saw, the key must say leave it. Wherever it disagrees, the key must say flip. That determines every key bit. You can always find a key, and you can never find a second one for that same message and that same observation.

Two choices in each of four positions give two times two times two times two, or sixteen messages. So we have sixteen explanations. But you could have sixteen explanations and still have a very good reason to prefer one. What happens to your odds?

## 04

Suppose the key is secret, and all sixteen keys have the same chance. Crucially, Alice draws the key independently of what she wants to say. Even if I told you her message, each key would still have one chance in sixteen.

Take the four zeros. Of the sixteen keys, exactly one produces what you saw. So the chance of seeing one, one, zero, one, given four zeros, is one in sixteen. Take four ones. Different winning key. Same chance. And that argument works on every path.

Now turn the question around. Given what you saw, how likely were four zeros? For that, we need to know what you believed before looking. Those starting probabilities are called your prior.

Suppose you were sure Alice would send one of those two messages, and you favored four zeros by three to one. Picture sixty-four equally weighted tickets. Forty-eight say four zeros. Sixteen say four ones. Give each group an even spread of the sixteen keys. That’s three tickets per key in the big group, one per key in the small group.

Keep only the tickets that give the observed ciphertext. Three survive from the big group. One survives from the small group. Three out of four still say four zeros. You were right to favor that guess before, and the ciphertext hasn’t helped you one bit.

Whatever weight you give any message, multiply it by one sixteenth to keep just the cases that fit. The weights started out adding to one. Now they add to one sixteenth. To turn the survivors back into probabilities, divide each surviving weight by that total. The sixteenths cancel. Every message has exactly its starting probability, even one you’d already ruled out.

## 05

We could have pinned down any other ciphertext and made the same argument. That’s perfect secrecy for a fixed message length. The observer can still guess, and can still learn things from the circumstances. But the ciphertext alone gives them no new information about the message, even with unlimited computing power.

The price is in the assumptions. We need a uniformly random secret key, independent of the message, just as long as it is, and used only once. That’s a one-time pad. For a gigabyte of data, Bob needs a gigabyte of fresh secret material. If Alice can deliver that privately every time, she’s already solved a formidable delivery problem.

Could the phones start with a short secret and manufacture a long mask instead? Yes, if we’re willing to change the promise. Someone with enough computing power could try every short key. Now we’re asking what anyone can feasibly compute.

## 06

When both ends use the same secret key, we call the encryption symmetric. Let’s follow one design, ChaCha twenty, through the first letter of a message. The message is, “Meet at nine.”

Eight bits make a byte. To write a byte compactly, split it into two groups of four bits. Each group can represent a number from zero to fifteen. We use single digits up through nine, then the letters A through F for ten through fifteen. That’s hexadecimal, or hex.

ChaCha twenty builds a square with four entries across and four down. Each entry is a word of thirty-two bits, or four bytes. Four words are fixed constants. Eight hold the secret key. That’s eight times thirty-two, or two hundred and fifty-six bits. One word counts blocks. The last three hold a number called a nonce. It can travel in public. It must be different for every message under this key.

The nonce distinguishes messages. The counter distinguishes blocks within a message. Here it starts at one. Both phones need the same starting values.

## 07

The phone takes four words at a time. Add two words, keeping only the low thirty-two bits. Mix a result into another word with exclusive or. Rotate bits, which means that bits pushed off one end come back at the other. On a little four-bit wheel, take one, zero, one, one. Rotate one place to the left. The leading one comes round to the back. You get zero, one, one, one.

The real rounds alternate groups down columns with groups along diagonals. So a change that starts in one column can reach the others. After twenty rounds, add each original word back into its corresponding result, again keeping thirty-two bits. Read out the bytes, low byte first in each word. Sixteen words times four bytes give sixty-four bytes of mask. Advance the counter for the next block, without letting it wrap around and repeat. This sequence of mask bytes is the keystream.

In the article’s test example, capital M is hex four D. That’s zero one zero zero, one one zero one. The first mask byte is hex two two. That’s zero zero one zero, zero zero one zero. Compare them. The high halves differ in the middle two places, giving zero one one zero. The low halves differ everywhere, giving one one one one. Together that’s hex six F.

Bob generates that same two two. Apply it to six F and he gets four D. He can read the M. There’s no need to send the mask itself.

## 08

Here’s another way to use a short key. The Advanced Encryption Standard, or A E S, transforms a block of sixteen bytes into another block of sixteen bytes. For a given key it’s a reversible rearrangement of all the possible blocks. Watch what happens to one tiny difference.

Start with “The source is R.” Include the spaces and the period. Now make the first T lowercase. In hex, five four becomes seven four. The first four bits change from zero one zero one to zero one one one. Just one bit has moved from zero to one.

Run both blocks with the same hundred-and-twenty-eight-bit key. Fill a four-by-four square down the columns. First, mix in the initial key with exclusive or. The two runs still differ in just one place because applying the same flip to both bits preserves whether they differ.

Now substitute each byte using a reversible lookup table. Shift the rows sideways by different amounts. Mix the four bytes in each column so each output depends on the column. Then mix in the next round key, derived from the original key.

After one round that single difference has spread to four bytes in one column. Next time the row shifts carry them into four separate columns. Mix those columns, and after round two, all sixteen bytes differ. That spreading is called diffusion.

In this version there are ten rounds. The last skips the column mixing. You can undo the layers in reverse order with the right key. At the end, fifty-nine of the hundred and twenty-eight bits differ in our two outputs. For two unrelated random blocks you’d expect about half, or sixty-four. That’s a comparison, not a rule that exactly half must change, or a proof of security.

## 09

So far we’ve asked whether the server can read. What if the server can write?

Remember that first encrypted letter, six F? Change its last bit to get six E. Bob removes exactly the same mask as before. So his last bit changes too. Four D becomes four C. The M becomes an L. The server didn’t need the key to cause that flip.

That’s why you’ll often see these names in pairs. A E S with G C M. ChaCha twenty with Poly thirteen oh five. These are authenticated encryption schemes. Alongside the ciphertext comes a short check value called a tag, made using secret key material. Bob checks the tag for this delivery before accepting any plaintext. Changing the bytes means the old tag should no longer work. To get his edit accepted, an outsider needs a valid tag for the altered delivery, something that should be infeasible to produce.

A valid tag tells Bob something about possession of a key. It doesn’t tell him whose hand held the phone. And we’ve quietly given both phones the same key. How did Alice get one to Bob while he was asleep?

## 10

Bob can do some work before going offline. He makes a pair of related keys. He publishes one and keeps the other private on his phone. They do different jobs. That’s public-key cryptography.

Suppose for a moment that Alice has the right public key. She runs a key encapsulation mechanism, or KEM. Using that key and fresh randomness, she makes two things together. One is a shared secret she keeps. The other is a package, called a KEM ciphertext, that she can leave with the server.

Come morning, Bob uses his private key to decapsulate the package. Out comes the same secret. The package can cross the network. The secret itself never has to appear there in the clear.

Alice didn’t have to wait. She used her copy of the secret last night to derive a symmetric key and protect the name. Bob can derive that same key now. There are two ciphertexts to keep straight. One establishes the secret. The other carries the content, with its nonce and tag alongside. A photograph or a large attachment can make the second much bigger without making the first grow. That’s why a single delivery uses several algorithms.

## 11

Now let’s take away the assumption. The directory hands Alice a stranger’s public key under Bob’s name. Who can open the package? The stranger. We can check every calculation we just did and find nothing wrong.

So before Alice encapsulates anything, she needs evidence. Suppose Bob buys a new phone. He signs a statement that says, “This is my phone’s public key,” including the actual key in the statement. He signs with his private identity key. Alice checks the statement and digital signature with a public identity key she already trusts for Bob. Substitute a different phone key in the statement and the signature should fail.

Why an identity key as well as a phone key? So there’s something that can vouch for a change. But if Alice gets her very first copy of that identity key from the same untrusted directory, a stranger could supply both keys and sign the statement too. Where does trust begin?

## 12

One afternoon, before all this, Alice and Bob meet. They compare a fingerprint on their phones. That fingerprint comes from a cryptographic hash, a function that mixes input bytes into a fixed-length result called a digest. The same bytes always give the same digest. This time the bytes represent a public key.

For example, the article takes a thirty-two-byte sample key beginning in hex eight five two zero. Its hash, using the function called SHA two fifty-six, begins three zero zero C. Here the digest itself is also thirty-two bytes. A fingerprint gives them a standard representation to compare. It needn’t literally be shorter than the key.

A short prefix is handy for following our example. It wouldn’t be enough to establish trust. There are only sixteen choices for each hex digit. Four digits give just sixty-five thousand five hundred and thirty-six possibilities. With a well-chosen hash and a long enough fingerprint, finding another key matching the one they actually compare should be out of practical reach.

That meeting ties a key to Bob. Alice can now check Bob’s authorization before she sends. Bob would need evidence about Alice as well to authenticate her. Anyone can use his public key to make a package.

## 13

A public fingerprint is meant to be compared. A traffic key has to stay secret. How do two phones turn one shared secret into several keys without exchanging them?

A key derivation function like H K D F first extracts key material from the secret, then expands it with information about the job it’s for. Both phones use the same inputs, including the same label, “Alice to Bob.” In the article’s example the resulting key starts with hex E B C nine. Alice uses it to send. Bob uses it to receive.

Now both use the label “Bob to Alice.” Same starting secret, different label. The reply key starts A one eight seven. The labels can be public. The secret can’t. Changing labels separates uses. It doesn’t create more underlying randomness.

If someone says they have a two-hundred-and-fifty-six-bit root secret, divide by eight bits per byte. That could simply mean thirty-two random bytes. An application might derive a symmetric key, or use derived bytes as the starting seed for a public-key algorithm. Nothing about the length alone says an elliptic curve is involved.

So what is a curve doing in this story? A signature names a job. A curve names a piece of mathematics. To see how different mathematics can do the same job, let’s build a few systems small enough to check by hand. None of these little numbers would keep a real name safe.

## 14

Four hours after ten, the clock says two. Fourteen and two differ by one complete turn of twelve. We say fourteen is congruent to two, modulo twelve. Three horizontal lines mean congruent. The modulus, twelve, tells us how many positions make a turn. We’ll call the starting position zero.

Multiplication wraps too. Five times five is twenty-five. On a clock of twenty-three positions, subtract twenty-three and you’re at two. We can drop whole turns as we go, because multiplying a whole turn by a whole number still gives whole turns.

A little raised number is an exponent. Five to the third power means three copies of five multiplied together. On our twenty-three clock we already have five squared. It’s two. Multiply once more by five and we’re at ten. Going forward is easy. Could someone arrange a second power that takes us back?

## 15

That’s the trick in R S A. Start with two different primes. A prime is a whole number greater than one whose only positive divisors are one and itself. Keep five and eleven secret. Publish their product, fifty-five, as the clock size.

There’s another number we can count easily if we know the factors. How many positions share no factor greater than one with fifty-five? Among one through fifty-five there are eleven multiples of five and five multiples of eleven. We’ve excluded fifty-five twice, so add one back. Fifty-five minus eleven minus five plus one is forty. That’s also five minus one times eleven minus one, with each subtraction done first.

Euler’s theorem says that if our starting number shares no larger factor with the clock size, raising it to that count gives one on the clock. Seven qualifies. So seven to the fortieth leaves one, modulo fifty-five.

Here’s an intuition for why. Multiply all forty qualifying positions by seven and wrap. They still qualify. They can’t collide, because seven has no factor in common with fifty-five, so if two products differ by whole turns, the original positions already differed by whole turns. We’ve just shuffled the same forty entries. Multiply the whole list together before and after. The products must match on the clock. The new one contains forty extra factors of seven. Cancel the common product, which also shares no larger factor with fifty-five. Those forty sevens together must act like one.

## 16

Now we want the two powers in succession to leave one extra copy of seven after all those groups of forty. Powers of powers multiply their exponents. Choose three as the public exponent. Try one more than a multiple of forty. Forty-one won’t divide evenly by three. Eighty-one will. Three times twenty-seven is eighty-one. So twenty-seven undoes three on the exponent clock of forty. Keep twenty-seven private.

Encrypt seven. Seven cubed is three hundred and forty-three. Six turns of fifty-five use up three hundred and thirty. The ciphertext is thirteen.

Decrypt by raising thirteen to the twenty-seventh power, still modulo fifty-five. We can check without writing a huge number. Thirteen squared is a hundred and sixty-nine, leaving four. Square again for the fourth power, sixteen. Square that for the eighth, two hundred and fifty-six, leaving thirty-six. Square again for the sixteenth, twelve hundred and ninety-six, leaving thirty-one.

Twenty-seven is sixteen plus eight plus two plus one. Multiply those four results. Thirty-one times thirty-six leaves sixteen. Times four gives sixty-four, leaving nine. Times thirteen gives a hundred and seventeen, leaving seven.

And here’s why we knew it would. Seven to the eighty-first is seven to the fortieth, twice multiplied together, times seven. One times one times seven. Notice the two clocks. Forty helped us choose the powers. Fifty-five carried the message.

Anyone can factor fifty-five. Real R S A uses primes hundreds of digits long. An efficient way to factor a real public modulus would let you reconstruct a private key. And raw powers alone aren’t a safe system. Carefully designed encodings turn this arithmetic into different tools. R S A with O A E P for encryption. R S A with P S S for signatures.

## 17

Here’s a different goal. Instead of one person undoing the other’s operation, can they each do one operation in private and end up at the same place? That’s the idea of Diffie–Hellman.

Use the twenty-three clock again. Everyone knows the starting number, five. Alice keeps the number six private, and Bob keeps fifteen private. Each sends a power of five.

We have five squared equal to two on this clock. Square again to get five to the fourth, four. Alice needs the sixth power. Four plus two makes six, so multiply the fourth power by the second. Four times two gives eight. That’s what Alice sends.

Bob squares the fourth power to get the eighth power, sixteen. Fifteen is eight plus four plus two plus one. So multiply sixteen by four, leaving eighteen. Times two leaves thirteen. Times five gives sixty-five, leaving nineteen. That’s what Bob sends.

## 18

Alice receives nineteen and raises it to her private power, six. Nineteen squared is three hundred and sixty-one, leaving sixteen. Sixteen squared leaves three. Multiply three by sixteen for the sixth power. Forty-eight leaves two.

Bob receives eight. Its square leaves eighteen. Squaring eighteen gives three hundred and twenty-four, leaving two. Squaring two gives four. For the fifteenth power, multiply four, two, eighteen and eight. Four times two times eighteen is a hundred and forty-four, leaving six. Six times eight leaves two again.

That agreement was built in. Alice took five to the fifteenth and raised it to the sixth. Bob took five to the sixth and raised it to the fifteenth. Either way, five to the ninetieth. Neither private exponent crossed the network.

What could you do with the public eight? Multiply by five again and again, wrapping at twenty-three. Five, two, ten, four, twenty, eight. It took six steps. You’ve found Alice’s exponent. Going back from the result to the exponent is called taking a discrete logarithm.

These powers visit all twenty-two nonzero positions before repeating. They form a group, a collection with a rule for combining members. You can regroup operations, there’s a neutral member, here one, and every member has an inverse that takes it back to neutral. In a suitable large group, finding the exponent is believed hard for classical computers. Computing the shared result from just the public values is the related problem the exchange needs to be hard. Finding the exponent would be enough. We can’t simply assume it’s the only possible route.

And the bare exchange still needs authentication. The two sides have to know whose public values they got.

## 19

Can we keep that idea and swap out the group? Imagine a point described by two numbers. The first, x, measures across. The second, y, measures up. Keep only the points where y squared equals x cubed plus twice x plus two. This is an elliptic curve.

Start on ordinary graph paper. For each x where the right side is positive, there’s a positive square root and a negative one. So the graph mirrors itself across the horizontal axis.

Here, adding points has a special meaning. Pick two points, draw a line through them, and find where it meets the curve again. Why expect a third meeting? A line gives y as a slope times x plus a constant, unless it’s vertical. Square that and you have at most an x squared term. Set it equal to the curve’s cubic expression and you have a cubic equation. Two roots are already accounted for. The third gives the remaining intersection, counting repeated contacts.

Now reflect that third point across the horizontal axis. That’s the sum. To add a point to itself, slide the second point in until the line becomes a tangent, a line matching the curve’s direction there. The touch counts twice.

A point and its mirror give a vertical line. We give their sum a special place called the point at infinity. It acts like zero. Add it to any point and nothing changes.

## 20

We need a rule a phone can use without drawing. Call the slope m. If the two horizontal coordinates are x one and x two, the third is m squared minus x one minus x two. Here’s where that comes from. Move the squared line to the other side. The cubic starts with x cubed minus m squared times x squared. If we wrote it as three factors, x minus each root, the coefficient of x squared would be minus the sum of those roots. So the three horizontal coordinates add to m squared.

For the height, start at the first point and follow the slope to the third. Then reverse the sign for the reflection. That’s all algebra. Now we can do it on a clock.

Put both coordinates on a seventeen-position clock. Keep pairs for which the two sides of the equation have the same remainder. The curve becomes a scatter of dots. Let’s start at the point we’ll call G, five across and one up. One squared is one. Five cubed plus twice five plus two is a hundred and twenty-five plus ten plus two. A hundred and thirty-seven is eight turns of seventeen plus one. G fits. So does its mirror, five and sixteen, because sixteen acts like minus one.

## 21

To double G we need the tangent slope. On the ordinary curve, nudge x by a tiny step. In the cube, the terms with just one step contribute three times x squared times the step. The linear part contributes two times the step. On the left, squaring y gives a first change of twice y times the change in height. Divide by the step and take the limit. The terms with extra steps disappear. So the slope, change in height per step, is three x squared plus two, all divided by twice y.

Carry that formula, not the tiny steps, onto the clock. At five and one, the numerator is three times twenty-five plus two, or seventy-seven. That leaves nine. The denominator is two. How do you divide by two on a clock? Multiply by a number that undoes multiplication by two. Two times nine is eighteen, which leaves one. So nine is the inverse of two. On a prime clock like seventeen every nonzero position has an inverse.

Nine times nine is eighty-one, leaving thirteen. That’s our slope. Square thirteen and subtract five twice. A hundred and fifty-nine leaves six. For the height, travel from five across to six across. Up thirteen from one takes us to fourteen. Reflect fourteen to minus fourteen, which is three. Twice G is six, three.

For three G, join G to twice G. The rise is three minus one, the run is six minus five. So the slope is two. Four minus five minus six is minus seven, or ten on the clock. From five to ten is five steps. Start at height one, add twice five and get eleven. Reflect it to six. Three G is ten, six.

## 22

Keep adding G. We visit eighteen ordinary points. The eighteenth is five, sixteen, the mirror of G. One more addition brings us to the special zero. The first positive number of copies that gets us there is called the order of G. Here it’s nineteen.

In curve descriptions, lowercase p usually names the prime for the coordinate clock. Here, seventeen. Lowercase n names the order of the base point. Here, nineteen. Coordinates wrap at seventeen. Counts of G wrap at nineteen.

Call a private count k. The public point, Q, is k copies of G added together, written k G. We don’t need to take every step. For thirteen G, double G to get two G. Double again for four G, then eight G. Add eight G and four G, then G. Eight plus four plus one is thirteen. Even a very large count only needs one doubling per additional binary place, plus the selected additions.

Going backwards, given G and Q, find the count within one cycle. That’s the elliptic-curve discrete logarithm problem.

## 23

Try the exchange again. Alice chooses three and publishes three G, ten, six. Bob chooses seven. Four G plus two G plus G takes him to seven G, the point zero, six. A zero horizontal coordinate doesn’t make that point the group’s zero.

Alice takes three copies of Bob’s seven G. Bob takes seven copies of Alice’s three G. Each gets twenty-one G. Remove one full cycle of nineteen and we’re at two G, six, three. They can use the agreed result to derive key material. That’s elliptic-curve Diffie–Hellman. X two five five one nine is a widely used curve-based key-agreement function. It uses a different, far larger curve and specified rules for handling the inputs and output.

## 24

Now Alice wants to sign a message so Bob can check it in public. Here’s a simplified picture of the Ed D S A family, which includes Ed two five five one nine. Give Alice a separate signing key. Her private number is k and her trusted public point is Q, equal to k G.

For this message she uses a secret number, little r. She publishes a commitment, capital R, equal to little r copies of G. She hashes that commitment, her public key and the message together, turning the digest into a number called the challenge, e. That ties the challenge to this particular combination.

Her response, s, is little r plus e times k, reduced modulo the order of G. Bob gets the commitment and response. He recomputes the challenge himself. He can’t see either secret number. But he can ask, does s G equal capital R plus e copies of Q?

Expand the left side. Little r plus e times k, all times G, gives little r G plus e times k G. The first part is capital R. The second is e times Q. Reducing the response by a full cycle changes no point.

Try k equal to four, little r equal to five, and suppose the challenge is six. Five plus six times four gives twenty-nine. Subtract nineteen to get ten. Bob compares ten G with five G plus twenty-four G. They agree. Suppose a changed message gives challenge seven. The right side becomes thirty-three G, or fourteen G. That’s not ten G. With real parameters a changed message should fail verification. Our tiny challenge space would never do.

Real Ed D S A specifies how to derive the per-message secret and encode and check the values. E C D S A is another signature system, with a different signing equation but the same kind of point arithmetic.

## 25

How much work is hidden by the words “two hundred and fifty-six bits”?

For a uniformly random symmetric key, two options at each of two hundred and fifty-six places give two to the power two hundred and fifty-six possibilities. With a reliable way to recognize the answer and no shortcut, searching distinct keys would take about half that many guesses on average.

A public point on the curve called P two fifty-six gives you more structure. Think of arranging a long list of counts into a square. Each count is a row number times the width, plus a column offset. One list can hold the small offsets times G. Another can start at the target and step back one row’s worth of G at a time. Where they meet, the row and offset together give the count. You’re matching two lists of roughly the square root of the size, rather than walking every cell. That version would require enormous storage.

Generic classical methods for this curve take roughly two to the hundred and twenty-eighth power in group operations. Why a hundred and twenty-eight? Square that power of two and the exponents add to two hundred and fifty-six. On a scale marked by exponents, one more notch doubles the work. And a group operation and a key guess aren’t necessarily the same cost.

There’s one more P you might have heard about. Capital P versus N P asks about yes-or-no problems. If a yes answer can be checked efficiently given suitable evidence, can the answer always be found efficiently too? Here efficient means the work grows at most like a fixed power of the input length. A shortcut for one popular curve could affect millions of devices without answering that general question.

## 26

What if, instead of hiding a count of points, Bob hides two numbers in plain-looking sums?

Call the numbers x and y. Bob secretly chooses three and five. Work modulo seventeen. Twice x plus y gives six plus five, eleven. And x plus twice y gives three plus ten, thirteen.

Publish those exact results and we can undo the puzzle. Double the first equation. Four x plus two y gives twenty-two. Subtract the second equation. Both copies of y disappear. Three x is nine, so x is three. Put it back into the first equation. Eleven minus six gives five.

Now, before publishing, Bob adds one to the first result and subtracts one from the second. He publishes the multipliers and two twelves, not the errors. Repeat the old calculation. Twice twelve minus twelve gives twelve. Three x equals twelve suggests x is four. Twelve minus eight suggests y is four too. A perfectly neat solution to the wrong equations.

You could still guess the errors or try all seventeen times seventeen possible pairs. But stretch the secret into a long list, take many such sums with fresh small errors, and choose the parameters carefully. Recovering the secret becomes a problem called learning with errors. Its difficulty is connected to the geometry of lattices.

## 27

A vector is an ordered list of numbers. In a plane we can picture two entries as a move across and a move up. Take one move of four across and one up, and another of one across and three up. Repeat either move any whole number of times, including backwards. All the landing places together form a lattice.

One of the first move and two of the second put you at four plus two across and one plus six up. Six, seven. Now I hand you a point at six point six five, six point four. It’s off the grid. Which landing place is closest?

Six, seven is just point six five away horizontally and point six vertically. Square those gaps and add. Point four two two five plus point three six is point seven eight two five. That’s less than one, so even the straight-line distance is under one step of the coordinate scale. You can see the other grid points are farther away.

This is a way to picture a small error hiding an exact structure. The real problem isn’t a two-dimensional hunt for the nearest dot. In hundreds of dimensions, for the hard instances behind these designs, no efficient general solution is known, even using quantum computation. That’s a reason to study these systems, not a guarantee against discovery.

## 28

Here’s the difficulty for a designer. If an error is good at obscuring the secret, why doesn’t it ruin Bob’s answer too?

The standard called M L KEM uses a structured form of this noisy arithmetic to establish a secret. Let’s isolate the cancellation at its heart. Use ordinary numbers in place of its arrays for a moment. Suppose a public value is a multiplier times Bob’s secret, plus a small error. Alice multiplies that public value by a fresh small number and adds an encoded bit. She also supplies the multiplier times her fresh number.

Bob multiplies that second part by his secret and subtracts it from the first. The large product of multiplier, secret and fresh number occurs once with each sign. What’s left is the encoded bit plus the error times the fresh number. Real encapsulation includes more noise, compression and checks. This little cancellation just explains why the result can be close without being exact.

Take the clock in the article. It has three thousand three hundred and twenty-nine positions. Encode zero at zero. Put one about half a turn away. Half of three thousand three hundred and twenty-nine is one thousand six hundred and sixty-four and a half. Round up to one thousand six hundred and sixty-five.

Suppose the remaining error is plus a hundred and seventy. We land at one thousand eight hundred and thirty-five. That’s a hundred and seventy from the one mark. The shorter way back to zero goes forward through the wrap, another fourteen hundred and ninety-four positions. One is nearer. Bob reads one.

A quarter turn is about eight hundred and thirty-two positions. Small errors well inside that margin leave the intended mark nearest. Cross the boundary and the reading can be wrong. The parameters make such failures extremely unlikely. This is how a little uncertainty can survive the arithmetic without usually surviving the decision.

## 29

Can related mathematics check a signature? Yes. The standard is called M L D S A. Let’s work through the cancellation again, this time in public.

A matrix is a table of numbers. To multiply it by a vector, take each row in turn, multiply matching entries and add them up. Each row makes one entry of the answer.

Call our matrix A. Its rows are three, one, and four, two. Let the signing secret, s, be one, minus one. The first row gives three minus one, or two. The next gives four minus two, also two. In our stripped-down picture, publish A and that product, A s. Real public information is related to that product, not this easily solved pair of equations.

The signer uses a fresh masking vector, y. Take five, two. The product A y is fifteen plus two, then twenty plus four. Seventeen, twenty-four. Think of that as the commitment. From the message and commitment comes a challenge, c. Let’s use three.

The response, z, is y plus c times s. Five plus three makes eight. Two plus three times minus one makes minus one. Send the response and challenge.

What can the verifier reconstruct? Multiply A by z. Twenty-four minus one gives twenty-three. Thirty-two minus two gives thirty. Subtract c times the public product. That’s six from each entry. Out come seventeen and twenty-four. The verifier can use that commitment with the message to check the challenge again.

It works because A applied to y plus c times s gives A y plus c times A s. Take away c times A s and only A y remains. The cancellation explains the match, not security. The full design needs size limits, rounding, hints to reconcile rounded values, and rules for throwing out unsuitable responses. Otherwise the pattern across many signatures could gradually give away the signing secret.

Both lattice standards run on ordinary computers. It’s the attacks they were designed to withstand that include quantum ones.

## 30

Let’s see just how different two ways of signing can be. Can we sign with a hash alone? Start with a message that’s just one bit.

Alice picks two independent random secrets. Call them s zero and s one. The little numbers are labels, not powers. She publishes their hashes in that order. Bob needs a trusted copy of that ordered pair before she signs.

To sign one, she reveals s one. Bob hashes the revealed bytes and compares the result with the second published value. In our sample it begins seven D seven D. To sign zero instead, she’d reveal s zero, whose hash starts one D B D. Bob compares the entire digest in either case.

Seeing the secret for one doesn’t supply an input that hashes to the first value. Finding such an input should be infeasible. But suppose Alice signs zero as well. You now have both secrets. You can present either answer yourself. That’s the idea, and the limitation, of a Lamport one-time signature.

## 31

If Alice needs a million one-time keys, must Bob trust a million separate records? Let’s start with four.

Imagine four leaves, A, B, C and D, each representing a public key by its hash. Put A followed by B into the hash function. Put C followed by D into it separately. Then hash the two results together, left first. That last digest is the root of a Merkle tree. Bob keeps a trusted copy of the root.

Now he checks a signature with the first public key. He can compute A from that key. How does he know it’s one Alice committed to? Give him B. He can compute the left branch. Give him just the digest of C followed by D. He doesn’t need either of those leaves separately. Put the two branches together, hash again, and compare with his trusted root. A match authenticates the leaf under our hash assumptions. He still has to check the signature itself.

Every extra level doubles the number of leaves but adds only one sibling digest to the path, with its position. Two levels cover four leaves. Ten cover a thousand and twenty-four. Twenty cover a thousand and twenty-four squared, or one million, forty-eight thousand, five hundred and seventy-six. Just twenty sibling hashes.

The standard called S L H D S A uses more efficient hash-based signing components and a hierarchy of trees. Compare the three choices. Hashes in S L H D S A. Lattices in M L D S A. Curves in Ed two five five one nine. For Bob they answer the same immediate question. Does this signature verify with the public information I trust?

## 32

It’s morning. Bob’s phone comes online. It recovers the shared secret, derives the receiving key and checks the tag. He reads the name. The server never did. We’re a few hours into a promise that has to last ten years.

Let’s try five ways that promise could fail. First, somebody finds a mathematical shortcut.

Here’s what the Cypher article reports. On December second, twenty twenty-six, the N S A urged owners and operators of U S national security systems to accelerate their transition to post-quantum cryptography. On December fifth, Anthropic and Open A I said their researchers had separately found mathematical weaknesses underlying some internet cryptography while testing unreleased models.

According to their statement, they withheld the methods, said the findings didn’t affect the post-quantum standards from the National Institute of Standards and Technology, or NIST, and assessed that the public faced no immediate threat. Neither announcement named the affected systems. That doesn’t establish the practical cost of recovering a real P two fifty-six private key.

But we can ask which key a hypothetical shortcut would expose. Recover the secret behind a recorded exchange and an old conversation could become readable. Recover Bob’s identity signing key and somebody could authorize a new phone in his name. That could redirect the next message. Forging an authorization doesn’t, by itself, decrypt last night’s copy.

## 33

Second, somebody can record the exchange and wait.

Shor’s algorithm gives a sufficiently capable fault-tolerant quantum computer an efficient way to factor integers and solve discrete logarithms. Fault-tolerant means it can keep the calculation reliable despite errors. Remember what the factors gave us in R S A, and what the hidden count gave us on the curve. Those are exactly the kinds of secrets at stake. This isn’t a claim that such a machine is available today, or that the algorithm undoes every kind of encryption.

The recorder doesn’t need that machine tonight. The N S A notice cited by Cypher says adversaries are already collecting traffic. Keep the public exchange and the encrypted delivery. If later advances let the observer reconstruct the necessary keys while the name still matters, the damage is done. That’s harvest now, decrypt later.

Install better software tomorrow and you can protect later exchanges. You can’t install it on the copy someone took last night. The clock that matters here measures the lifetime of the secret, not the time the server spent waiting for Bob.

## 34

Third, Alice trusts the wrong key. Let’s go back to the moment the screen said, “Bob changed phones.”

The directory offers a substitute key. If Alice accepts it without good evidence, she encapsulates to the stranger, derives her traffic key and encrypts the name. The stranger decapsulates with the matching private key, derives exactly that traffic key and reads the message. Even the tag checks out.

Stop just before Alice sends. What authorized the change? Was there a valid signature tied to an identity she already trusted? If the evidence is missing, does the app stop and let her verify the change, or send anyway? That decision can determine who reads the next line.

## 35

Fourth, the software repeats something that was meant to be fresh, or draws it from a predictable source.

Take our first message, one zero one one, and its mask, zero one one zero. The ciphertext was one one zero one. Now use that mask again with four ones. Flipping every mask bit gives one zero zero one.

Compare the two ciphertexts, one one zero one and one zero zero one. Only the second position differs. Their exclusive or is zero one zero zero. Now compare the two original messages, one zero one one and four ones. Only the second position differs there too. Again, zero one zero zero.

Why do the two comparisons agree? We can group the bits in any order because exclusive or just counts whether the number of ones is odd. The two identical mask bits cancel at every position. What’s left is the exclusive or of the two plaintexts. That’s a relationship, not automatically both messages. It’s already more information than the observer should have.

For ChaCha twenty, a fresh nonce per message under the same key keeps the same counter positions from reusing a mask. With A E S G C M, repeating a nonce under a key can undermine both confidentiality and authentication.

And the problem can start before encryption. In twenty fourteen, NIST moved to remove a random-number generator called Dual E C D R B G from its recommendations. Someone with secret knowledge about its parameters might be able to predict its output. That earlier controversy involving the N S A concerned how secrets were generated. Even a perfectly functioning cipher offers little protection if somebody can predict the key.

## 36

Fifth, somebody gets Bob’s phone. It’s year nine. There’s still a year to go.

Suppose the finder gets only a long-term identity key. In a system with forward secrecy, later compromise of a long-term key alone doesn’t reveal earlier session keys. A session key protects a particular stretch of conversation. To get that protection, the protocol has to bring in fresh secrets and erase the ones it no longer needs.

Think back to our simple delivery model. If the same long-lived private decapsulation key can still open an old recorded package, keeping that key around and deleting only the traffic key won’t do. The traffic key can be derived again. We didn’t get forward secrecy just by drawing a KEM.

Now suppose the phone still has a key that opens the old archive, and the finder has that archive. The finder can decrypt it. Or suppose there’s a readable backup of the conversation. There’s nothing left to decrypt. Erasing a session key can’t erase a name from a saved copy.

## 37

Three people say, “I have the message.”

One has a recording of the traffic. One stole an identity key years later. One has a readable backup.

Only the third is certain to have the name.

So when a system calls itself encrypted, or even post-quantum, put yourself back in the observer’s seat. Given exactly what this person has, what would they still need to learn the secret?
