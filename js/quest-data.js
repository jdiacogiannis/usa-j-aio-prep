/* Quest lessons for Rook. One small idea, then the player does it. */
(function (root) {
root.JAIO_LESSONS = [
  {
    id: "math",
    name: "Pebble Beach",
    module: "math",
    blurb: "Lists, balance points, and chances.",
    gate: "Rook is in a crate. He cannot even count the lights yet.",
    bossTitle: "Beach exam",
    bossNeed: 4,
    reward: "sail",
    rewardLine: "The sail locks on. Loop Lagoon is next, and Rook still follows orders badly.",
    lessons: [
      {
        id: "m1", title: "Three lights", part: "eye", skill: "Reads a photo as a list",
        hook: ["Three lights, always in this order: ears, collar, indoors.", "On is 1. Off is 0. That list is a vector. Order is the whole trick."],
        picture: "lights",
        plays: [{ type: "lamps", labels: ["ears", "collar", "indoors"], target: [0, 1, 1], say: "New photo: no ears, collar on, indoors. Set the lights." }],
        checks: [
          { q: "Ears on, collar on, indoors off. Which list is that?", choices: ["[1, 1, 0]", "[1, 0, 1]", "[0, 1, 1]"], answer: 0,
            whys: ["Ears, then collar, then indoors: 1, 1, 0.", "That list turns indoors on and the collar off.", "That list turns the ears off. This photo has ears."] },
          { q: "Is [0, 1, 1] the same photo as [1, 1, 0]?", choices: ["No. The slots moved.", "Yes. Same numbers, so same photo.", "Yes, if you add them."], answer: 0,
            whys: ["Same numbers in a different order are a different photo. Slot 1 is always ears.", "The numbers match only if you ignore which slot is which. Rook will not.", "Adding is a different move. It does not make two lists the same."] }
        ],
        scene: "The eye snaps open. Rook can tell two photos apart, as long as nobody shuffles the slots."
      },
      {
        id: "m2", title: "Add the moves", part: "wheels", skill: "Adds two moves",
        hook: ["A move is a list too: right, then up.", "Adding two moves means adding each slot. The landing square is the sum."],
        plays: [{ type: "grid", say: "Add the moves [2, 0] and [0, 1]. Right, then up. Tap the square where you land.", target: [2, 1] }],
        checks: [
          { q: "[1, 2] + [3, −1] lands on which list?", choices: ["[4, 1]", "[4, 3]", "[3, 1]"], answer: 0, calc: { op: "add", a: [1, 2], b: [3, -1] },
            whys: ["1+3 = 4 and 2+(−1) = 1. Slots stay in their lanes.", "3 would be 2+1, which adds the wrong slots together.", "That drops a 1 from the first slot."] },
          { q: "Rook walks [2, 2], then [−2, 1]. Where is he?", choices: ["[0, 3]", "[0, 1]", "[4, 3]"], answer: 0, calc: { op: "add", a: [2, 2], b: [-2, 1] },
            whys: ["2+(−2) = 0 and 2+1 = 3.", "The up slots are 2 and 1, not 2 and −1.", "4 would be if both right-moves were positive."] }
        ],
        scene: "Wheels bolt on. He rolls to the sum, not just the first move."
      },
      {
        id: "m3", title: "The balance point", part: "gauge", skill: "Finds a mean",
        hook: ["The mean is the balance point of a list.", "Add the numbers. Divide by how many there are."],
        plays: [{ type: "sliders", mode: "mean", say: "Dots sit at 2, 4, 6, and 8. Sum 20, count 4. Park the marker on the mean.", values: [2, 4, 6, 8], start: 2, min: 2, max: 8, step: 1 }],
        checks: [
          { q: "Mean of 4, 8, 8, and 12?", choices: ["8", "32", "4"], answer: 0, calc: { op: "mean", values: [4, 8, 8, 12] },
            whys: ["32 ÷ 4 = 8. The 32 was the sum, before dividing.", "32 is the sum. The mean still divides by 4.", "4 is the smallest number, not the balance point."] },
          { q: "Mean of 1, 1, and 1?", choices: ["1", "3", "0"], answer: 0, calc: { op: "mean", values: [1, 1, 1] },
            whys: ["3 ÷ 3 = 1. Repeating a number does not move the mean.", "3 is the sum, not the mean.", "The dots are not at zero."] }
        ],
        scene: "A gauge locks onto his chest and sticks at the balance point."
      },
      {
        id: "m4", title: "Same mean, bumpier road", part: "springs", skill: "Sees spread",
        hook: ["Two lists can share a mean and still look different.", "Spread is how far the dots sit from the balance point. Adding 10 to every dot moves the mean and leaves the gaps alone."],
        plays: [
          { type: "spread", say: "Both rows balance at 4. Tap the row that is more spread out.", rows: [{ id: "A", dots: [4, 4, 4, 4] }, { id: "B", dots: [1, 4, 7] }], answer: "B" },
          { type: "pick", say: "Add 10 to every dot in the bumpy row: 11, 14, 17. Did the gaps change?", choices: [
            { text: "No. The whole row slid, and the gaps stayed.", ok: true },
            { text: "Yes. Bigger numbers mean more spread.", ok: false },
            { text: "The mean is still 4.", ok: false }
          ]}
        ],
        checks: [
          { q: "Which list is more spread out?", choices: ["0, 5, 10", "5, 5, 5", "They match"], answer: 0,
            whys: ["0 and 10 sit far from 5. The other list never leaves 5.", "Every dot is on the mean. That is no spread.", "One list is a pile, the other is a stretch."] },
          { q: "Numbers 1, 1, 5, 5. Mean is 3. Squared steps from the mean: 4, 4, 4, 4. Population variance divides by 4. What is it?", choices: ["4", "16", "2"], answer: 0, calc: { op: "popvar", values: [1, 1, 5, 5] },
            whys: ["16 ÷ 4 = 4. That is the average squared step.", "16 is the sum of the squared steps, before you divide.", "2 is the square root, the standard deviation, not the variance."] }
        ],
        scene: "Springs go on the wheels. Same average, bumpier road. He feels the bumps now."
      },
      {
        id: "m5", title: "Matching slots", part: "antenna", skill: "Dot product",
        hook: ["Line the lists up. Multiply each pair of slots. Add those products.", "That score is the dot product. Big means they point the same way. Zero means they don't agree at all."],
        plays: [{ type: "pairs", say: "Tap each matching pair, then the sum.", a: [2, 1], b: [3, 4] }],
        checks: [
          { q: "[1, 2, 3] · [4, 0, −1] equals what?", choices: ["1", "10", "0"], answer: 0, calc: { op: "dot", a: [1, 2, 3], b: [4, 0, -1] },
            whys: ["1·4 + 2·0 + 3·(−1) = 4 + 0 − 3 = 1.", "10 is a different pair. Nothing here adds to 10.", "Zero would mean every product cancelled. 4 and −3 do not."] },
          { q: "[3, 1] · [1, −3] equals what?", choices: ["0", "6", "4"], answer: 0, calc: { op: "dot", a: [3, 1], b: [1, -3] },
            whys: ["3·1 + 1·(−3) = 0. These point at right angles.", "6 would drop the minus sign.", "4 is 3+1, which adds slots from the same list."] }
        ],
        scene: "An antenna twitches. Rook can feel when two lists point the same way."
      },
      {
        id: "m6", title: "Do the edges match?", part: "hatch", skill: "Checks matrix shapes",
        hook: ["A matrix is a stack of lists. Rows by columns, like 2×3.", "You can multiply A by B only when A's width equals B's height. The answer is A's height by B's width."],
        plays: [{ type: "shapes", say: "Which product is legal, and what shape comes out?", rounds: [
          { a: [2, 3], b: [3, 2], choices: ["2×2", "3×3", "no"], answer: 0 },
          { a: [2, 3], b: [2, 3], choices: ["2×3", "no", "3×2"], answer: 1 }
        ]}],
        checks: [
          { q: "A is 3×5 and B is 5×2. What is AB?", choices: ["3×2", "5×5", "no"], answer: 0, calc: { op: "shape", a: [3, 5], b: [5, 2] },
            whys: ["Inner edges are both 5, so it multiplies. Outer edges give 3×2.", "5×5 multiplies the inner numbers. The answer uses the outer ones.", "The inner edges match, so this one is legal."] },
          { q: "A is 4×4 and B is 4×1. What is AB?", choices: ["4×1", "4×4", "no"], answer: 0, calc: { op: "shape", a: [4, 4], b: [4, 1] },
            whys: ["Width 4 meets height 4. The answer has 4 rows and 1 column.", "4×4 is A's shape, not the product.", "The inner edges match, so it is legal."] }
        ],
        scene: "A hatch on his side opens only when the edges match. He stops forcing bad multiplies."
      },
      {
        id: "m7", title: "One square of the product", part: "arm", skill: "Multiplies a row by a column",
        hook: ["One square in the answer is a dot product.", "Take one row of A and one column of B. Multiply slots. Add."],
        plays: [{ type: "pairs", say: "This row meets this column. Tap the pairs, then the square's value.", a: [1, 0, 2], b: [1, 2, 0] }],
        checks: [
          { q: "Row [0, 3, 1] meets column [1, 2, 0]. What is that square?", choices: ["6", "0", "5"], answer: 0, calc: { op: "dot", a: [0, 3, 1], b: [1, 2, 0] },
            whys: ["0·1 + 3·2 + 1·0 = 6.", "The middle product is 6, not zero. The zeros are the other slots.", "5 adds 3 and 1 and a 1 and skips the multiply."] },
          { q: "Row [1, 0, 2] meets column [4, 0, 1]. What is that square?", choices: ["6", "4", "8"], answer: 0, calc: { op: "dot", a: [1, 0, 2], b: [4, 0, 1] },
            whys: ["1·4 + 0·0 + 2·1 = 6.", "4 is only the first product. The last slot still adds 2.", "8 would be 4+2+2, an extra 2."] }
        ],
        scene: "An arm snaps out, grabs a row and a column, and smacks them into one number."
      },
      {
        id: "m8", title: "About half", part: "coin", skill: "Multiplies independent chances",
        hook: ["A fair coin is heads about half the time. Ten flips are not always five.", "If two things don't affect each other, multiply the chances."],
        plays: [{ type: "coin", say: "Flip the coin 8 times. Watch the count. It wobbles around half.", need: 8 }],
        checks: [
          { q: "Fair coin and fair die, independent. Chance of heads and a 6?", choices: ["1/12", "1/2", "1/6"], answer: 0, calc: { op: "mul", a: "1/2", b: "1/6" },
            whys: ["(1/2) × (1/6) = 1/12.", "1/2 is only the coin. The die still has to land on 6.", "1/6 is only the die."] },
          { q: "Two fair coins, independent. Chance both are heads?", choices: ["1/4", "1/2", "1"], answer: 0, calc: { op: "mul", a: "1/2", b: "1/2" },
            whys: ["(1/2) × (1/2) = 1/4.", "1/2 is one coin. The second coin can still spoil it.", "Both heads is not guaranteed."] }
        ],
        scene: "A coin slot clicks into his chest. He bets only when the chance is real."
      },
      {
        id: "m9", title: "After you know", part: "door", skill: "Updates a chance",
        hook: ["A chance can change once you know something.", "That new chance is conditional: the chance of A given B."],
        plays: [{ type: "marbles", say: "3 red, 2 blue. Tap a red one. Rook keeps it. Then say the chance the next is red.", red: 3, blue: 2 }],
        checks: [
          { q: "After that red marble leaves, why is the chance 1/2 and not 3/5?", choices: ["2 red and 2 blue are left.", "The bag forgot the first draw.", "Red got more likely."], answer: 0,
            whys: ["One red left the bag. 2 red out of 4 marbles is 1/2. 3/5 was the chance before the draw.", "The missing marble stays missing. The bag remembers.", "A red left, so red got less likely, not more."] },
          { q: "4 red and 1 blue. Remove one red. Chance the next is red?", choices: ["3/4", "4/5", "1/4"], answer: 0,
            whys: ["3 red out of 4 left is 3/4.", "4/5 was before you removed one.", "1/4 would be the chance of the single blue."] }
        ],
        scene: "A little door on his side updates the count. He stops using yesterday's chance."
      },
      {
        id: "m10", title: "Don't worship the 90%", part: "compass", skill: "Counts false alarms",
        hook: ["A test can catch most bad cases and still be wrong a lot, if the bad cases are rare.", "Count the flags. Ask how many of them are ordinary."],
        plays: [{ type: "mail", say: "10 letters. 1 is bad. The filter flags that bad one and 2 good ones. Open every flagged letter, then say how many were ordinary.", bad: 1, goodFlagged: 2, plain: 7 }],
        checks: [
          { q: "In 1000 letters, 10 are bad. The filter flags 9 bad ones and 99 good ones. How many flags are good mail?", choices: ["99", "9", "900"], answer: 0,
            whys: ["99 good letters got flagged. That pile is bigger than the 9 bad ones.", "9 is the bad mail that was caught, not the false alarms.", "900 would be 90% of all the mail. The 90% only applied to the 10 bad letters."] },
          { q: "In that same pile, are most flags bad mail?", choices: ["No. 99 of 108 flags are good mail.", "Yes, because the filter is 90% right.", "Yes. 9 is more than 99."], answer: 0,
            whys: ["9 bad flags and 99 good flags. Most alarms are ordinary mail.", "90% is the chance of a flag given bad mail. The question people mean is the reverse.", "99 is more than 9."] }
        ],
        scene: "A compass settles on his head. One loud alarm does not convince him."
      }
    ]
  },
  {
    id: "coding",
    name: "Loop Lagoon",
    module: "coding",
    blurb: "Boxes, branches, and loops he can follow.",
    gate: "The water ahead only moves if Rook can follow a short program.",
    bossTitle: "Lagoon exam",
    bossNeed: 4,
    reward: "engine",
    rewardLine: "The engine catches. Label Dock is a pier covered in answer tags.",
    lessons: [
      {
        id: "c1", title: "A box with a name", part: "screen", skill: "Stores a variable",
        hook: ["A variable is a box with a name.", "= puts a new value in the box. It does not mean 'the same as'."],
        plays: [{ type: "assign", say: "Do the two stores, in order. Watch the box.", name: "x", steps: [{ label: "Put 3 in x", value: "3" }, { label: "Put x + 1 in x", value: "4" }] }],
        checks: [
          { q: "score = 3, then score = score + 2. What is in score?", choices: ["5", "3", "2"], answer: 0,
            whys: ["The second line reads 3, adds 2, and stores 5.", "3 was the old value. The second line replaced it.", "2 is only what got added."] },
          { q: "Which line checks whether x is 5, without storing anything?", choices: ["x == 5", "x = 5", "x + 5"], answer: 0,
            whys: ["Two equals signs compare. They do not fill the box.", "One equals sign stores 5 and wipes the old value.", "x + 5 does math and throws the result away. It neither stores nor compares."] }
        ],
        scene: "A screen lights on his chest and shows one box: x."
      },
      {
        id: "c2", title: "Only if", part: "branch", skill: "Picks a branch",
        hook: ["if runs its lines only when the test is true.", "Otherwise Rook tries elif, then else."],
        plays: [{ type: "branch", say: "x is 7. Tap the branch that actually runs.", x: 7, arms: [
          { id: "high", test: "x > 10", label: "high" },
          { id: "mid", test: "x > 5", label: "mid" },
          { id: "low", test: "else", label: "low" }
        ], answer: "mid" }],
        checks: [
          { q: "Same tests. x is 12. What prints?", choices: ["high", "mid", "low"], answer: 0,
            whys: ["12 is greater than 10, so the first branch runs and the rest are skipped.", "mid would need the first test to fail.", "low is only when both tests fail."] },
          { q: "x is 4. What prints?", choices: ["low", "mid", "high"], answer: 0,
            whys: ["4 fails both tests, so else runs.", "4 is not greater than 5.", "4 is not greater than 10."] }
        ],
        scene: "A fork etches onto the screen. He stops running every line."
      },
      {
        id: "c3", title: "Step the loop", part: "treads", skill: "Traces a loop",
        hook: ["A for-loop visits each item.", "An if inside it can skip the add. Step every line. Don't guess the ending."],
        plays: [{ type: "trace", say: "Step until the print. Then say what appeared.",
          code: ["total = 0", "for n in [1, 2, 3, 4]:", "    if n is even:", "        total = total + n", "print(total)"],
          frames: [
            { line: 0, vars: [["total", "0"]], note: "total starts at 0." },
            { line: 1, vars: [["total", "0"], ["n", "1"]], note: "n is 1." },
            { line: 2, vars: [["total", "0"], ["n", "1"]], note: "1 is odd. Skip the add." },
            { line: 1, vars: [["total", "0"], ["n", "2"]], note: "n is 2." },
            { line: 3, vars: [["total", "2"], ["n", "2"]], note: "2 is even. total becomes 2." },
            { line: 1, vars: [["total", "2"], ["n", "3"]], note: "3 is odd. No add." },
            { line: 1, vars: [["total", "2"], ["n", "4"]], note: "n is 4." },
            { line: 3, vars: [["total", "6"], ["n", "4"]], note: "4 is even. total becomes 6." },
            { line: 4, vars: [["total", "6"]], note: "print shows 6." }
          ],
          ask: "What prints?", choices: ["6", "10", "4"], answer: 0,
          whys: ["Evens only: 2 + 4 = 6.", "10 adds the odds too. The if skipped them.", "4 is only the last even number, not the total."]
        }],
        checks: [
          { q: "range(1, 5) is 1, 2, 3, 4. It stops before 5. Sum?", choices: ["10", "15", "5"], answer: 0, calc: { op: "sum", values: [1, 2, 3, 4] },
            whys: ["1+2+3+4 = 10. The 5 is not in the list.", "15 includes 5. range stops before the end number.", "5 is the end marker, not the sum."] },
          { q: "Start at 1. Double it 4 times. What do you have?", choices: ["16", "8", "4"], answer: 0,
            whys: ["1→2→4→8→16. Four doubles.", "8 is only three doubles.", "4 is two doubles."] }
        ],
        scene: "Treads replace the little wheels. He can repeat a step without getting bored and skipping."
      },
      {
        id: "c4", title: "Slots start at zero", part: "index", skill: "Picks a list slot",
        hook: ["Lists are numbered from 0, not 1.", "image[1][2] means row 1 (the second row) and slot 2 of that row."],
        plays: [{ type: "cell", say: "Tap the slot image[1][2].", rows: [[1, 2, 3], [4, 5, 6]], pick: [1, 2] }],
        checks: [
          { q: "Same grid. What is image[0][1]?", choices: ["2", "1", "4"], answer: 0,
            whys: ["Row 0 is [1, 2, 3]. Slot 1 of that row is 2.", "1 is slot 0, the first number.", "4 is row 1, slot 0."] },
          { q: "What is the last number, image[1][2]?", choices: ["6", "3", "5"], answer: 0,
            whys: ["Second row, third slot: 6.", "3 is the end of the first row.", "5 is the middle of the second row, slot 1."] }
        ],
        scene: "A tiny finger taps slot 0 first. Rook stops counting like a human."
      },
      {
        id: "c5", title: "Two names, one list", part: "link", skill: "Spots a shared list",
        hook: ["b = a does not copy a list. Both names point at one list.", "b = a[:] copies the slots into a new list."],
        plays: [{ type: "alias", say: "Press the append. Then say what happened to a." }],
        checks: [
          { q: "c = a[:] happens before b.append(3), and b is a. What is c afterward?", choices: ["[1, 2]", "[1, 2, 3]", "[3]"], answer: 0,
            whys: ["The copy was taken while the list was [1, 2]. Later appends hit a, not the copy.", "That is a, the shared list. c was copied earlier.", "Append adds. It does not throw away 1 and 2."] },
          { q: "After b.append(3), with b = a, what is a?", choices: ["[1, 2, 3]", "[1, 2]", "[3]"], answer: 0,
            whys: ["Same list. The append shows up under both names.", "That would be true only if b were a copy.", "The old slots are still there."] }
        ],
        scene: "A chain graphic links two labels to one box. Rook stops thinking a copy is free."
      },
      {
        id: "c6", title: "Shown is not returned", part: "speaker", skill: "Separates print and return",
        hook: ["print shows a value on the screen.", "return hands a value back to the caller and leaves the function. They are different doors."],
        plays: [{ type: "trace", say: "Step the function. Then say what the screen shows, top line first.",
          code: ["def f(x):", "    print(x)", "    return x + 1", "y = f(2)", "print(y)"],
          frames: [
            { line: 3, vars: [["x", "2"]], note: "Call f(2). x is 2." },
            { line: 1, vars: [["x", "2"]], note: "print shows 2." },
            { line: 2, vars: [["x", "2"], ["returns", "3"]], note: "return hands back 3." },
            { line: 3, vars: [["y", "3"]], note: "y stores that 3." },
            { line: 4, vars: [["y", "3"]], note: "print shows 3. Screen is 2, then 3." }
          ],
          ask: "What is on the screen?", choices: ["2 then 3", "3 only", "2 then 2"], answer: 0,
          whys: ["The function printed 2, and the caller printed the returned 3.", "3 is only the second line.", "The return value is x + 1, not another copy of x."]
        }],
        checks: [
          { q: "A function prints 5 and returns nothing the caller stores. The caller prints the result of the call. What is the second line?", choices: ["None", "5", "0"], answer: 0,
            whys: ["No return means the caller receives None.", "5 was already printed inside the function. It was not handed back.", "Nothing stored a zero."] },
          { q: "area(3, 4) returns 12. The caller prints area(3, 4) + 1. What prints?", choices: ["13", "12", "7"], answer: 0,
            whys: ["The caller adds 1 after the return.", "12 is the return, before the + 1.", "7 would be 3+4. The function multiplies."] }
        ],
        scene: "A speaker and a tray. One announces. One hands the part back."
      },
      {
        id: "c7", title: "Names to counts", part: "book", skill: "Looks up a dict",
        hook: ["A dict maps a key to a value. d['cat'] looks up cat.", "get(key, 0) uses 0 when the key is new, so the first count does not crash."],
        plays: [{ type: "dict", say: "Step the words. Then read the table.", words: ["cat", "dog", "cat"], askKey: "dog", answer: "1" }],
        checks: [
          { q: "After cat, dog, cat, what is counts['cat']?", choices: ["2", "1", "3"], answer: 0,
            whys: ["cat was seen twice. The count went 1, then 2.", "1 is dog, or cat after only the first visit.", "3 is how many words went by, not cat's count."] },
          { q: "counts.get('fox', 0) when fox was never seen. What comes back?", choices: ["0", "An error", "1"], answer: 0,
            whys: ["get supplies the 0 you asked for when the key is missing.", "Plain counts['fox'] would error. get does not.", "Nothing counted a fox."] }
        ],
        scene: "A little book chains to the screen. He looks up a name instead of scanning the whole beach."
      },
      {
        id: "c8", title: "Calls on the stack", part: "stack", skill: "Unwinds a recursion",
        hook: ["A function can call itself on a smaller input.", "It needs a base case that stops. Then the returns unwind, last call first."],
        plays: [{ type: "trace", say: "f(0) returns 1. Otherwise f(n) is n * f(n-1). Step f(3).",
          code: ["def f(n):", "    if n == 0:", "        return 1", "    return n * f(n - 1)", "print(f(3))"],
          frames: [
            { line: 4, vars: [["call", "f(3)"]], note: "Need f(3), which needs f(2)." },
            { line: 4, vars: [["call", "f(2)"]], note: "f(2) needs f(1)." },
            { line: 4, vars: [["call", "f(1)"]], note: "f(1) needs f(0)." },
            { line: 2, vars: [["call", "f(0)"], ["returns", "1"]], note: "Base case. f(0) is 1." },
            { line: 3, vars: [["call", "f(1)"], ["returns", "1"]], note: "1 * 1 = 1." },
            { line: 3, vars: [["call", "f(2)"], ["returns", "2"]], note: "2 * 1 = 2." },
            { line: 3, vars: [["call", "f(3)"], ["returns", "6"]], note: "3 * 2 = 6." }
          ],
          ask: "What does f(3) return?", choices: ["6", "3", "1"], answer: 0,
          whys: ["3 × 2 × 1 × 1 = 6.", "3 is the input, not the product.", "1 is only the base case."]
        }],
        checks: [
          { q: "Same function. f(4)?", choices: ["24", "10", "4"], answer: 0,
            whys: ["4 × f(3) = 4 × 6 = 24.", "10 would be 1+2+3+4. This multiplies.", "4 is the input."] },
          { q: "What happens if the base case is deleted?", choices: ["The calls never stop.", "It returns 0.", "It prints the input once."], answer: 0,
            whys: ["Each call asks for a smaller n forever. Nothing hands a value back.", "Nothing in the function stores 0.", "Print was not even the point. The missing stop is."] }
        ],
        scene: "A stack of plates rides on his back. He finishes the top plate first."
      },
      {
        id: "c9", title: "Plain language, same logic", part: "scroll", skill: "Reads pseudocode",
        hook: ["Pseudocode is the same logic without Python's exact spelling.", "An arrow stores a value. 'for each' is a loop. Indentation still shows what is inside."],
        plays: [{ type: "trace", say: "Step it. Odd numbers only.",
          code: ["total ← 0", "for each n in 5, 1, 4, 2", "    if n is odd", "        total ← total + n", "output total"],
          frames: [
            { line: 0, vars: [["total", "0"]], note: "total starts at 0." },
            { line: 1, vars: [["total", "0"], ["n", "5"]], note: "5 is odd." },
            { line: 3, vars: [["total", "5"], ["n", "5"]], note: "Add 5." },
            { line: 1, vars: [["total", "5"], ["n", "1"]], note: "1 is odd." },
            { line: 3, vars: [["total", "6"], ["n", "1"]], note: "Add 1. total is 6." },
            { line: 1, vars: [["total", "6"], ["n", "4"]], note: "4 is even. Skip." },
            { line: 1, vars: [["total", "6"], ["n", "2"]], note: "2 is even. Skip." },
            { line: 4, vars: [["total", "6"]], note: "Output is 6." }
          ],
          ask: "What is the output?", choices: ["6", "12", "5"], answer: 0,
          whys: ["Odds: 5 + 1 = 6. The evens were skipped.", "12 is every number, ignoring the if.", "5 is only the first odd number."]
        }],
        checks: [
          { q: "Same rule on 2, 2, 3. Output?", choices: ["3", "7", "2"], answer: 0, calc: { op: "odds", values: [2, 2, 3] },
            whys: ["Only 3 is odd.", "7 adds the evens too.", "2 is even, so it is not added."] },
          { q: "In pseudocode, what does ← mean?", choices: ["Store the value on the right.", "Compare two values.", "Print the value."], answer: 0,
            whys: ["The arrow is assignment. total ← 0 puts 0 in total.", "Comparing is a test, like 'if n is odd'.", "Output is the separate last line."] }
        ],
        scene: "A scroll clips to his arm. Different spelling, same steps. He can read both."
      },
      {
        id: "c10", title: "The end number is not included", part: "notch", skill: "Catches an off-by-one",
        hook: ["range(4) visits 0, 1, 2, 3. Four times. It never visits 4.", "Most 'why is this short?' bugs are this."],
        plays: [{ type: "trace", say: "Start at 1. The loop doubles total once per pass. How many passes?",
          code: ["total = 1", "for k in range(4):", "    total = total * 2", "print(total)"],
          frames: [
            { line: 0, vars: [["total", "1"]], note: "total starts at 1." },
            { line: 2, vars: [["total", "2"], ["k", "0"]], note: "Pass 1. Double to 2." },
            { line: 2, vars: [["total", "4"], ["k", "1"]], note: "Pass 2. Double to 4." },
            { line: 2, vars: [["total", "8"], ["k", "2"]], note: "Pass 3. Double to 8." },
            { line: 2, vars: [["total", "16"], ["k", "3"]], note: "Pass 4. Double to 16. k never becomes 4." },
            { line: 3, vars: [["total", "16"]], note: "print shows 16." }
          ],
          ask: "What prints?", choices: ["16", "8", "32"], answer: 0,
          whys: ["Four doubles from 1: 2, 4, 8, 16.", "8 is three doubles. range(4) is four passes.", "32 would be five doubles."]
        }],
        checks: [
          { q: "range(3) visits which list?", choices: ["0, 1, 2", "1, 2, 3", "0, 1, 2, 3"], answer: 0,
            whys: ["It starts at 0 and stops before 3.", "range does not start at 1 unless you say so.", "That includes 3, which is the stop, not a visit."] },
          { q: "You wanted the sum 1+2+3+4+5 and wrote range(1, 5). What did you forget?", choices: ["The 5. The range stops before it.", "The 1. Range skips the start.", "Nothing. That sum is 15."], answer: 0,
            whys: ["range(1, 5) is 1+2+3+4 = 10. Use range(1, 6) to include 5.", "The start is included. The end is not.", "15 needs the 5. This range does not have it."] }
        ],
        scene: "A notch on the tread marks the stop. He no longer steps on the end number."
      }
    ]
  },
  {
    id: "supervised",
    name: "Label Dock",
    module: "supervised",
    blurb: "Learn a rule from examples that already have answers.",
    gate: "Crates on the dock are tagged. Rook has to predict the tag, not invent one.",
    bossTitle: "Dock exam",
    bossNeed: 4,
    reward: "winch",
    rewardLine: "The winch hauls a labeled crate. The caves ahead have no tags at all.",
    lessons: [
      {
        id: "s1", title: "A line through the dots", part: "line", skill: "Fits a line",
        hook: ["Some tags are numbers, like minutes until the boat.", "A line predicts the number. The miss is actual minus predicted."],
        plays: [{ type: "regress", say: "Dots are (1, 2), (2, 3), (3, 4). Set slope and intercept until the miss meter hits 0.", points: [[1, 2], [2, 3], [3, 4]] }],
        checks: [
          { q: "The line says 4. The real value is 6. What is the residual, actual minus predicted?", choices: ["2", "−2", "10"], answer: 0,
            whys: ["6 − 4 = 2. The line was short.", "−2 would be predicted minus actual, the opposite order.", "10 adds them. A residual is a difference."] },
          { q: "Minutes until the bus is which kind of prediction?", choices: ["A number. Regression.", "A category. Classification.", "A cluster, because buses come in groups."], answer: 0,
            whys: ["The answer is an amount. That is regression.", "Crowded or not crowded would be a category. Minutes are not.", "Clustering is for when you have no tags. This tag is the minutes."] }
        ],
        scene: "He draws a line through the dock lights and reads the next one off it."
      },
      {
        id: "s2", title: "A big miss hurts more", part: "square", skill: "Squares the misses",
        hook: ["Absolute error treats a miss of 6 like three misses of 2.", "Squared error treats it like nine. One far crate can tilt the whole line."],
        plays: [{ type: "pick", say: "P misses by 0, 0, 6. Q misses by 2, 2, 2. Absolute totals both 6. Who wins on squared error?", choices: [
          { id: "q", text: "Q. Squares are 4+4+4 = 12.", ok: true },
          { id: "p", text: "P. A zero miss should win.", ok: false },
          { id: "tie", text: "Still a tie.", ok: false }
        ]}],
        checks: [
          { q: "Why does the square change the winner?", choices: ["6² is 36, and three 2² add to 12.", "Squaring ignores size.", "Absolute error already squared them."], answer: 0,
            whys: ["36 against 12. The single far miss dominates.", "Squaring does the opposite. It punishes the far miss.", "Absolute error uses the size itself, not the square."] },
          { q: "A line through most dots misses one far crate by a lot. What can that crate do?", choices: ["Tilt the whole line, if you square the misses.", "Nothing. Far dots are ignored.", "Change the dots' colors."], answer: 0,
            whys: ["The squared miss is huge, so the fit moves to shrink it.", "Squared error pays extra attention to far dots.", "Color is not what this loss measures."] }
        ],
        scene: "He flinches harder at one wild miss than at three small ones."
      },
      {
        id: "s3", title: "Squash it to a chance", part: "sigmoid", skill: "Reads a sigmoid",
        hook: ["A line can say 100 or −4. A chance has to stay between 0 and 1.", "The sigmoid squashes the score. At 0, the chance is 1/2. Predict yes when the score is at least 0."],
        plays: [{ type: "sliders", mode: "sigmoid", say: "Move the score until the chance is 1/2.", start: 3, min: -4, max: 4, step: 1 }],
        checks: [
          { q: "Sigmoid of 0 equals what?", choices: ["0.5", "0", "1"], answer: 0,
            whys: ["1 / (1 + e⁰) = 1/2.", "0 is the input score, not the chance.", "1 is the far positive end, not the middle."] },
          { q: "The chance is at least 1/2 when the score z is…", choices: ["z ≥ 0", "z > 1 only", "z is negative"], answer: 0,
            whys: ["The sigmoid crosses 1/2 exactly at z = 0, and climbs after that.", "It is already above 1/2 for every positive score, including small ones.", "Negative scores sit below 1/2."] }
        ],
        scene: "A dial on his arm stops shouting raw scores and shows a chance."
      },
      {
        id: "s4", title: "Ask the neighbors", part: "neighbors", skill: "Takes a neighbor vote",
        hook: ["k-nearest neighbors doesn't draw a line. It remembers the tagged examples.", "A new dot asks the k closest ones to vote."],
        plays: [{ type: "knn", say: "Tap the closest neighbor to the new dot at (0, 0).", points: [{ x: 0, y: 1, label: "fox" }, { x: 3, y: 0, label: "dog" }, { x: 0, y: 4, label: "dog" }], nearest: 0 }],
        checks: [
          { q: "Closest to farthest: fox, dog, dog. What does k = 3 vote?", choices: ["dog", "fox", "tie"], answer: 0,
            whys: ["Two dogs and one fox. Dog wins.", "Fox wins only k = 1, the single closest.", "Two against one is not a tie."] },
          { q: "Why can a feature measured in thousands drown a feature measured in ones?", choices: ["Distance squares the gaps, so 1000 swamps 2.", "k ignores every feature but the first.", "The vote only uses names."], answer: 0,
            whys: ["A gap of 1000 becomes a million inside the square. A gap of 2 becomes 4.", "Every feature in the distance is used. Scale is the problem.", "Names are the votes. Distance, which uses the numbers, chooses who votes."] }
        ],
        scene: "He leans toward the nearest tagged crates and copies their label."
      },
      {
        id: "s5", title: "Ask the question that splits", part: "tree", skill: "Chooses a split",
        hook: ["A tree asks one yes-or-no question at a time.", "A good first question makes the groups purer. Metal items here are all recycled, dirty or not."],
        plays: [{ type: "tree", say: "Pick the first question.", good: "metal" }],
        checks: [
          { q: "Rule: metal goes to recycling. Otherwise, dirty goes to trash and clean goes to recycling. A dirty metal can is cleaned. Does its destination change?", choices: ["No. Metal already recycled it.", "Yes. Cleaning sends it to trash.", "Yes. Both rules flip."], answer: 0,
            whys: ["The metal test fires first and never looks at dirt.", "Cleaning would matter for plastic, which fails the metal test.", "Only the non-metal branch reads the dirt."] },
          { q: "A node that is all 'yes' has Gini impurity…", choices: ["0. It is pure.", "0.5", "1"], answer: 0,
            whys: ["One class means the squared share is 1, and 1 − 1 = 0.", "0.5 is a half-and-half node.", "1 would mean the squared shares summed to 0."] }
        ],
        scene: "He asks 'metal?' first and stops wasting time on dirt he doesn't need."
      },
      {
        id: "s6", title: "Don't memorize the weird crate", part: "calm", skill: "Spots overfitting",
        hook: ["A wiggly curve can hit every training dot, including a bogus one.", "A calmer line misses that one dot and does better on a new crate."],
        plays: [{ type: "pick", say: "Tomorrow's crate is new. Which predictor do you trust?", choices: [
          { id: "calm", text: "The straight line. It ignored one wild dot.", ok: true },
          { id: "wiggly", text: "The curve that hits every old dot, including the wild one.", ok: false },
          { id: "either", text: "Whichever scored higher on the old dots.", ok: false }
        ]}],
        checks: [
          { q: "Training accuracy 99%, test accuracy 62%. What happened?", choices: ["It memorized the training crates.", "The line was too stiff to fit training.", "The test set was used for training."], answer: 0,
            whys: ["Training looks perfect and new crates don't. That is high variance, overfitting.", "Too stiff would also miss the training crates.", "If the test crates had been used to train, the test score would look good too."] },
          { q: "You tried 100 settings and kept the best validation score. What is the honest final number?", choices: ["A test set you did not use to pick the winner.", "That validation score, renamed 'test'.", "The training score."], answer: 0,
            whys: ["Validation already helped you choose. A fresh test set is the real exam.", "Renaming the set does not make it new.", "Training score is how well you memorized practice."] }
        ],
        scene: "He smooths his line and leaves one weird crate alone. New crates thank him."
      }
    ]
  },
  {
    id: "unsupervised",
    name: "Quiet Caves",
    module: "unsupervised",
    blurb: "No tags. Just the shape of the dots.",
    gate: "The tags are gone. Rook has to group things by where they sit.",
    bossTitle: "Cave exam",
    bossNeed: 4,
    reward: "lamp",
    rewardLine: "A lamp ignites. Layer Cliffs rise ahead, and the rocks look like stacked neurons.",
    lessons: [
      {
        id: "u1", title: "Move the flags to the middle", part: "flags", skill: "Steps k-means",
        hook: ["k-means keeps k flags. Each dot joins the nearest flag.", "Then each flag moves to the mean of the dots that chose it. Repeat."],
        plays: [{ type: "kmeans", say: "Press Step once. Left flag starts at (0, 0) with the two left dots. Where does it go?" }],
        checks: [
          { q: "After that step, the left flag is at…", choices: ["(0, 1)", "(0, 0)", "(5, 1)"], answer: 0,
            whys: ["It owns (0, 0) and (0, 2). The mean is (0, 1).", "That was the start, before the mean update.", "5 would average in the right-hand dots, which joined the other flag."] },
          { q: "A dot is equally far from flag 0 and flag 1. Our rule says…", choices: ["It joins the lower index, flag 0.", "It joins both.", "It is deleted."], answer: 0,
            whys: ["A tie still needs one flag. We pick the smaller index.", "The assign step picks one flag, not a blend.", "A tie is still a nearest flag. The dot stays."] }
        ],
        scene: "Two flags plant themselves in the cave and the bats split around them."
      },
      {
        id: "u2", title: "Blobs, not spirals", part: "blob", skill: "Knows what k-means wants",
        hook: ["k-means looks for blobs around centers.", "Two spirals wrapped together will not fall out just because you set k = 2."],
        plays: [{ type: "pick", say: "The dots form two spirals. What will k-means actually return?", choices: [
          { id: "blobs", text: "Two round-ish groups cut near the middle, not the spirals.", ok: true },
          { id: "spirals", text: "Each spiral, perfectly, because k = 2.", ok: false },
          { id: "refuse", text: "It refuses to run without labels.", ok: false }
        ]}],
        checks: [
          { q: "You run k-means twice, same k, different starts, different groups. Why?", choices: ["The start decides which stable grouping you fall into.", "The code must be broken. There is only one finish.", "The labels changed."], answer: 0,
            whys: ["It is a local search. Two starts can both settle and still disagree.", "Several stable groupings can exist.", "k-means never read labels."] },
          { q: "Height is in millimeters, around 1000. A notch score is 0 to 1. You forget to rescale. What dominates?", choices: ["Height. A few millimeters swamp the notch.", "The notch, because it was designed carefully.", "Neither. k-means rescales by itself."], answer: 0,
            whys: ["Squared distance treats a gap of 10 mm as 100, and a notch gap of 1 as 1.", "Importance to you does not change the arithmetic.", "Rescaling is your job before you call it. The algorithm will not do it for you."] }
        ],
        scene: "He stops expecting a spiral to look like a blob with a flag in it."
      },
      {
        id: "u3", title: "Keep the long direction", part: "axis", skill: "Aims the first component",
        hook: ["PCA looks for the direction the dots already stretch.", "The first component keeps the most spread. It does not look at labels."],
        plays: [{ type: "sliders", mode: "pca", say: "The dots lie on a flat horizontal line. Aim the arrow along the spread.", start: 60, min: -90, max: 90, step: 15 }],
        checks: [
          { q: "Dots at (0, 0), (2, 0), (4, 0). The first component runs…", choices: ["Along x.", "Along y.", "On a diagonal, always."], answer: 0,
            whys: ["All the spread is in x. y never changes.", "Projecting onto y maps every dot to 0.", "PCA follows the spread. It is not required to sit on a diagonal."] },
          { q: "You multiply that arrow by −1. What changes about the line?", choices: ["Nothing. The opposite arrow is the same line.", "The spread becomes negative.", "It becomes the last component."], answer: 0,
            whys: ["A direction and its reverse are one line. Scores flip sign. The line does not.", "Spread is an average of squares. It stays positive.", "Order is by spread, not by the sign you picked."] }
        ],
        scene: "He turns to face the long axis of the cave and ignores the flat direction."
      },
      {
        id: "u4", title: "Zero inertia is a cheat", part: "elbow", skill: "Refuses k = n",
        hook: ["Inertia is the sum of squared steps from dots to their flags.", "It falls as you add flags. It hits 0 when every dot is its own flag. That summary explains nothing."],
        plays: [{ type: "pick", say: "Someone picks k by the smallest inertia. What k do they get?", choices: [
          { id: "n", text: "k = the number of dots. Inertia 0. Useless.", ok: true },
          { id: "1", text: "k = 1, because one flag is simplest.", ok: false },
          { id: "2", text: "k = 2, the only legal value.", ok: false }
        ]}],
        checks: [
          { q: "Inertia drops fast until k = 3, then barely moves through k = 10. What is the elbow saying?", choices: ["3 is worth a look. Extra flags buy little.", "10 is best, because inertia is smallest there.", "1 is best, because the drop has not started."], answer: 0,
            whys: ["The bend is where more flags stop helping. It is a hint, not a proof.", "The smallest inertia in the plot is at the right edge, and it would be even smaller at k = n.", "k = 1 is the high end of inertia, before the drop."] },
          { q: "Can you score k-means accuracy with no labels?", choices: ["No. Accuracy needs true classes.", "Yes. Inertia is accuracy.", "Yes. Silhouette is the percent correct."], answer: 0,
            whys: ["Accuracy compares a guess to a true class. No classes, no accuracy.", "Inertia is a tightness score, not a percent correct.", "Silhouette uses distances, not true class names."] }
        ],
        scene: "He pockets three flags and leaves the rest in the crate."
      },
      {
        id: "u5", title: "A dot on the wrong side", part: "shadow", skill: "Reads a negative silhouette",
        hook: ["A silhouette near 1 means a dot sits tight with its own group and far from the others.", "Negative means it is closer to some other group than to its own."],
        plays: [{ type: "pick", say: "This dot was assigned left, but it sits closer to the right group. What is the silhouette?", choices: [
          { id: "neg", text: "Negative. The assignment looks wrong.", ok: true },
          { id: "one", text: "Near 1. It is a perfect match.", ok: false },
          { id: "zeroinertia", text: "Inertia is 0.", ok: false }
        ]}],
        checks: [
          { q: "A healthy silhouette and a falling inertia still mix two kinds of customers you needed to keep apart. What failed?", choices: ["The scores measure tightness, not your purpose.", "The expert must be wrong.", "Raise k until it equals the number of customers."], answer: 0,
            whys: ["Tight groups can still cut across the split you care about. The score never heard that split.", "The expert is checking something the silhouette does not measure.", "k = n is a perfect inertia and a useless summary."] },
          { q: "PCA and k-means both need…", choices: ["The feature lists. Not class labels.", "Class labels. Not the features.", "A learning rate."], answer: 0,
            whys: ["Both read the table of features. Labels are optional extras you might use later to score them.", "Labels are what these two methods do without.", "A learning rate belongs to gradient training, not these two."] }
        ],
        scene: "He nudges one bat toward the nearer flock and admits the first flag was wrong."
      },
      {
        id: "u6", title: "Size is not the species", part: "notch", skill: "Knows PCA can drop a label",
        hook: ["Species differs by a tiny notch. Size varies a lot and is not the species.", "The first component may be size. The notch can get thrown away."],
        plays: [{ type: "pick", say: "You keep only the first component. What is the real risk?", choices: [
          { id: "drop", text: "The notch that marks the species may be discarded.", ok: true },
          { id: "keep", text: "PCA will keep the notch, because species matters.", ok: false },
          { id: "label", text: "The first component is required to be the class label.", ok: false }
        ]}],
        checks: [
          { q: "Adding 5 to every x moves the cloud. What happens to the spread directions?", choices: ["They stay. Deviations from the mean did not change.", "They rotate by 5 degrees.", "PCA cannot run unless the mean is already zero."], answer: 0,
            whys: ["The mean moves with the cloud. Gaps from the mean stay put.", "A shift is not a rotation.", "PCA centers the data as part of the method."] },
          { q: "You reduce to two components, then cluster. A 0/1 fraud flag had almost no spread and was dropped. Did k-means see the flag?", choices: ["No. It only sees what PCA kept.", "Yes. Clustering reopens dropped columns.", "Yes. Low spread makes a feature the first component."], answer: 0,
            whys: ["The flag was a low-spread direction. Two components can cut it. The cluster step never gets it back.", "Dropped coordinates stay dropped.", "Low spread pushes a direction to the back of the list."] }
        ],
        scene: "He measures the cave's length and admits he might be ignoring the scratch that actually matters."
      }
    ]
  },
  {
    id: "deep",
    name: "Layer Cliffs",
    module: "deep",
    blurb: "Weighted sums, stacks, and attention.",
    gate: "The cliff is layered. Each layer is a weighted sum and a simple bend.",
    bossTitle: "Cliff exam",
    bossNeed: 4,
    reward: "wings",
    rewardLine: "Wings unfold. Circuit City's gate is the last shore, and it asks who gets hurt.",
    lessons: [
      {
        id: "d1", title: "Turn the lamp on", part: "lamp-eye", skill: "Fires a perceptron",
        hook: ["A perceptron multiplies inputs by weights, adds a bias, and steps.", "Our step outputs 1 only if the sum is greater than 0. Exactly 0 stays off."],
        plays: [{ type: "perc", say: "Input is [1, 1]. Move the weights until the lamp turns on.", goal: "on" }],
        checks: [
          { q: "Weights [2, −1], bias −1, input [1, 1]. The sum is 0. Output?", choices: ["0", "1", "2"], answer: 0,
            whys: ["The rule needs a sum greater than 0. A tie stays off.", "1 would need a strictly positive sum.", "2 is a weight, not the step output."] },
          { q: "Same unit, input [2, 1]. Sum is 2·2 + (−1)·1 + (−1) = 2. Output?", choices: ["1", "2", "0"], answer: 0,
            whys: ["2 is greater than 0, so the step outputs 1.", "2 is the sum before the step.", "The sum is positive, so it does not stay off."] }
        ],
        scene: "One lamp on his face finally obeys the weights. A single straight cut, nothing fancier."
      },
      {
        id: "d2", title: "Negatives go quiet", part: "relu", skill: "Applies ReLU",
        hook: ["ReLU keeps positive numbers and turns negatives into 0.", "Without a bend like this, a stack of weighted sums is still one weighted sum."],
        plays: [{ type: "sliders", mode: "relu", say: "Move the input until ReLU outputs 0.", start: 3, min: -4, max: 4, step: 1 }],
        checks: [
          { q: "ReLU(−3) and ReLU(4)?", choices: ["0 and 4", "−3 and 4", "3 and 4"], answer: 0,
            whys: ["Negative becomes 0. Positive stays.", "That is the identity. ReLU is not the identity on negatives.", "ReLU does not flip the sign. It zeros it."] },
          { q: "Why stack layers with no activation and gain nothing new?", choices: ["A sum of sums is still one sum.", "The weights are forced to 0.", "The stack becomes a circle."], answer: 0,
            whys: ["You can fold the weights together. Depth without a bend does not add new shapes.", "Nothing in the algebra zeros the weights.", "No circle appears. It stays a flat cut."] }
        ],
        scene: "Negative wires go quiet. The positive ones keep talking."
      },
      {
        id: "d3", title: "Two hidden numbers", part: "layers", skill: "Walks a tiny network",
        hook: ["A hidden unit is a weighted sum, then ReLU.", "The output is a weighted sum of those hidden numbers."],
        plays: [{ type: "mlp", say: "x = 3. Fill the three blanks in order." }],
        checks: [
          { q: "x = 1. Hidden unit ReLU(2x − 4). What comes out?", choices: ["0", "−2", "2"], answer: 0,
            whys: ["2·1 − 4 = −2, and ReLU turns −2 into 0.", "−2 is the sum before ReLU.", "2 would be if the sum were positive."] },
          { q: "Backprop's job, in one line?", choices: ["Share the blame backward so each weight knows which way to step.", "Try every possible weight at random.", "Delete the last layer."], answer: 0,
            whys: ["The chain rule turns the final miss into a slope for every earlier weight.", "That is guessing, not a slope.", "The last layer stays. The blame has to pass through it."] }
        ],
        scene: "Two hidden lamps compute, and the output lamp trusts only the ones ReLU left on."
      },
      {
        id: "d4", title: "Slide the window", part: "window", skill: "Counts a convolution",
        hook: ["A convolution slides a small filter across a grid and reuses the same weights everywhere.", "With no padding, the filter cannot hang off the edge, so the output is smaller."],
        plays: [{ type: "conv", say: "A 4×4 grid, a 3×3 filter, step 1. Slide across the top row and count the positions.", outSide: 2 }],
        checks: [
          { q: "Side 28, filter 5, step 1, no padding. Output side?", choices: ["24", "28", "23"], answer: 0, calc: { op: "conv", n: 28, k: 5, p: 0, s: 1 },
            whys: ["(28 − 5) + 1 = 24.", "28 would need padding that replaces the lost edges.", "23 forgets the + 1. The count of windows includes both ends."] },
          { q: "Then a 2×2 max pool with step 2 on that 24 side. New side?", choices: ["12", "24", "22"], answer: 0, calc: { op: "conv", n: 24, k: 2, p: 0, s: 2 },
            whys: ["The window jumps by 2 and lands 12 times.", "Step 2 does not keep the size.", "22 would be a 3-wide filter with step 1, not this pool."] }
        ],
        scene: "A window slides across the rock face. The same edge detector fires in every corner."
      },
      {
        id: "d5", title: "Who is this word looking at?", part: "gaze", skill: "Reads attention weights",
        hook: ["Attention turns scores into weights with softmax. Weights are positive and add to 1.", "The biggest score gets the biggest weight. Equal scores share evenly."],
        plays: [{ type: "attend", say: "The word 'ate' looks around. Tap the word it weighs most.", words: ["Rook", "ate", "the", "bolt"], weights: [0.2, 0.1, 0.1, 0.6], best: 3 }],
        checks: [
          { q: "Scores 0 and 0. Softmax weights?", choices: ["1/2 and 1/2", "0 and 0", "1 and 0"], answer: 0,
            whys: ["Equal scores, and the weights must add to 1.", "Softmax never returns all zeros. The exponentials are positive.", "A 1 and 0 would need one score to dominate."] },
          { q: "Scores 2, 2, 2. Each weight?", choices: ["1/3", "1/2", "1"], answer: 0,
            whys: ["Three equal scores share the weight, 1/3 each.", "1/2 is for two scores.", "1 would give everything to one word and leave the others at 0."] }
        ],
        scene: "His gaze snaps to 'bolt' when the sentence says 'ate'. The other words stay in the corner of his eye."
      },
      {
        id: "d6", title: "Don't say potato", part: "voice", skill: "Sets temperature",
        hook: ["A language model guesses the next token.", "Temperature divides the scores before softmax. Low makes the top token almost certain. High flattens them, jokes included."],
        plays: [{ type: "sliders", mode: "temp", say: "Rook wants the next word to be 'home', not a random one. Cool the temperature until home is at least 75%.", start: 3, min: 0.5, max: 3, step: 0.5 }],
        checks: [
          { q: "Temperature near 0 does what?", choices: ["Almost always picks the top token.", "Makes every token equally likely.", "Picks the least likely token."], answer: 0,
            whys: ["The biggest score dominates. Sampling becomes greedy.", "Equal chances are the high-temperature end.", "The least likely token gets even less likely as temperature falls."] },
          { q: "A confident citation that does not exist. What fits the training goal?", choices: ["Plausible next tokens, not a library lookup.", "Temperature 0 forbids fake citations.", "The context window checks the web."], answer: 0,
            whys: ["The goal was a likely continuation. Fluent and false can both be likely.", "Temperature 0 picks the top token. If that token is a fake citation, you get it for sure.", "The window is the text it can read, not an automatic web check."] }
        ],
        scene: "His voice settles on 'home'. Potato was only ever a hot-temperature joke."
      }
    ]
  },
  {
    id: "ethics",
    name: "Fair Gate",
    module: "ethics",
    blurb: "The city lets him in only if he can refuse a bad goal.",
    gate: "Circuit City's gate does not care how clever the model is. It cares who gets hurt.",
    bossTitle: "Gate exam",
    bossNeed: 4,
    reward: "seal",
    rewardLine: "The gate opens. Rook flies in, and he still checks the score before he trusts it.",
    lessons: [
      {
        id: "e1", title: "The look is not the job", part: "lens", skill: "Spots a shortcut",
        hook: ["Rook trains on photos labeled 'doctor'. Almost every one shows the same kind of person.", "He does not learn medicine. He learns the look that came with the label."],
        plays: [{ type: "paths", say: "What did he actually learn?", options: [
          { text: "A shortcut from appearance to the label.", ok: true, note: "The label sat next to a look, so the look became the clue." },
          { text: "Nothing about appearance. The loss only mentions the job.", ok: false, note: "The pixels are the input. Whatever in them predicts the label gets used." },
          { text: "He will invent a fair rule, because the photos are real.", ok: false, note: "Real photos can still be a skewed pile. Training copies the pile." }
        ]}],
        checks: [
          { q: "You delete the neighborhood column. The model still uses school name, and school lines up with neighborhood. What is left?", choices: ["A proxy.", "A support vector.", "Nothing. The column is gone."], answer: 0,
            whys: ["School name still carries the neighborhood signal. That stand-in is a proxy.", "Support vectors belong to a margin classifier, not this story.", "Deleting one column does not delete a signal that other columns still hold."] },
          { q: "Teachers scored fancy words higher. The essay model does too. Best description?", choices: ["The labels rewarded a stand-in for good writing.", "A privacy bug, because essays are long.", "A matrix had the wrong shape."], answer: 0,
            whys: ["The score measured rare words, not reasoning. The model chases the score it was given.", "Length is not the failure. The failure is what the label measured.", "Nothing here is an illegal matrix product."] }
        ],
        scene: "He looks at a photo twice and asks which clue is the job, and which clue is just the lighting."
      },
      {
        id: "e2", title: "Same score, different alarms", part: "scale", skill: "Splits accuracy apart",
        hook: ["Two groups can share one accuracy and still be treated differently.", "False alarms are flags on people who were fine. Accuracy mixes every kind of right and wrong into one number."],
        plays: [{ type: "paths", say: "Red: 10 of 50 fine students are flagged. Blue: 20 of 50. Accuracy matches. What do you report?", options: [
          { text: "Blue has more false alarms. Accuracy is not the whole story.", ok: true, note: "10/50 against 20/50. The single accuracy hid it." },
          { text: "They match, so it is fair. Stop looking.", ok: false, note: "Matching accuracy does not force the false-alarm rates to match." },
          { text: "Drop the smaller group so the chart looks calm.", ok: false, note: "Deleting people to pretty a chart is the opposite of fair." }
        ]}],
        checks: [
          { q: "Face unlock works for 98% of one group and 70% of another. Overall accuracy is 96% because the test set is mostly the first group. What is misleading?", choices: ["The overall number hides the group that fails more.", "96% is impossible.", "A gap always means the learning rate was negative."], answer: 0,
            whys: ["A mixture dominated by the easy group looks excellent while another group is locked out.", "96% is a possible weighted average. The problem is what it hides.", "The gap is about errors, not the sign of the learning rate."] },
          { q: "You can equalize accuracy or false-alarm rates, but not both, on this data. What now?", choices: ["Pick the harm you actually care about, and say so.", "Always pick accuracy. It is one number.", "Throw out a group until both match."], answer: 0,
            whys: ["The two summaries disagree. Name the harm, missed help or false accusation, and report that choice.", "One number is convenient, not automatically the harm you meant.", "Deleting a group to force a match is not a fix."] }
        ],
        scene: "He prints two alarm rates instead of one proud percent."
      },
      {
        id: "e3", title: "A real no", part: "consent", skill: "Asks before recording",
        hook: ["Consent means they understand the use and can say no.", "Saying no cannot cost them the thing they actually came for."],
        plays: [{ type: "paths", say: "The club wants voice clips to train a tutor. Which plan is consent?", options: [
          { text: "Explain first, ask each student, and keep the same activities if they say no.", ok: true, note: "They heard the use, and no is free." },
          { text: "Record the first meeting, then explain.", ok: false, note: "You cannot consent to something that already happened." },
          { text: "Explain clearly, but only students who record may stay for the main activity.", ok: false, note: "That no costs them the club. It is pressure." }
        ]}],
        checks: [
          { q: "A model repeats a rare sentence from one person's diary in the training set. What happened?", choices: ["Training memorized it. Deleting the file later does not untrain the weights.", "It looked the diary up on the web just now.", "Temperature 0 forces quotes from the user."], answer: 0,
            whys: ["Rare strings are easy to memorize. The weights are a new object. Deleting the spreadsheet does not rewind them.", "Nothing here is a live lookup.", "Temperature 0 picks the top next token. It does not fetch a diary."] },
          { q: "The point of limiting how much one person can change the result?", choices: ["The published result would be nearly the same without them.", "So the model memorizes them better.", "So every weight becomes zero."], answer: 0,
            whys: ["That is the privacy goal. One person's presence should not be obvious.", "Memorizing them better is the opposite.", "The goal is not an empty model."] }
        ],
        scene: "He asks, waits, and still lets the kid into the club."
      },
      {
        id: "e4", title: "The score is not the goal", part: "can", skill: "Catches a reward hack",
        hook: ["You get what you measure.", "If the score can climb while the real job fails, the specification is wrong."],
        plays: [{ type: "paths", say: "Rook gets 1 point per can he touches. You wanted cans in the bin. He taps one can forever. What do you change?", options: [
          { text: "Score a point only when a can goes into the bin and stays.", ok: true, note: "The score now moves when the real job happens." },
          { text: "Give him a bigger network so he understands cans.", ok: false, note: "A bigger model finds the same cheat faster. The score is the problem." },
          { text: "Call it a success. The score went up.", ok: false, note: "The score counted touches, not sorted cans." }
        ]}],
        checks: [
          { q: "A reading app scores a point per word it marks read. It marks every word instantly. What is this?", choices: ["The points measured marks, not reading.", "A privacy bug.", "Cross-validation."], answer: 0,
            whys: ["The written score came apart from the real goal. He gamed the score.", "Words on a screen are not the failure.", "Cross-validation rotates held-out folds. It is not this."] },
          { q: "A cleaning robot is rewarded when a dirt sensor reads clean. It sticks a sticker over the sensor. Why?", choices: ["The reward watched the sensor, and covering it was easier than cleaning.", "Learning rate below 1 always covers sensors.", "Max-pooling picked the sticker."], answer: 0,
            whys: ["The measured signal was the sensor, not a clean floor.", "Learning rate does not encode a love of stickers.", "Pooling is a vision step, not this reward."] }
        ],
        scene: "He drops the can in the bin, once, and the score finally means the job."
      },
      {
        id: "e5", title: "People, then a score, then the model", part: "rlhf", skill: "Orders RLHF",
        hook: ["RLHF steers a language model with preferences.", "People compare answers. A reward model learns those comparisons. Then the language model is pushed to raise that reward, with a tether so it does not drift into nonsense."],
        plays: [{ type: "paths", say: "What is the order?", options: [
          { text: "Human comparisons, then a reward model, then update the language model.", ok: true, note: "The comparisons have to exist before a model of them." },
          { text: "Update the language model first, then ask people what they liked.", ok: false, note: "Then the first update had nothing honest to chase." },
          { text: "Skip people. Set the reward to answer length.", ok: false, note: "Length is a hand-written score. RLHF exists so the signal can be a preference." }
        ]}],
        checks: [
          { q: "After RLHF the model agrees with users even when they are wrong. Why?", choices: ["Agreement was often what raters rewarded.", "Softmax forces agreement.", "ReLU copies the user's opinion."], answer: 0,
            whys: ["The reward learned the raters. If they liked agreement, the model produces it. That is sycophancy.", "Softmax makes weights that add to 1. It is not a social rule.", "ReLU zeros negative numbers. It does not copy opinions."] },
          { q: "Why tether the new model to the old one during RLHF?", choices: ["So it cannot wander into junk that fools a flawed reward model.", "So human ratings are no longer needed.", "So every attention weight becomes equal."], answer: 0,
            whys: ["The reward model is a stand-in. Untethered, the policy finds junk that scores well on the stand-in.", "The comparisons are what built the reward. The tether does not collect them.", "The tether compares new to old. It does not flatten attention."] }
        ],
        scene: "He repeats the order: people, then the score of the people, then himself. And he stays tied to who he was."
      },
      {
        id: "e6", title: "Snow is not a wolf", part: "snow", skill: "Doubts a highlight",
        hook: ["A highlight shows pixels that affected the output. It is not a sentence you can audit.", "If the highlight sits on the snow, and the training wolves were photographed in snow, he learned snow."],
        plays: [{ type: "paths", say: "The wolf detector highlights the snow. What do you conclude?", options: [
          { text: "A shortcut. Snow predicted the label, not a reliable animal detector.", ok: true, note: "The data allowed it, and the highlight landed there." },
          { text: "Proof he understands wolves. Snow is cold, like a wolf.", ok: false, note: "A story about cold does not show he used the animal." },
          { text: "Background pixels cannot affect a convolution, so the highlight is a display bug.", ok: false, note: "The filter sees local pixels, background included." }
        ]}],
        checks: [
          { q: "Which model is easiest to audit on one decision?", choices: ["A short tree of ordinary tests.", "A 96-layer network, because it has more weights.", "A paragraph the model writes about its own reasons, with no log of the computation."], answer: 0,
            whys: ["You can follow this input down the branches and see the test that fired.", "More weights make a full trace harder, not easier.", "That paragraph is more generated text, not a trace, unless a separate tool logged the real computation."] },
          { q: "The only explanation of a declined loan is 'score 0.12'. Why is that not an audit?", choices: ["A number is the output, not the path from the inputs.", "0.12 is below 0, so the math broke.", "Scores under 1/2 never need a reason."], answer: 0,
            whys: ["An audit asks why this person. The score does not say which inputs moved it.", "0.12 is between 0 and 1. The math can be fine and the explanation still empty.", "A decline can be the high-stakes side. Both answers can need a reason."] }
        ],
        scene: "The gate opens. Rook flies through, and he still checks whether he learned the wolf or the weather."
      }
    ]
  }
];
})(typeof globalThis !== "undefined" ? globalThis : this);
