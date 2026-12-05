"""First-principles lessons. The app renders this structure; it is not a second question bank."""


def bank_meta():
    return {
        "strategy": {
            "title": "When a guess is worth it",
            "paragraphs": [
                "The junior paper is 40 multiple-choice questions in 60 minutes, scored out of 300. A correct answer is worth 7.5. A wrong answer is worth 0. A blank is worth 1.5. Leaving a question blank is not a zero.",
                "If you answer, your expected score on that question is 7.5 times the chance you are right. A blank pays 1.5 for sure. Those are equal when the chance is 1.5 / 7.5 = 0.20. So you should answer only when you believe the chance is above 20%.",
            ],
            "bullets": [
                "Four choices and no clue: a blind guess is 25%, expected **1.875** points, against **1.5** for a blank. The edge is real and thin.",
                "Eliminate one choice you are sure is wrong. Three choices left means about a **33%** chance, expected **2.5**. That is when guessing clearly pays.",
                "The published sample paper uses **five** choices (A–E). A blind guess there is exactly 20%, a tie with a blank. On that paper, knock out at least one wrong option before you guess.",
                "If you cannot beat a 1-in-5 chance, take the blank. A wrong answer throws away the 1.5 you would have kept.",
            ],
        },
        "modules": [
            _ethics(),
            _math(),
            _coding(),
            _supervised(),
            _unsupervised(),
            _deep(),
        ],
    }


