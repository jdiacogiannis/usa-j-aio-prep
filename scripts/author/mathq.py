"""Math items. Numeric keys are checked with the helpers below before the question is emitted."""

from .common import q

M = "math"


def dot(a, b):
    if len(a) != len(b):
        raise ValueError("dot length")
    return sum(x * y for x, y in zip(a, b))


def matmul(a, b):
    if len(a[0]) != len(b):
        raise ValueError("matmul shape")
    out = []
    for i in range(len(a)):
        row = []
        for j in range(len(b[0])):
            row.append(sum(a[i][k] * b[k][j] for k in range(len(b))))
        out.append(row)
    return out


def mean(xs):
    return sum(xs) / len(xs)


def pop_var(xs):
    m = mean(xs)
    return sum((x - m) ** 2 for x in xs) / len(xs)


def sample_var(xs):
    m = mean(xs)
    return sum((x - m) ** 2 for x in xs) / (len(xs) - 1)


def bayes(prior, tpr, fpr):
    num = tpr * prior
    den = num + fpr * (1 - prior)
    return num / den


def show_matrix(rows):
    return "[" + ", ".join("[" + ", ".join(str(x) for x in row) + "]" for row in rows) + "]"


def questions():
    assert dot([1, 2, 3], [4, 0, -1]) == 1
    assert dot([1, 2, 0], [2, 4, 0]) == 10
    assert dot([1, 0], [10, 0]) == 10
    assert dot([1, -2, 2], [2, 1, 3]) == 6
    assert dot([3, 1], [1, -3]) == 0
    assert matmul([[1, 0, 2], [0, 3, 1]], [[1, 4], [2, 0], [0, 1]]) == [[1, 6], [6, 1]]
    assert mean([1, 1, 5, 5]) == 3
    assert pop_var([1, 1, 5, 5]) == 4
    assert abs(sample_var([1, 1, 5, 5]) - 16 / 3) < 1e-9
    assert abs(pop_var([4, 8, 8, 12]) - 8) < 1e-9
    assert abs(bayes(0.01, 0.99, 0.01) - 0.5) < 1e-12
    assert abs(bayes(0.01, 0.90, 0.10) - (1 / 12)) < 1e-12
    assert abs(bayes(0.2, 0.5, 0.1) - (5 / 9)) < 1e-12

    items = []

    items.append(q(
        "math-01", M, "bronze", ["vectors"],
        "A photo is stored as [pointed ears, collar, stripes, tail visible, indoors], using 1 for yes and 0 for no. The animal has pointed ears and a collar, no stripes, no visible tail, and is indoors. Which vector is that?",
        ["[1, 1, 0, 0, 1]", "[1, 1, 0, 1, 0]", "[1, 0, 1, 0, 1]", "[0, 1, 0, 0, 1]"],
        0,
        ["Ears yes, collar yes, stripes no, tail no, indoors yes, in that order: [1, 1, 0, 0, 1].",
         "This vector marks the tail visible and the scene as not indoors, which swaps the last two facts.",
         "This vector drops the collar and adds stripes. Both of those contradict the description.",
         "This vector says the ears are not pointed. The description says they are."]))

    items.append(q(
        "math-02", M, "bronze", ["dot-product"],
        "What is [1, 2, 3] · [4, 0, −1]?",
        ["1", "10", "8", "0"],
        0,
        ["Slot products are 1·4 = 4, 2·0 = 0, and 3·(−1) = −3. The sum is 4 + 0 − 3 = 1.",
         "10 would be right for [1, 2, 0] · [2, 4, 0], a different pair. It is not this sum.",
         "8 is 4 + 0 + something that forgot the minus on the last product, using +3 and then dropping a 1, or 2·4. It is not 4 + 0 − 3.",
         "0 would mean the vectors are perpendicular. The positive 4 and the negative 3 do not cancel all the way."]))

    items.append(q(
        "math-03", M, "bronze", ["dot-product"],
        "u = [1, 2, 0] and v = [2, 4, 0]. Which statement is true?",
        ["v is 2 times u, and the dot product u · v is 10.",
         "The dot product is 0, so the vectors are perpendicular.",
         "The dot product is 7, the sum of all six numbers.",
         "The vectors have different directions because their first entries differ."],
        0,
        ["2·[1, 2, 0] = [2, 4, 0]. The dot product is 1·2 + 2·4 + 0·0 = 10. Same direction, scaled.",
         "A dot product of 0 would be perpendicular. This one is 10.",
         "Adding every entry mixes the two vectors instead of multiplying matching slots. The sum of entries is 1+2+0+2+4+0 = 9, not the dot product, and 7 is a different wrong total.",
         "Matching direction does not require the entries to be equal. A positive scale keeps the direction."]))

    items.append(q(
        "math-04", M, "silver", ["dot-product"],
        "[1, 0] · [1, 0] = 1, and [1, 0] · [10, 0] = 10. The two second vectors point the same way. What does this show?",
        ["The plain dot product grows with length, so a bigger score is not automatically a closer direction.",
         "The dot product ignores length, so the two scores should have matched.",
         "A dot product of 10 means the vectors are perpendicular.",
         "Only the first slot of a vector is ever multiplied."],
        0,
        ["[10, 0] is the same direction as [1, 0] and ten times longer, and the dot product is ten times larger. Direction and size are tangled together in the raw dot product.",
         "The scores differ, so this example is exactly why you cannot say the raw dot product ignores length.",
         "Perpendicular vectors have dot product 0, not 10. These two are parallel.",
         "Both slots are part of the rule. The second slots here happen to be 0, so they add nothing, but they are still in the product."]))

    items.append(q(
        "math-05", M, "bronze", ["dot-product"],
        "Which pair has dot product 0?",
        ["[3, 1] and [1, −3]", "[1, 1] and [2, 2]", "[4, 0] and [1, 0]", "[2, 3] and [1, 1]"],
        0,
        ["3·1 + 1·(−3) = 3 − 3 = 0. The vectors are perpendicular.",
         "1·2 + 1·2 = 4, not 0. These point the same way.",
         "4·1 + 0·0 = 4, not 0. They share the x-direction.",
         "2·1 + 3·1 = 5, not 0."]))

    items.append(q(
        "math-06", M, "silver", ["dot-product"],
        "Song counts for five genres are u = [2, 0, 4, 2, 6]. Which other listener has counts in exactly the same proportions, meaning their vector is a positive scale of u?",
        ["[1, 0, 2, 1, 3]", "[2, 0, 4, 2, 5]", "[4, 0, 2, 2, 6]", "[3, 1, 5, 3, 7]"],
        0,
        ["[1, 0, 2, 1, 3] is u multiplied by 1/2. Every genre keeps the same share.",
         "The last slot changed from 6 to 5 and the others did not scale with it, so the proportions moved.",
         "The third slot went from 4 to 2 while the first went from 2 to 4. Those are not the same scale factor.",
         "A 1 appeared in a slot that was 0, so this is not a scale of u. A scale would keep that slot at 0."]))

    items.append(q(
        "math-07", M, "gold", ["dot-product"],
        "Two document vectors are nonnegative. Their dot product is large. Which conclusion is safe?",
        ["They both put weight on some of the same word slots. It does not, by itself, prove the documents are the same length.",
         "The documents are perpendicular.",
         "Every word slot in both documents must be identical.",
         "The dot product being large means both vectors are the zero vector."],
        0,
        ["A large dot product of nonnegative vectors means some matching slots are both nonzero and not tiny. Length can still differ: [1, 0] and [10, 0] have a larger dot product than [1, 0] with itself.",
         "Perpendicular would give a dot product of 0, not a large one.",
         "Many different pairs share one heavy slot and differ everywhere else. Identical entries are sufficient for a nonzero dot product, not necessary.",
         "The zero vector dots to 0 with everything. A large product means the opposite of both being zero."]))

    items.append(q(
        "math-08", M, "bronze", ["vectors"],
        "A rover adds movement vectors. It first moves by [2, −1], then by [−1, 4]. Where does it end, relative to the start?",
        ["[1, 3]", "[3, 3]", "[1, −5]", "[−2, −4]"],
        0,
        ["Add slotwise: 2 + (−1) = 1 and −1 + 4 = 3, so [1, 3].",
         "[3, 3] adds the absolute values of the first slots instead of 2 + (−1).",
         "[1, −5] subtracts 4 from −1 instead of adding it.",
         "[−2, −4] multiplies the slots instead of adding the vectors."]))

    items.append(q(
        "math-09", M, "silver", ["vectors"],
        "Which pair of movement vectors can be scaled and added to reach any point in the plane?",
        ["[1, 0] and [0, 1]", "[1, 2] and [2, 4]", "[1, 0] and [3, 0]", "[2, 2] and [−1, −1]"],
        0,
        ["These two point along different axes. Any target [a, b] is a·[1, 0] + b·[0, 1]. They are not multiples of each other.",
         "[2, 4] is exactly 2·[1, 2]. Every combination stays on that one line.",
         "Both vectors have a second slot of 0, so no combination can change y.",
         "[−1, −1] is a negative scale of [2, 2]. Combinations stay on the diagonal line."]))

    items.append(q(
        "math-10", M, "bronze", ["matrices"],
        "A is 2×4 and B is 4×3. Which statement is true?",
        ["AB exists and is 2×3.", "AB exists and is 4×4.", "AB exists and is 2×4.", "AB does not exist, because 2 does not equal 3."],
        0,
        ["The inner dimensions are both 4, so the product exists. The outer dimensions give 2×3.",
         "4×4 would be a product of the two inner sizes. The result uses the outer sizes.",
         "2×4 is the shape of A, not of AB. The columns come from B, and B has 3 of them.",
         "You compare A's columns (4) with B's rows (4). The 2 and the 3 are the outer sizes and do not need to match."]))

    items.append(q(
        "math-11", M, "bronze", ["matrices"],
        "A is 3×5 and C is 3×5. Which product is legal?",
        ["Neither AC nor CA is legal.", "AC is legal and is 3×3.", "CA is legal and is 5×5.", "Both AC and CA are legal."],
        0,
        ["AC needs 5 = 3, and CA needs 5 = 3. Both fail. Same shape does not mean a product exists. A times the transpose of C would be the matching case.",
         "AC would need A's 5 columns to meet C's 3 rows. They do not.",
         "CA needs C's 5 columns to meet A's 3 rows. They do not.",
         "Both inner pairs fail, so neither product is legal."]))

    items.append(q(
        "math-12", M, "silver", ["matrices"],
        "A = [[1, 0, 2], [0, 3, 1]] and B = [[1, 4], [2, 0], [0, 1]]. What is AB?",
        ["[[1, 6], [6, 1]]", "[[1, 4], [6, 0]]", "[[3, 6], [3, 1]]", "[[1, 6], [0, 1]]"],
        0,
        ["Row 1 with the columns: 1·1+0·2+2·0 = 1 and 1·4+0·0+2·1 = 6. Row 2: 0·1+3·2+1·0 = 6 and 0·4+3·0+1·1 = 1. So [[1, 6], [6, 1]].",
         "This keeps B's first row and a partial second row. It never dots row 2 of A with column 1 of B, which is 6, not a shape like [6, 0] from dropping the bias of B.",
         "The top-left 3 adds 1+2+0 instead of the weighted sum 1. The rest does not match the row-column dots either.",
         "The bottom-left entry is 6, not 0. That entry is the dot of [0, 3, 1] with [1, 2, 0]."]))

    items.append(q(
        "math-13", M, "gold", ["matrices"],
        "A weight matrix is 2×2. Features arrive as [redness, roundness]. The team swaps the feature order to [roundness, redness] and wants the two scores to stay the same, in the same order. The old matrix is [[2, 1], [1, 3]], so the first score was 2·redness + 1·roundness. Which new matrix restores both scores?",
        ["[[1, 2], [3, 1]]", "[[2, 1], [1, 3]]", "[[2, 2], [3, 3]]", "[[1, 3], [2, 1]]"],
        0,
        ["The new input is [roundness, redness]. To get 1·roundness + 2·redness, the first row must be [1, 2]. The second old score was 1·redness + 3·roundness, so the new row is [3, 1].",
         "Keeping the old matrix now computes 2·roundness + 1·redness as the first score, which is the swapped formula, not the original.",
         "These rows are not rearrangements of the old weights. The first score would be 2·roundness + 2·redness.",
         "The first row [1, 3] computes 1·roundness + 3·redness, which was not the first score. It mixes the two old formulas."]))

    items.append(q(
        "math-14", M, "silver", ["matrices"],
        "U is 2×2 and V is 2×3. Scores are the product UV. Which claim is always true, even if U is edited and V is held fixed?",
        ["Each reader's score vector is some mix of the two rows of V, so it has 3 entries.",
         "Both readers always give book 2 the same score.",
         "Book 1's score can never change when U changes.",
         "UV is a 3×3 matrix."],
        0,
        ["U is 2×2 and V is 2×3, so UV is 2×3: one row of 3 scores per reader. Each row of the product is that row of U dotted with the columns of V, which is a linear mix of the rows of V.",
         "The two readers get the same book-2 score only for special rows of U, not for every edit.",
         "Book 1's column is used in the product. Changing U changes those dots in general.",
         "The outer shapes are 2 and 3, so the product is 2×3, not 3×3."]))

    items.append(q(
        "math-15", M, "bronze", ["stats"],
        "What is the mean of 4, 8, 8, and 12?",
        ["8", "4", "12", "32"],
        0,
        ["The sum is 4+8+8+12 = 32. The mean is 32/4 = 8.",
         "4 is the smallest value, not the average.",
         "12 is the largest value, not the average.",
         "32 is the sum before dividing by the count 4."]))

    items.append(q(
        "math-16", M, "silver", ["stats"],
        "The numbers are 1, 1, 5, 5. What is the population variance (divide by n)?",
        ["4", "2", "16", "16/3"],
        0,
        ["The mean is 3. Squared deviations are 4, 4, 4, and 4, summing to 16. Population variance divides by n = 4, so 16/4 = 4.",
         "2 is the population standard deviation, the square root of 4, not the variance.",
         "16 is the sum of squared deviations before dividing.",
         "16/3 is the sample variance, which divides by n−1 = 3. The question asked for the population version."]))

    items.append(q(
        "math-17", M, "silver", ["stats"],
        "Using the same numbers 1, 1, 5, 5, what is the sample variance (divide by n−1)?",
        ["16/3", "4", "2", "8"],
        0,
        ["The sum of squared deviations from the mean 3 is 16. Sample variance divides by n−1 = 3, so 16/3.",
         "4 is the population variance, which divides by n rather than n−1.",
         "2 is the population standard deviation.",
         "8 would be 16 divided by 2, which is neither n nor n−1."]))

    items.append(q(
        "math-18", M, "bronze", ["stats"],
        "Predictor P misses by 0, 0, and 6. Predictor Q misses by 2, 2, and 2. What happens if the team switches from the sum of absolute errors to the sum of squared errors?",
        ["They tie on absolute error, and Q is better on squared error.",
         "P is better on both.",
         "Q is better on absolute error, and they tie on squared error.",
         "P is better on squared error, because one of P's errors is 0."],
        0,
        ["Absolute sums: |0|+|0|+|6| = 6 and |2|+|2|+|2| = 6, a tie. Squared sums: 0+0+36 = 36 and 4+4+4 = 12. Q's squared total is smaller, so Q is better on that measure.",
         "P is not better on absolute error. The totals tie. P is worse on squared error.",
         "They do not differ on absolute error, and they do not tie once the errors are squared.",
         "A zero error helps P, but the squared 6 costs 36, which overwhelms Q's three small squares. Having a zero is not enough."]))

    items.append(q(
        "math-19", M, "gold", ["stats"],
        "Why does squaring the deviations make one far miss matter more than several modest misses that add to the same absolute total?",
        ["The square of a large number grows faster than the number itself, so 6² = 36 while three separate 2² terms add to 12.",
         "Squaring removes the effect of distance, so a miss of 6 counts the same as a miss of 2.",
         "Variance always divides by n−1, which is what creates the difference.",
         "The mean of the errors is always the same as the largest error."],
        0,
        ["Absolute values 2+2+2 and 6 are equal, but squares are not: 4+4+4 = 12 and 36. The square function curves upward, so the far point dominates.",
         "Squaring increases the influence of large deviations. It does not flatten them.",
         "The divisor is shared. The gap between 36 and 12 is already in the sum, before you divide by n or n−1.",
         "The mean of 0, 0, and 6 is 2, not 6. The mean is not defined to be the largest error."]))

    items.append(q(
        "math-20", M, "bronze", ["probability"],
        "A fair coin and a fair six-sided die are tossed independently. What is the probability of heads and a 6?",
        ["1/12", "1/2", "1/6", "2/3"],
        0,
        ["Independence lets you multiply: (1/2)·(1/6) = 1/12.",
         "1/2 is the chance of heads alone, ignoring the die.",
         "1/6 is the chance of a 6 alone, ignoring the coin.",
         "2/3 is not the product of these two probabilities, and these events are not being added."]))

    items.append(q(
        "math-21", M, "silver", ["probability"],
        "A bag has 3 red marbles and 2 blue marbles. You draw one and do not put it back. It is red. What is the probability the second draw is also red?",
        ["1/2", "3/5", "2/5", "3/4"],
        0,
        ["After a red leaves, 2 red and 2 blue remain, 4 marbles. The chance the next is red is 2/4 = 1/2.",
         "3/5 is the chance the first marble is red, before any draw. The question conditions on the first already being red.",
         "2/5 is the chance the first is blue. That is a different event.",
         "3/4 would be right if 3 red remained out of 4, but one red was removed, so 2 red remain, not 3."]))

    items.append(q(
        "math-22", M, "gold", ["probability"],
        "Events A and B can each happen, and they cannot happen together. Which statement is true?",
        ["They are not independent, because learning that A happened tells you B did not.",
         "They are independent, because they never occur on the same trial.",
         "P(A and B) equals P(A)·P(B), which is positive.",
         "P(A|B) equals P(A)."],
        0,
        ["If A happened, B's chance drops to 0, which is not P(B) unless B was already impossible. Knowing A changes the chance of B, so the events are dependent. Mutually exclusive possible events are a classic case of dependence.",
         "Never happening together is exactly why the information changes. Independence would mean one event does not change the chance of the other.",
         "P(A and B) = 0. The product P(A)·P(B) is positive if both events are possible. They are not equal, so the independence formula fails.",
         "P(A|B) = 0, because A cannot happen once B has. That equals P(A) only if A was impossible."]))

    items.append(q(
        "math-23", M, "silver", ["bayes"],
        "1% of email is phishing. A filter flags 90% of phishing and 10% of real mail. In 1000 emails, about how many flags are real mail, and about how many are phishing?",
        ["99 real and 9 phishing, so most flags are real mail.",
         "9 real and 99 phishing, so most flags are phishing.",
         "900 real and 100 phishing.",
         "10 real and 10 phishing, an even split."],
        0,
        ["About 10 emails are phishing and 90% of them, 9, are flagged. About 990 are real and 10% of them, 99, are flagged. 99 is much larger than 9.",
         "This swaps the two counts. The 90% applies to the small phishing pile, not to the large real pile.",
         "900 would be 90% of all mail, not 90% of the phishing slice. There are only about 10 phishing emails.",
         "The base rates are not equal, so equal flag counts would be a coincidence this filter does not produce."]))

    items.append(q(
        "math-24", M, "gold", ["bayes"],
        "A condition has prior probability 1%. A test catches 99% of true cases and also comes back positive for 1% of people without the condition. What is P(condition | positive), approximately?",
        ["1/2", "99/100", "1/100", "99/1"],
        0,
        ["In 10,000 people, about 100 have the condition and 99 of them test positive. About 9,900 do not, and 1% of them, 99, also test positive. Positives are 99 + 99, and half of those have the condition. The posterior is 1/2, not 99%.",
         "99/100 is the true positive rate, P(positive | condition). The question asks the reverse, and the condition is rare, so false positives are just as numerous as true positives.",
         "1/100 is the prior, before the test. A positive test raises it, here as far as 1/2.",
         "99/1 is not a probability. It also treats the false-positive count as 1 person instead of about 99."]))

    items.append(q(
        "math-25", M, "silver", ["bayes"],
        "You have a fair coin and a two-headed coin. You pick one at random and flip heads. What is the probability you picked the two-headed coin?",
        ["2/3", "1/2", "1/3", "1"],
        0,
        ["The two-headed coin always lands heads. The fair coin does so half the time. Each coin was equally likely. The three equally likely heads outcomes are: two-headed side A, two-headed side B, and fair heads. Two of those three belong to the two-headed coin, so the chance is 2/3.",
         "1/2 is the prior, before seeing heads. Heads is more expected from the two-headed coin, so the posterior rises.",
         "1/3 is the share of the heads outcomes that come from the fair coin, the reverse of the question.",
         "1 would mean heads is impossible from the fair coin. The fair coin can land heads, so some probability remains on it."]))

    items.append(q(
        "math-26", M, "gold", ["bayes"],
        "Prior of an event is 0.2. A detector reports it with probability 0.5 when it is real and with probability 0.1 when it is not. What is P(real | reported)?",
        ["5/9", "1/2", "1/5", "4/5"],
        0,
        ["Numerator: 0.5 · 0.2 = 0.1. Denominator: 0.1 + 0.1 · 0.8 = 0.18. The ratio is 0.1/0.18 = 1/1.8 = 5/9.",
         "1/2 is the detector's true-positive rate, not the posterior. The false alarms still have to be counted.",
         "1/5 is the prior. The report should move it, and here it moves it up to 5/9.",
         "4/5 would be right if you ignored false alarms and also inverted the arithmetic. The denominator is 0.18, not 0.125, and the result is not 0.8."]))

    items.append(q(
        "math-27", M, "bronze", ["probability"],
        "P(rain) = 0.3 and P(late | rain) = 0.6. The bus is late only from rain in this toy story: if it did not rain, it is not late. What is P(rain and late)?",
        ["0.18", "0.6", "0.9", "0.3"],
        0,
        ["P(rain and late) = P(late | rain) · P(rain) = 0.6 · 0.3 = 0.18.",
         "0.6 is the conditional probability, not the joint. You still have to account for rain being uncommon.",
         "0.9 is 0.3 + 0.6, adding a conditional to a probability of a different event. These are not disjoint pieces of one whole in that way.",
         "0.3 is P(rain), which includes days when it rained and the bus was not late."]))

    items.append(q(
        "math-28", M, "silver", ["stats", "vectors"],
        "The population standard deviation of 1, 1, 5, 5 is 2. What would the population standard deviation be if you added 10 to every number?",
        ["2", "12", "4", "20"],
        0,
        ["Adding 10 moves the mean from 3 to 13 and leaves every deviation unchanged. Spread does not change, so the standard deviation stays 2.",
         "12 adds 10 to the standard deviation. Shifting the whole list does not add to the spread.",
         "4 is the variance, not a new standard deviation. The variance stays 4 as well, and its square root stays 2.",
         "20 would be 2 times the added constant. Scaling the numbers would change the spread. Adding a constant does not."]))

    items.append(q(
        "math-29", M, "gold", ["dot-product", "matrices"],
        "Reader tastes are the row [1, 1]. Book columns are [2, 0], [1, 2], and [2, 0], in that order. A book's score is the taste row dotted with the book's column. Which statement is true?",
        ["Book 2 scores 3, and books 1 and 3 each score 2.",
         "All three books score 2.",
         "Book 1 scores 0 because its second feature is 0.",
         "Book 2 scores 1, the first entry of its column."],
        0,
        ["Book 1: 1·2 + 1·0 = 2. Book 2: 1·1 + 1·2 = 3. Book 3 matches book 1, so 2. Book 2 is strictly highest.",
         "Book 2's second feature is 2, not 0, so its dot product is 3 rather than 2.",
         "A zero in one slot removes only that slot's product. The first slot still contributes 2.",
         "The score uses both features. Stopping after the first entry drops the +2 from the second slot."]))

    items.append(q(
        "math-30", M, "bronze", ["dot-product"],
        "What is [2, −1, 4] · [1, 2, 0]?",
        ["0", "4", "8", "3"],
        0,
        ["2·1 + (−1)·2 + 4·0 = 2 − 2 + 0 = 0.",
         "4 is the third entry of the first vector, not the sum of the slot products.",
         "8 would count 2·1 + (−1)·(−2) + 4·1 or a similar sign error. The second product is −2, and the third is 0.",
         "3 is the sum of the second vector's entries, which is not a dot product with the first."]))

    assert dot([2, -1, 4], [1, 2, 0]) == 0
    assert len(items) >= 25
    return items
