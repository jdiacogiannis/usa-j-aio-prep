from .common import q, traced


def questions():
    items = []

    items.append(traced(
        "code-01", "bronze", ["loops"],
        "What does this program print?",
        """
        total = 0
        for n in [1, 2, 3, 4]:
            if n % 2 == 0:
                total += n
        print(total)
        """,
        ["6", "10", "4", "0"],
        ["Even values 2 and 4 are added. 2 + 4 = 6. The odds are skipped by the if.",
         "10 is the sum of all four numbers. The if throws out 1 and 3.",
         "4 is only the last even number. The total already held 2 before that pass.",
         "0 is the starting value. The loop does change it."],
        "6"))

    items.append(traced(
        "code-02", "bronze", ["loops"],
        "What does this program print?",
        """
        s = 0
        for i in range(1, 5):
            s += i
        print(s)
        """,
        ["10", "15", "5", "4"],
        ["range(1, 5) yields 1, 2, 3, and 4. Their sum is 10. The end value 5 is not included.",
         "15 is 1+2+3+4+5, which would require range(1, 6).",
         "5 is the excluded end of the range, not the sum.",
         "4 is the last included number, not the running total."],
        "10"))

    items.append(traced(
        "code-03", "bronze", ["conditionals"],
        "What does this program print?",
        """
        x = 7
        if x > 10:
            print("high")
        elif x > 5:
            print("mid")
        else:
            print("low")
        """,
        ["mid", "high", "low", "7"],
        ["7 is not greater than 10, so the first branch is skipped. 7 is greater than 5, so the elif runs and prints mid.",
         "high would require x > 10. 7 fails that test.",
         "low is the else, which runs only when both tests fail. The elif succeeds.",
         "The program prints a word from the branches, not the stored number."],
        "mid"))

    items.append(traced(
        "code-04", "bronze", ["lists"],
        "What does this program print?",
        """
        a = [1, 2]
        b = a
        b.append(3)
        print(a)
        """,
        ["[1, 2, 3]", "[1, 2]", "[3]", "[1, 2, 3, 3]"],
        ["b = a does not copy. Both names refer to one list, so append changes a as well.",
         "[1, 2] would be right if b were a copy. Assignment of a list shares the object.",
         "append adds to the existing list. It does not replace the list with [3].",
         "append runs once, so 3 appears once, not twice."],
        "[1, 2, 3]"))

    items.append(traced(
        "code-05", "silver", ["lists"],
        "What does this program print?",
        """
        a = [1, 2]
        b = a
        c = a[:]
        b.append(3)
        c.append(4)
        print(a, c)
        """,
        ["[1, 2, 3] [1, 2, 4]", "[1, 2, 3, 4] [1, 2, 4]", "[1, 2] [1, 2, 4]", "[1, 2, 3] [1, 2, 3, 4]"],
        ["b shares a, so a becomes [1, 2, 3]. c is a slice copy made before that append, so c starts as [1, 2] and then gains 4.",
         "4 is appended to the copy, not to a. a does not contain 4.",
         "b.append(3) does change a, because b and a are the same list.",
         "c was copied before the 3 was appended, so c never received 3."],
        "[1, 2, 3] [1, 2, 4]"))

    items.append(traced(
        "code-06", "bronze", ["dicts"],
        "What does this program print?",
        """
        d = {"a": 1}
        d["b"] = d["a"] + 1
        print(d["b"])
        """,
        ["2", "1", "a", "3"],
        ["d['a'] is 1, and 1 + 1 is stored under 'b'. The print shows that stored 2.",
         "1 is the old value of 'a', not the value that was written to 'b'.",
         "The program prints the value, not the key 'a'.",
         "Nothing adds an extra 1 after the assignment. The stored value is exactly d['a'] + 1."],
        "2"))

    items.append(traced(
        "code-07", "silver", ["dicts"],
        "What does this program print?",
        """
        counts = {}
        for word in ["cat", "dog", "cat"]:
            counts[word] = counts.get(word, 0) + 1
        print(counts["cat"], counts["dog"])
        """,
        ["2 1", "1 1", "3 0", "2 2"],
        ["cat is seen twice, so its count goes 1 then 2. dog is seen once. get supplies 0 the first time a word appears.",
         "cat is not left at 1. The second cat adds another 1.",
         "There are two distinct words, but the printed numbers are the counts, and dog's count is 1, not 0. 3 would be the length of the list.",
         "dog appears once, not twice."],
        "2 1"))

    items.append(traced(
        "code-08", "bronze", ["functions"],
        "What does this program print?",
        """
        def f(x):
            print(x)
            return x + 1
        y = f(2)
        print(y)
        """,
        ["2\n3", "3", "2", "2\n2"],
        ["f(2) prints 2 and returns 3. y stores the returned 3, and the second print shows 3. Both lines appear.",
         "3 is only the second line. The function also prints its input before returning.",
         "2 is only the first line. The caller then prints the returned value, which is 3.",
         "The return value is x + 1, not x. The second line is not another copy of the input."],
        "2\n3"))

    items.append(traced(
        "code-09", "silver", ["functions"],
        "What does this program print?",
        """
        def g(x):
            x = x + 1
        a = 4
        g(a)
        print(a)
        """,
        ["4", "5", "None", "1"],
        ["Integers are passed by value in the sense that rebinding the parameter x does not rebind the caller's a. a stays 4. The function also returns nothing that the caller stores.",
         "5 is the value of the local x. That name dies when the function returns, and a was never assigned again.",
         "The function returns None, but the program prints a, not the return value.",
         "1 is the amount added inside the function, not the value of a."],
        "4"))

    items.append(traced(
        "code-10", "gold", ["functions", "lists"],
        "What does this program print?",
        """
        def add(item, box=[]):
            box.append(item)
            return box
        print(add(1))
        print(add(2))
        """,
        ["[1]\n[1, 2]", "[1]\n[2]", "[1, 2]\n[1, 2]", "[2]\n[2]"],
        ["The default list is created once, when the function is defined, and reused. The first call returns [1]. The second call appends 2 onto that same list and returns [1, 2].",
         "[2] would be right if each call got a fresh list. A mutable default is shared across calls that omit the argument.",
         "The first call has not seen 2 yet, so the first line is [1], not [1, 2].",
         "1 was appended and was not removed. The second line still contains it."],
        "[1]\n[1, 2]"))

    items.append(traced(
        "code-11", "bronze", ["loops"],
        "What does this program print?",
        """
        count = 0
        for i in range(3):
            for j in range(3):
                if i == j:
                    count += 1
        print(count)
        """,
        ["3", "9", "6", "1"],
        ["The pairs (i, j) are a 3 by 3 grid. i equals j on the three diagonal pairs (0, 0), (1, 1), and (2, 2).",
         "9 is the number of pairs, not the number of pairs where the indexes match.",
         "6 would be the off-diagonal pairs, the ones the if skips.",
         "The outer loop runs three times, and each pass has one matching j, so the count is 3 rather than 1."],
        "3"))

    items.append(traced(
        "code-12", "silver", ["loops", "lists"],
        "What does this program print?",
        """
        nums = [3, 1, 4, 1]
        out = []
        for n in nums:
            if n > 1:
                out.append(n * 2)
        print(out)
        """,
        ["[6, 8]", "[6, 2, 8, 2]", "[3, 4]", "[8]"],
        ["3 and 4 pass the test. 3·2 = 6 and 4·2 = 8. Both 1s fail n > 1 and are left out.",
         "That list doubles every element, including the 1s that the if rejects.",
         "The body appends the doubled value, not the original n.",
         "4 is not the only value above 1. 3 is also kept, and it is processed first."],
        "[6, 8]"))

    items.append(traced(
        "code-13", "bronze", ["strings"],
        "What does this program print?",
        """
        word = "ai"
        print(word * 3)
        """,
        ["aiaiai", "ai3", "ai ai ai", "3"],
        ["Multiplying a string by 3 repeats the characters three times with nothing in between.",
         "The * operator on a string does not append the digit character 3.",
         "No spaces are inserted. The repeat is concatenation.",
         "3 would be the multiplier alone. The program prints the repeated string."],
        "aiaiai"))

    items.append(traced(
        "code-14", "silver", ["recursion"],
        "What does this program print?",
        """
        def f(n):
            if n == 0:
                return 1
            return n * f(n - 1)
        print(f(4))
        """,
        ["24", "10", "4", "120"],
        ["This is factorial with f(0) = 1. f(4) = 4·3·2·1·1 = 24.",
         "10 would be 1+2+3+4, a sum. This function multiplies.",
         "4 is the argument, not the returned product.",
         "120 is 5!, which would be f(5). The call is f(4)."],
        "24"))

    items.append(traced(
        "code-15", "gold", ["recursion"],
        "What does this program print?",
        """
        def mystery(n):
            if n < 2:
                return n
            return mystery(n - 1) + mystery(n - 2)
        print(mystery(6))
        """,
        ["8", "13", "6", "5"],
        ["The base cases are mystery(0) = 0 and mystery(1) = 1. Then 1, 2, 3, 5, 8 for n = 2 through 6. mystery(6) = 8.",
         "13 is the next Fibonacci number, mystery(7), not mystery(6).",
         "6 is the input. The function does not return its input once n is at least 2.",
         "5 is mystery(5). The call asks for one step further, 5 + 3 = 8."],
        "8"))

    items.append(traced(
        "code-16", "silver", ["recursion"],
        "What does this program print?",
        """
        def cheer(n):
            if n == 0:
                return ""
            return "go" + cheer(n - 1)
        print(cheer(3))
        """,
        ["gogogo", "go", "gogogogo", "3go"],
        ["cheer(3) = 'go' + cheer(2), and that unfolds to three copies. cheer(0) adds an empty string and stops.",
         "A single go would be cheer(1), not cheer(3).",
         "Four copies would be cheer(4). The base case stops at 0 after three additions.",
         "The function never concatenates the digits of n. It concatenates the letters go."],
        "gogogo"))

    items.append(traced(
        "code-17", "bronze", ["conditionals"],
        "What does this program print?",
        """
        score = 3
        score += 2
        if score == 5:
            score = 0
        print(score)
        """,
        ["0", "5", "3", "2"],
        ["score becomes 5, the if test 5 == 5 succeeds, and the body stores 0. The print happens after that assignment.",
         "5 is the value before the if body. The body replaces it.",
         "3 is the starting value, before += 2.",
         "2 is the amount that was added, not the final stored value."],
        "0"))

    items.append(traced(
        "code-18", "gold", ["lists", "functions"],
        "A model is supposed to keep its weight fixed during prediction. What does this program print?",
        """
        def predict(x, weights):
            score = x * weights[0]
            weights[0] += 1
            return score
        weights = [2]
        print(predict(3, weights))
        print(predict(3, weights))
        """,
        ["6\n9", "6\n6", "9\n12", "9\n9"],
        ["The first call uses weight 2 and returns 3·2 = 6, then bumps the weight to 3. The second call uses 3 and returns 9. The list is shared with the caller, so the bump sticks. The score is computed before the bump.",
         "The second call does not see the original 2. The function mutates the list it was given.",
         "9 then 12 would be right if the weight were incremented before the multiplication. The code multiplies first.",
         "The two calls do not return the same score, because the weight changed between them."],
        "6\n9"))

    items.append(traced(
        "code-19", "silver", ["loops"],
        "What does this program print?",
        """
        total = 1
        for k in range(4):
            total *= 2
        print(total)
        """,
        ["16", "8", "32", "4"],
        ["range(4) runs four times, and each pass doubles. 1·2·2·2·2 = 16.",
         "8 is three doublings. The range produces four passes: k = 0, 1, 2, 3.",
         "32 would be five doublings, range(5), or a start of 2.",
         "4 is the count of passes, not the doubled total."],
        "16"))

    items.append(traced(
        "code-20", "bronze", ["lists"],
        "What does this program print?",
        """
        image = [[1, 2, 3], [4, 5, 6]]
        print(image[1][2])
        """,
        ["6", "2", "4", "3"],
        ["Index 1 is the second row, [4, 5, 6]. Index 2 of that row is 6. Indexes start at 0.",
         "2 is row 0, column 1, which would be image[0][1].",
         "4 is the start of row 1, image[1][0], not column 2.",
         "3 is the end of row 0, image[0][2]."],
        "6"))

    items.append(traced(
        "code-21", "gold", ["lists"],
        "This builds a transpose by walking columns in the outer loop. What does it print?",
        """
        image = [[1, 2, 3], [4, 5, 6]]
        result = []
        for c in range(3):
            new_row = []
            for r in range(2):
                new_row.append(image[r][c])
            result.append(new_row)
        print(result)
        """,
        ["[[1, 4], [2, 5], [3, 6]]", "[[1, 2, 3], [4, 5, 6]]", "[[1, 2], [3, 4], [5, 6]]", "[[1, 4], [1, 4], [1, 4]]"],
        ["c is the column and r is the row, and the code reads image[r][c]. Each new row is one old column: [1, 4], then [2, 5], then [3, 6].",
         "That is the original image. The loops rebuild it column by column, so the shape flips.",
         "That grouping reads the six numbers in row-major order and chops them into pairs. The indexes here do not do that.",
         "Repeating [1, 4] would happen if every pass used column 0. c changes, so the later columns appear."],
        "[[1, 4], [2, 5], [3, 6]]"))

    items.append(traced(
        "code-22", "silver", ["dicts", "conditionals"],
        "What does this program print?",
        """
        grades = {"sam": 3, "ari": 5}
        name = "ari"
        if name in grades and grades[name] >= 4:
            print("pass")
        else:
            print("retry")
        """,
        ["pass", "retry", "5", "ari"],
        ["ari is a key, and 5 >= 4, so both parts of the and succeed. The program prints pass.",
         "retry would run for sam, whose grade is 3, or for a missing name. The name here is ari.",
         "5 is the stored grade. The branch prints a word, not the number.",
         "The branch does not print the key. It prints pass or retry."],
        "pass"))

    items.append(traced(
        "code-23", "gold", ["loops", "lists"],
        "What does this program print?",
        """
        nums = [1, 2, 3, 4]
        i = 0
        while i < len(nums):
            if nums[i] % 2 == 1:
                nums.pop(i)
            else:
                i += 1
        print(nums)
        """,
        ["[2, 4]", "[1, 2, 3, 4]", "[4]", "[]"],
        ["When an odd value is popped, i is not incremented, so the next value slides into the same index and is checked. 1 is removed, then 3 is removed, and the evens remain in order: [2, 4].",
         "The loop does pop. The list does not stay unchanged.",
         "2 is even, so it is kept. Only the odds are removed.",
         "The evens fail the if and are not popped. The list does not become empty."],
        "[2, 4]"))

    items.append(traced(
        "code-24", "bronze", ["functions"],
        "What does this program print?",
        """
        def area(w, h):
            return w * h
        print(area(3, 4) + 1)
        """,
        ["13", "12", "7", "34"],
        ["The function returns 3·4 = 12, and the caller adds 1 after the return, so the print is 13.",
         "12 is the return value before the caller adds 1.",
         "7 is 3+4, an addition the function does not do.",
         "34 would be concatenation of the digits, not a product plus one."],
        "13"))

    items.append(traced(
        "code-25", "silver", ["pseudocode"],
        "What does this pseudocode output?",
        """
        total ← 0
        for each number in the list 5, 1, 4, 2
            if number is odd
                add number to total
        output total
        """,
        ["6", "12", "5", "4"],
        ["The odd numbers are 5 and 1. 4 and 2 are even and are skipped. 5 + 1 = 6.",
         "12 is the sum of all four numbers, which ignores the odd test.",
         "5 is only the first odd number. The loop also adds 1.",
         "4 is even, so the if does not add it."],
        "6",
        code_label="Pseudocode",
        executable="""
        total = 0
        for number in [5, 1, 4, 2]:
            if number % 2 == 1:
                total += number
        print(total)
        """))

    items.append(traced(
        "code-26", "gold", ["pseudocode"],
        "What does this pseudocode output?",
        """
        stack ← empty list
        for each token in A, B, C
            put token on the end of stack
        output the last item of stack, then remove it
        output the last item of stack
        """,
        ["C then B", "A then B", "C then A", "A then C"],
        ["The stack ends as [A, B, C]. The last item is C, and it is removed. The new last item is B. The outputs are C, then B.",
         "A is at the front. The procedure reads and removes the end, not the front.",
         "After C is removed, the end is B, not A.",
         "A is not removed, and C is the first output rather than the second."],
        "C then B",
        code_label="Pseudocode",
        executable="""
        stack = []
        for token in ["A", "B", "C"]:
            stack.append(token)
        print(stack[-1], "then", stack[-2])
        """))

    items.append(traced(
        "code-27", "silver", ["pseudocode", "conditionals"],
        "A gate uses this rule. What does it output for energy = 2 and danger = 6?",
        """
        number ← 2 * energy - danger - 1
        if number > 0
            output number
        else
            output 0
        """,
        ["0", "−3", "2", "1"],
        ["number = 2·2 − 6 − 1 = −3, which is not greater than 0, so the else outputs 0. The negative value is discarded by the rule.",
         "−3 is the raw number. The rule outputs 0 whenever the number is not positive.",
         "2 is the energy input, not the output of this rule.",
         "1 would require a positive number. The arithmetic is negative."],
        "0",
        code_label="Pseudocode",
        executable="""
        energy = 2
        danger = 6
        number = 2 * energy - danger - 1
        if number > 0:
            print(number)
        else:
            print(0)
        """))

    items.append(traced(
        "code-28", "bronze", ["loops"],
        "What does this program print?",
        """
        found = False
        for name in ["ada", "lin", "max"]:
            if name == "lin":
                found = True
        print(found)
        """,
        ["True", "False", "lin", "None"],
        ["The loop sets found to True when it sees lin, and nothing later sets it back. Python prints the boolean as True.",
         "found starts False, but the if succeeds on the second name and changes it.",
         "The program prints the flag, not the matching string.",
         "The variable is a boolean that was assigned. It is not left as None."],
        "True"))

    items.append(traced(
        "code-29", "gold", ["dicts"],
        "What does this program print?",
        """
        d = {"x": [1, 2]}
        alias = d["x"]
        alias.append(3)
        copy = d["x"][:]
        copy.append(4)
        print(d["x"], copy)
        """,
        ["[1, 2, 3] [1, 2, 3, 4]", "[1, 2] [1, 2, 4]", "[1, 2, 3, 4] [1, 2, 3, 4]", "[1, 2, 3] [1, 2, 4]"],
        ["alias is the same list stored under 'x', so appending 3 changes the dict. copy is a slice taken after that append, so it starts as [1, 2, 3] and then gains 4. The dict does not see the 4.",
         "The dict's list did change. alias was not a copy.",
         "4 was appended to the slice only. The dict's list stops at 3.",
         "The slice was taken after 3 was appended, so the copy already contains 3 before 4 is added."],
        "[1, 2, 3] [1, 2, 3, 4]"))

    items.append(traced(
        "code-30", "silver", ["functions", "conditionals"],
        "What does this program print?",
        """
        def clamp(x):
            if x < 0:
                return 0
            if x > 1:
                return 1
            return x
        print(clamp(-0.2), clamp(0.4), clamp(2))
        """,
        ["0 0.4 1", "−0.2 0.4 2", "0 0 1", "1 0.4 0"],
        ["−0.2 is below 0 and becomes 0. 0.4 is inside the range and is returned as itself. 2 is above 1 and becomes 1.",
         "The function does not return inputs that fall outside [0, 1]. Those two are replaced.",
         "0.4 is not less than 0 and not greater than 1, so it is not replaced by 0.",
         "The order of the prints follows the three calls: low, middle, high. It is not reversed."],
        "0 0.4 1"))

    return items