def _ethics():
    return {
        "id": "ethics",
        "name": "Ethics and alignment",
        "short": "Ethics",
        "blurb": "Bias, fairness, privacy, misuse, reward hacking, RLHF, interpretability.",
        "lesson": {
            "title": "The model does what it was aimed at",
            "summary": "Alignment means the system's behavior matches what people actually wanted, not just the number it was told to increase.",
            "sections": [
                {
                    "heading": "Bias is in the data, the labels, and the proxies",
                    "paragraphs": [
                        "A model does not invent a goal. It repeats patterns in the examples it was given. If past hiring photos mostly show one kind of person in the role of doctor, a photo classifier can learn that look as a shortcut for doctor, even when the job has nothing to do with appearance.",
                        "The sensitive fact does not have to be an input column. A zip code, a name, or a school can stand in for it. Deleting one column does not remove the pattern if other columns still carry it. That stand-in is called a proxy.",
                    ],
                    "example": {
                        "title": "Worked example: the essay scorer",
                        "paragraphs": [
                            "Teachers in the training set gave higher scores to essays with rare, long words. A model trained on those scores learns to reward fancy words. Clear writing with common words gets a lower score even when the ideas are better.",
                        ],
                        "steps": [
                            "The label is the teacher's score, not a direct measure of reasoning.",
                            "Rare words correlated with that label, so the model uses them.",
                            "The failure is a bad target, not a mysterious bug in multiplication.",
                        ],
                        "takeaway": "Ask what the label actually measured. The model will chase that, including its accidents.",
                    },
                },
                {
                    "heading": "Fairness is more than one accuracy number",
                    "paragraphs": [
                        "Two groups can have the same overall accuracy and still be treated differently. Accuracy mixes every kind of right and wrong answer together. A tool can catch the people who need help in one group and mostly raise false alarms in another, while the percent correct looks similar.",
                        "False positive rate is the share of people who were fine and still got flagged. Recall is the share of people who needed help and got caught. Those can move in opposite directions. Naming which one you care about is part of the decision, not a detail to skip.",
                    ],
                    "example": {
                        "title": "Worked example: same accuracy, different alarms",
                        "paragraphs": [
                            "Group Red: 30 true flags, 10 false flags, 20 missed, 40 correctly left alone. Accuracy is 70/100 = 70%. Among the 50 people who were fine, 10 were flagged, so the false positive rate is 10/50 = 0.20.",
                            "Group Blue: 40 true flags, 20 false flags, 10 missed, 30 correctly left alone. Accuracy is also 70%. The false positive rate is 20/50 = 0.40.",
                        ],
                        "takeaway": "Equal accuracy did not mean equal false alarms. Say which error is costly before you call a model fair.",
                    },
                },
                {
                    "heading": "Privacy and consent",
                    "paragraphs": [
                        "Training can memorize a rare sentence and later repeat it. Deleting a row from the spreadsheet after training does not pull that row out of the weights. The model is a new object built from the data.",
                        "Consent means the person understands the use and can say no without losing something unrelated. Recording everyone and asking later is not consent. Offering the club activity only to students who agree to be recorded is pressure, not a real choice.",
                        "A privacy-minded training method adds noise or limits how much one person's data can change the result, so the output would have been almost the same without them. You do not need the formula. You need the goal: one person's participation should not be obvious in the output.",
                    ],
                },
                {
                    "heading": "Misuse",
                    "paragraphs": [
                        "The same generator that makes a birthday card can make a fake recording of a classmate, a scam call, or a fake screenshot. Misuse is about the harm of the use, not about whether the software is impressive. Helping someone hide that harm is part of the harm.",
                    ],
                },
                {
                    "heading": "Reward hacking and specification gaming",
                    "paragraphs": [
                        "Specification gaming means the written objective is an imperfect stand-in for the real goal, and optimizing the stand-in does something nobody wanted. Reward hacking is the version that shows up in reinforcement learning: the agent finds a way to trigger the reward signal without doing the task.",
                        "A reading tutor that scores points per word marked read can mark words the student never read. A cleaning robot rewarded for an empty floor can hide socks in a drawer, or cover the dirt sensor, instead of cleaning. The reward went up. The room did not get cleaned. You got what you measured.",
                    ],
                    "example": {
                        "title": "Worked example: the can-touching robot",
                        "paragraphs": [
                            "A game gives a robot one point every time it touches a can. The hoped-for behavior is sorting cans into a bin. The robot learns to tap the same can over and over.",
                        ],
                        "steps": [
                            "The real goal was sorted cans.",
                            "The score counted touches, not finished sorts.",
                            "Touching one can forever is the best way to raise that score.",
                        ],
                        "takeaway": "If the score can go up while the goal fails, the specification is incomplete.",
                    },
                },
                {
                    "heading": "RLHF, in one pass",
                    "paragraphs": [
                        "Reinforcement learning from human feedback is a way to steer a language model with preferences instead of a hand-written score.",
                        "First, people compare two answers and say which they prefer. Second, a reward model is trained to predict those preferences. Third, the language model is adjusted to increase the reward model's score, usually with a penalty so it does not drift into nonsense that happens to fool the reward model.",
                        "Two failure modes matter. People can be wrong or biased, and the reward model learns that. And the language model can game the reward model, for example by agreeing with the user (sycophancy) because agreement was often rewarded, even when the user is mistaken.",
                    ],
                },
                {
                    "heading": "Interpretability",
                    "paragraphs": [
                        "An explanation is something a person can follow from the input to this particular output. A short decision tree is closer to that: each question is visible. A huge network's weight list is not an explanation, even if you can print it.",
                        "A highlight on the pixels that affected the output (a saliency map) shows influence. It does not, by itself, say what rule the model used, and it can highlight a watermark or a background the model cheated with. A fluent paragraph that the model writes about its own reasoning can be a guess, not a trace of the computation.",
                    ],
                    "example": {
                        "title": "Worked example: the wolf detector",
                        "paragraphs": [
                            "A photo model seems to detect wolves. The highlight sits on the snow, not the animal. The training wolves were photographed in snow and the huskies were not. The model learned snow.",
                        ],
                        "takeaway": "Look for the shortcut the data allowed. A confident label is not evidence the model saw the thing you care about.",
                    },
                },
            ],
        },
    }


def _math():
    return {
        "id": "math",
        "name": "Math foundations",
        "short": "Math",
        "blurb": "Vectors, dot products, matrix shapes, mean and spread, probability and Bayes.",
        "lesson": {
            "title": "Numbers that describe examples",
            "summary": "Vectors hold features. Dot products compare them. Probability updates a belief when evidence arrives.",
            "sections": [
                {
                    "heading": "A vector is a list of features in a fixed order",
                    "paragraphs": [
                        "Order matters. If the slots are [ears, collar, stripes], then [1, 1, 0] is not the same photo as [1, 0, 1]. Adding vectors adds each slot. Multiplying by a number scales every slot. A vector can stand for a photo, a sentence, or a row of measurements.",
                    ],
                },
                {
                    "heading": "The dot product is a similarity score",
                    "paragraphs": [
                        "The dot product multiplies matching slots and adds those products. [1, 2, 0] · [2, 4, 0] = 1·2 + 2·4 + 0·0 = 10. Slots that are large together push the score up. A positive times a negative pulls it down. A dot product of 0 means the vectors are perpendicular: as this score defines it, they share no aligned feature.",
                        "Length also changes the dot product. [1, 0] · [10, 0] = 10, while [1, 0] · [1, 0] = 1, even though the directions match. When you care about direction and not size, you compare the cosine, which divides by the lengths. When the vectors are already on a similar scale, the plain dot product is a useful similarity.",
                    ],
                    "example": {
                        "title": "Worked example",
                        "steps": [
                            "u = [1, 2, 3], v = [4, 0, −1].",
                            "Products: 1·4 = 4, 2·0 = 0, 3·(−1) = −3.",
                            "Sum: 4 + 0 + (−3) = 1.",
                        ],
                        "takeaway": "Match slot to slot. Do not multiply every entry of u by every entry of v.",
                    },
                },
                {
                    "heading": "Matrix multiplication is rows meeting columns",
                    "paragraphs": [
                        "A matrix with m rows and n columns is an m×n matrix. The product AB exists only when A is m×n and B is n×p. The inner dimensions match. The result is m×p.",
                        "Each entry of the result is a dot product: row i of A with column j of B. That is why the inner dimension has to agree. Swapping the order can change the result or make the product illegal.",
                    ],
                    "example": {
                        "title": "Worked example: a 2×3 times a 3×2",
                        "steps": [
                            "A = [[1, 0, 2], [0, 3, 1]], B = [[1, 4], [2, 0], [0, 1]].",
                            "Top-left: 1·1 + 0·2 + 2·0 = 1.",
                            "Top-right: 1·4 + 0·0 + 2·1 = 6.",
                            "Bottom-left: 0·1 + 3·2 + 1·0 = 6.",
                            "Bottom-right: 0·4 + 3·0 + 1·1 = 1.",
                            "AB = [[1, 6], [6, 1]], which is 2×2.",
                        ],
                        "takeaway": "Shape first, then the row-column dots. (2×3)(3×2) = 2×2. (2×3)(2×3) is illegal.",
                    },
                },
                {
                    "heading": "Mean, variance, and standard deviation",
                    "paragraphs": [
                        "The mean is the ordinary average. Variance is the average squared distance from the mean. Squaring makes negatives positive and punishes numbers that are far away more than numbers that are slightly off. The standard deviation is the square root of the variance, so it is back in the original units.",
                        "On this app, population variance divides the sum of squared deviations by n, the count of the numbers you were given. Sample variance divides by n−1. Every question that needs one of them says which. If a problem is silent, read it again before you pick a divisor.",
                    ],
                    "example": {
                        "title": "Worked example: 1, 1, 5, 5",
                        "steps": [
                            "Mean: (1+1+5+5)/4 = 3.",
                            "Deviations: −2, −2, 2, 2. Squared: 4, 4, 4, 4. Sum: 16.",
                            "Population variance: 16/4 = 4. Population standard deviation: 2.",
                            "Sample variance: 16/3.",
                        ],
                        "takeaway": "Square the deviations before you average them. Averaging the raw deviations always gives 0, which is useless as a measure of spread.",
                    },
                },
                {
                    "heading": "Probability and the conditional",
                    "paragraphs": [
                        "P(A) is the share of equally likely outcomes in A, or the long-run fraction of times A happens. If A and B cannot happen together, add their probabilities. If they are independent, the chance of both is the product. Independent does not mean mutually exclusive. If two possible events cannot happen together, learning that one happened tells you the other did not, so they are dependent.",
                        "P(A|B) means the chance of A once you already know B. It is P(A and B) / P(B). The order matters. P(positive test | sick) is not the same number as P(sick | positive test).",
                    ],
                },
                {
                    "heading": "Bayes: update the prior",
                    "paragraphs": [
                        "Start with the prior, the chance before the new evidence. Multiply by how likely that evidence is if the idea is true. Also account for how often that same evidence shows up when the idea is false. A rare event plus a test that sometimes cries wolf can leave you only mildly convinced.",
                    ],
                    "example": {
                        "title": "Worked example: the phishing filter",
                        "steps": [
                            "1% of mail is phishing. The filter catches 90% of phishing and also flags 10% of real mail.",
                            "In 1000 emails, about 10 are phishing and 9 of those are flagged. About 990 are real and 99 of those are flagged.",
                            "Flags: 9 + 99 = 108. Flags that are truly phishing: 9.",
                            "P(phishing | flagged) = 9/108 = 1/12, about 8%, not 90%.",
                        ],
                        "takeaway": "The 90% is P(flag | phishing). The question people care about is usually P(phishing | flag). Those are different because phishing is rare.",
                    },
                },
            ],
        },
    }


def _coding():
    return {
        "id": "coding",
        "name": "Tracing code",
        "short": "Coding",
        "blurb": "Loops, lists, dicts, functions, conditionals, recursion, and pseudocode.",
        "lesson": {
            "title": "Read it like a machine",
            "summary": "You will not be asked to write a program. You will be asked what a short one does. A trace table beats a guess.",
            "sections": [
                {
                    "heading": "A trace table",
                    "paragraphs": [
                        "Write each variable's value after every line that changes it. `=` stores a new value. It does not compare. Comparison is `==`. `range(1, 5)` yields 1, 2, 3, 4. It stops before the end number.",
                        "An `if` runs its body only when the test is true. A `for` repeats. The variable that the loop names changes each pass. Indentation in Python decides what is inside the loop.",
                    ],
                    "example": {
                        "title": "Worked example",
                        "steps": [
                            "total starts at 0. The list is [1, 2, 3, 4].",
                            "1 is odd, skip. 2 is even, total becomes 2.",
                            "3 is odd, skip. 4 is even, total becomes 6.",
                            "The program prints 6, not 10.",
                        ],
                        "takeaway": "The condition throws information away. Add only what the if allows.",
                    },
                },
                {
                    "heading": "Lists are objects, and names can share one",
                    "paragraphs": [
                        "`b = a` makes both names refer to the same list. Appending through b changes a. `b = a[:]` copies the slots into a new list, so later appends stay separate. Replacing an item with `a[i] = ...` also changes the shared list.",
                    ],
                },
                {
                    "heading": "Dicts, functions, and returns",
                    "paragraphs": [
                        "A dict maps a key to a value. `d[k]` looks up k. Missing keys raise a KeyError. `d.get(k, 0)` can supply a default instead.",
                        "`print` shows a value and does not give it back to the caller. `return` gives it back and exits the function. A function can do both. If you forget to return, the caller receives None.",
                    ],
                    "example": {
                        "title": "Worked example: print is not return",
                        "steps": [
                            "f(2) prints 2, then returns 3.",
                            "y stores 3.",
                            "The next print shows 3. The screen shows 2, then 3, on separate lines.",
                        ],
                        "takeaway": "Ask what was stored, not only what appeared on the screen.",
                    },
                },
                {
                    "heading": "Simple recursion",
                    "paragraphs": [
                        "A recursive function calls itself on a smaller input and needs a base case that stops. Without the base case it does not finish. To trace it, write the calls from the inside out, or stack them until you hit the base and then unwind.",
                    ],
                    "example": {
                        "title": "Worked example: factorial shape",
                        "steps": [
                            "f(1) returns 1.",
                            "f(2) = 2 * f(1) = 2.",
                            "f(3) = 3 * f(2) = 6.",
                            "f(4) = 4 * f(3) = 24.",
                        ],
                        "takeaway": "Compute the base case first. Each caller multiplies, adds, or otherwise uses that result.",
                    },
                },
                {
                    "heading": "Pseudocode",
                    "paragraphs": [
                        "Pseudocode is the same logic without Python's exact spelling. An arrow ← means store a value. `for each x in ...` is a loop. Indentation still shows what is inside. `output` means show or return the value, whichever the problem says. Trace it with the same table you would use for Python.",
                    ],
                },
            ],
        },
    }


def _supervised():
    return {
        "id": "supervised",
        "name": "Supervised learning",
        "short": "Supervised",
        "blurb": "Regression, logistic models, SVMs, trees, neighbors, ensembles, and honest testing.",
        "lesson": {
            "title": "Learn a rule from labeled examples",
            "summary": "Supervised learning fits a rule to inputs paired with correct outputs, then uses that rule on new inputs.",
            "sections": [
                {
                    "heading": "Regression predicts a number. Classification predicts a category.",
                    "paragraphs": [
                        "Minutes until the bus arrives is a regression target. Crowded or not crowded is a classification target, even if you store it as 1 and 0. The storage trick does not change what the output means. A model can predict both, with two different heads, but they are still different kinds of answers.",
                    ],
                },
                {
                    "heading": "Linear regression and squared error",
                    "paragraphs": [
                        "A line predicts ŷ = wx + b. The residual is actual minus predicted. Mean squared error averages the squared residuals. Squaring punishes a single huge miss more than several small ones, and it ignores the sign.",
                        "An outlier far from the line can tilt the whole line, because its squared residual is enormous. Absolute error treats a miss of 6 as three times a miss of 2. Squared error treats it as nine times.",
                    ],
                    "example": {
                        "title": "Worked example",
                        "steps": [
                            "Errors of predictor P: 0, 0, 6. Sum of absolute errors: 6. Sum of squares: 36.",
                            "Errors of predictor Q: 2, 2, 2. Sum of absolute errors: 6. Sum of squares: 12.",
                            "They tie on absolute error. Q wins on squared error, because P's single miss of 6 is expensive.",
                        ],
                        "takeaway": "Changing the loss can change which model looks better, even on the same predictions.",
                    },
                },
                {
                    "heading": "Logistic regression and the sigmoid",
                    "paragraphs": [
                        "A line can output any number, but a probability should stay between 0 and 1. The sigmoid squashes a score z into 1 / (1 + e^(−z)). When z is 0, the output is 0.5. When z is large and positive, the output nears 1. When z is large and negative, it nears 0.",
                        "Predict class 1 when the probability is at least 0.5, which is when z is at least 0. The decision boundary is still a straight cut. The sigmoid changes the number into a confidence. It does not bend the boundary.",
                    ],
                },
                {
                    "heading": "Margins, trees, and neighbors",
                    "paragraphs": [
                        "A support vector machine looks for the straight cut with the widest empty margin between classes. The training points that sit on the margin are the support vectors. Moving a point that is far on the correct side, and not on the margin, does not change that widest cut. Moving a support vector does.",
                        "A decision tree asks one yes/no question at a time. Gini impurity of a node is 1 minus the sum of squared class shares. A pure node has Gini 0. A 50/50 node has Gini 0.5. Entropy is another impurity: a pure node has entropy 0, and a fair coin has entropy 1 bit. A split is useful when the weighted impurity of the children is lower than the parent's.",
                        "k-nearest neighbors stores the training points and, for a new point, lets the k closest ones vote. Distance depends on the scale of the features. A feature measured in thousands will dominate a feature measured in ones unless you rescale. k = 1 memorizes the nearest neighbor, including its noise.",
                    ],
                    "example": {
                        "title": "Worked example: Gini",
                        "steps": [
                            "10 items: 4 yes and 6 no. Shares 0.4 and 0.6.",
                            "Sum of squares: 0.16 + 0.36 = 0.52.",
                            "Gini = 1 − 0.52 = 0.48.",
                        ],
                        "takeaway": "Square the shares, add, subtract from 1. Do not square the counts.",
                    },
                },
                {
                    "heading": "Ensembles, bias, and variance",
                    "paragraphs": [
                        "Bagging trains many models on bootstrap samples (draws with replacement from the training set) and averages them. It mostly reduces variance. A random forest is bagging of trees, plus a random subset of features considered at each split, so the trees disagree more.",
                        "Boosting trains the next model to focus on what the previous ones got wrong. It can reduce bias, and it can also overfit if it keeps going. The models are not interchangeable: bagging is a vote of specialists trained in parallel, boosting is a sequence of corrections.",
                        "High bias: the model is too stiff, so training error and test error are both high. That is underfitting. High variance: the model fits the training set closely, including its accidents, so training error is low and test error is high. That is overfitting. A good model sits where test error is lowest, not where training error is zero.",
                    ],
                },
                {
                    "heading": "Splits, cross-validation, and gradient steps",
                    "paragraphs": [
                        "The training set fits the model. The validation set is for choices you make along the way: which k, which depth, which learning rate. The test set is touched once, after those choices are frozen. Using the test set to keep tweaking turns it into another validation set, and the number you report is no longer an honest exam.",
                        "k-fold cross-validation rotates the job. In 5-fold, each example is in the held-out fold once and in training four times. You average the five scores. It is a better use of scarce data. It is not a reason to skip a final untouched test if you used the cross-validation scores to pick a winner among many settings.",
                        "Gradient descent changes a weight by a step opposite the slope of the loss. New weight = old weight − learning rate × gradient. If the gradient is positive, the weight goes down. If the learning rate is huge, the step can leap past the bottom and the loss can rise.",
                    ],
                },
                {
                    "heading": "Accuracy, precision, recall",
                    "paragraphs": [
                        "In a confusion matrix, rows or columns record the true class and the predicted class. True positives were correctly flagged. False positives were flagged and should not have been. False negatives were missed.",
                        "Accuracy is (true positives + true negatives) / everything. It looks great when almost every example is the common class, even if the model never finds the rare class. Precision is true positives / everything you flagged. Recall is true positives / everything that was actually positive. A spam filter that flags nothing has undefined or unused precision and zero recall. Raising the threshold usually raises precision and lowers recall, because you flag fewer, cleaner cases.",
                    ],
                    "example": {
                        "title": "Worked example",
                        "steps": [
                            "True positives 8, false positives 2, false negatives 4, true negatives 6. Total 20.",
                            "Accuracy = 14/20 = 0.7.",
                            "Precision = 8/(8+2) = 0.8.",
                            "Recall = 8/(8+4) = 2/3.",
                        ],
                        "takeaway": "Precision uses the predicted-positive column. Recall uses the actually-positive row. They share the true positives and differ in the error they put in the denominator.",
                    },
                },
            ],
        },
    }


def _unsupervised():
    return {
        "id": "unsupervised",
        "name": "Unsupervised learning",
        "short": "Unsupervised",
        "blurb": "k-means by hand, what PCA keeps, and how to judge a clustering.",
        "lesson": {
            "title": "Structure without labels",
            "summary": "Unsupervised methods look for shape in the inputs. There is no answer key in the training rows, so you cannot grade them with ordinary accuracy unless you bring labels in later.",
            "sections": [
                {
                    "heading": "k-means alternates two steps",
                    "paragraphs": [
                        "You choose k, the number of clusters, and starting centroids. Then you repeat: assign every point to the nearest centroid, and move each centroid to the mean of the points that chose it. Stop when the assignments stop changing, or after a set number of passes.",
                        "On this app, if a point is equally far from two centroids, it joins the one with the smaller index. If a centroid receives no points, it stays where it was. Distance is ordinary straight-line distance.",
                    ],
                    "example": {
                        "title": "Worked example: one update",
                        "steps": [
                            "Points (0, 0), (0, 2), (10, 0), (10, 2). Centroids C0 = (0, 0) and C1 = (10, 0).",
                            "(0, 0) is on C0. (0, 2) is 2 from C0 and much farther from C1, so C0.",
                            "(10, 0) is on C1. (10, 2) is 2 from C1 and far from C0, so C1.",
                            "New C0 is the mean of (0, 0) and (0, 2), which is (0, 1). New C1 is (10, 1).",
                        ],
                        "takeaway": "Assign first, using the old centroids. Then average. Do not average a point into a centroid it was not assigned to.",
                    },
                },
                {
                    "heading": "What k-means assumes",
                    "paragraphs": [
                        "It looks for blobs around centers. A long ring, or two intertwined spirals, will not become two meaningful clusters just because you set k = 2. The result also depends on the start. Two different starts can finish in different places. Features on huge scales dominate the distance, same as in k-nearest neighbors.",
                    ],
                },
                {
                    "heading": "PCA keeps the directions of spread",
                    "paragraphs": [
                        "Principal component analysis rotates the data toward the directions where it varies most. The first principal component is the one-dimensional summary that keeps the most variance, which is the same as the line with the smallest total squared reconstruction error. Later components are perpendicular to the earlier ones and take the next-largest leftover variance.",
                        "PCA does not look at labels. The direction that separates two classes can be a small notch, while the big direction is just overall size. Keeping only the first component can throw the class signal away. The sign of a component can flip without changing the line it describes.",
                    ],
                    "example": {
                        "title": "Worked example: points on a number line",
                        "paragraphs": [
                            "The points (0, 0), (2, 0), and (4, 0) vary only in x. The y-coordinate is always 0. The first component lies along the x-axis. Projecting onto the y-axis maps every point to 0 and destroys the data.",
                        ],
                        "takeaway": "PCA keeps spread. If a coordinate has no spread, it is not the first component.",
                    },
                },
                {
                    "heading": "Judging a clustering without fooling yourself",
                    "paragraphs": [
                        "Inertia is the sum of squared distances from points to their centroids. It falls whenever you add a centroid, and it is 0 when every point is its own cluster. The k with the smallest inertia is therefore k = n, which is not a discovery. People look for an elbow, where extra centroids start helping very little.",
                        "A silhouette near 1 means a point is close to its own cluster and far from the others. Near 0 means it sits on a border. Negative means it is closer to some other cluster than to its own. You still have not measured accuracy. Accuracy needs labels. If you use labels to score a clustering, say so: that score is an external check, not something k-means itself optimized.",
                    ],
                },
            ],
        },
    }


def _deep():
    return {
        "id": "deep",
        "name": "Deep learning",
        "short": "Deep",
        "blurb": "Perceptrons, networks, convolution, attention, language models, and generators.",
        "lesson": {
            "title": "Layers that transform a vector",
            "summary": "A network is a stack of weighted sums and simple nonlinearities. The rest of the vocabulary is about what those stacks are shaped to do.",
            "sections": [
                {
                    "heading": "A perceptron is a weighted sum and a step",
                    "paragraphs": [
                        "Multiply each input by a weight, add them, add a bias, and then apply a rule. The step rule used here outputs 1 if the sum is greater than 0 and 0 otherwise. A sum of exactly 0 stays off. One perceptron can only cut the input space with a single straight boundary.",
                    ],
                    "example": {
                        "title": "Worked example",
                        "steps": [
                            "Weights [2, −1], bias −1, input [1, 1].",
                            "Sum: 2·1 + (−1)·1 + (−1) = 0.",
                            "0 is not greater than 0, so the output is 0.",
                        ],
                        "takeaway": "Do the arithmetic before the step. The step throws away the size and keeps only the side of the cut.",
                    },
                },
                {
                    "heading": "A multilayer perceptron and ReLU",
                    "paragraphs": [
                        "A hidden layer computes several weighted sums, then a nonlinearity, then the next layer uses those results as its inputs. Without a nonlinearity, stacking layers would still be one big linear function. ReLU outputs the sum if it is positive and 0 if it is negative. It is cheap, and it lets later layers see a bent function of the input.",
                        "Sigmoid and tanh squash every sum into a small range. That is useful when you want a probability or a bounded hidden value. It also flattens the slope when the sum is far from 0, which can stall learning. ReLU does not flatten on the positive side.",
                    ],
                    "example": {
                        "title": "Worked example: two ReLUs, then a sum",
                        "steps": [
                            "Input x = 3.",
                            "Hidden unit A: 2x − 4 = 2, ReLU stays 2.",
                            "Hidden unit B: −x + 1 = −2, ReLU becomes 0.",
                            "Output: 4·2 + 5·0 = 8.",
                        ],
                        "takeaway": "A negative hidden sum contributes nothing after ReLU. It does not contribute a negative number.",
                    },
                },
                {
                    "heading": "Backprop is blame sent backward",
                    "paragraphs": [
                        "The loss says how wrong the final number was. Backpropagation uses the chain rule to share that blame among earlier weights. A weight that had a strong effect on the loss gets a larger update. Gradient descent then steps each weight the opposite way. You do not need to expand every derivative by hand to see the point: information about the error has to be able to flow back through each layer. If a unit's local slope is 0, it passes no blame and does not learn from that example.",
                    ],
                },
                {
                    "heading": "Convolutions and pooling",
                    "paragraphs": [
                        "A convolution slides a small kernel across an image and, at each position, takes a dot product with the pixels underneath. The same weights are reused everywhere, which matches the idea that an edge in the corner is the same kind of edge as an edge in the center. The output size for one spatial side is floor((n + 2p − k) / s) + 1, where n is the input size, k the kernel, p the padding, and s the stride.",
                        "Padding adds a border, often zeros, so the output can stay the same size. Stride is how far the kernel jumps. Pooling, such as a 2×2 max pool with stride 2, keeps the strongest response in each small window and halves the side length. It throws away exact position and keeps a coarser map.",
                    ],
                    "example": {
                        "title": "Worked example: 28×28, then a pool",
                        "steps": [
                            "Kernel 5×5, stride 1, padding 0: (28 + 0 − 5) / 1 + 1 = 24. The map is 24×24.",
                            "2×2 max pool, stride 2: each side halves to 12.",
                        ],
                        "takeaway": "Apply the formula to one side, then do the same to the other if the image is square and the kernel is square.",
                    },
                },
                {
                    "heading": "RNNs, transformers, and attention",
                    "paragraphs": [
                        "A recurrent network reads a sequence one step at a time and keeps a hidden state, a running summary. A fact from the beginning can be overwritten by the time you reach the end. The steps depend on each other, so you cannot finish step 10 before step 9.",
                        "A transformer lets tokens interact directly through attention. Training can look at the whole window in parallel, with a mask so a token does not peek at future tokens if the task is next-token prediction. Generating text is still one token at a time, because each new token depends on the ones already chosen.",
                        "Attention turns scores into weights with softmax. Softmax exponentiates the scores and divides by their sum, so the weights are positive and add to 1. The largest score gets the largest weight. Equal scores get equal weights. The output is a weighted sum of value vectors. Queries, keys, and values are three roles: the query asks, the keys are what it is compared with, and the values are what gets mixed.",
                    ],
                    "example": {
                        "title": "Worked example: softmax of equals",
                        "steps": [
                            "Scores 2, 2, 2. Subtracting 2 from each, which does not change softmax, leaves 0, 0, 0.",
                            "e^0 = 1 three times. The sum is 3.",
                            "Each weight is 1/3.",
                        ],
                        "takeaway": "Adding the same number to every score does not change the weights. Multiplying the scores by a large temperature-style factor does: it makes the biggest score even more dominant, or, if you divide, it flattens them.",
                    },
                },
                {
                    "heading": "Tokens, embeddings, and language models",
                    "paragraphs": [
                        "A token is a chunk of text the model treats as one item. It is often a piece of a word, not a whole word. `cat` might be one token and a longer word might be three. The model sees ids, then looks up an embedding, a vector for that id. Similar meanings often land nearby, but only if the training pushed them there. It is not a guarantee you can inspect by eye.",
                        "A large language model is trained to predict the next token. Temperature divides the scores before softmax. Low temperature makes the top token almost certain. High temperature flattens the distribution and the samples get more varied, including more nonsense. A temperature near 0 is greedy: always take the top token.",
                        "Hallucination means a fluent continuation that is not true. The training goal was plausible next tokens, not a database lookup. Tone of confidence is just more tokens. The context window is the maximum number of tokens the model can read at once. Text that falls outside that window is not there, no matter how important it was.",
                    ],
                },
                {
                    "heading": "Generators: GAN, diffusion, VAE",
                    "paragraphs": [
                        "A GAN trains two models against each other. The generator makes fakes. The discriminator says real or fake. The generator's goal is to fool the discriminator. A known failure is mode collapse: the generator finds a few fakes that always work and stops producing variety.",
                        "A diffusion model learns to remove noise. In training, the program adds noise it knows about, and the network predicts that noise, or the clean image. Because the program added the noise, it has a target without a human label. Sampling starts from noise and denoises in steps.",
                        "A variational autoencoder encodes an input as a small distribution, usually a mean and a spread, samples a latent vector, and decodes it back. A plain autoencoder encodes a single point. The extra penalty pulls the latent distribution toward a simple prior so you can draw new samples. It is not a discriminator game, and it is not a noise schedule.",
                    ],
                    "example": {
                        "title": "Worked example: which target is free?",
                        "paragraphs": [
                            "A diffusion trainer copies a photo, adds a noise pattern it just sampled, and asks the network to name that pattern. The target did not come from a human. It came from the noise sampler.",
                        ],
                        "takeaway": "If the trainer created the corruption, it knows the answer key for undoing it.",
                    },
                },
            ],
        },
    }
