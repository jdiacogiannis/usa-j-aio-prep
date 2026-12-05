# USA-J-AIO Prep Quest

A local study app for the USA Junior AI Olympiad (USA-J-AIO). Two players share one laptop. There is no account and no server. Lessons, questions, scores, and streaks stay in the browser, and the app works with the network turned off.

The trainer follows the junior paper:

- 60 minutes
- 40 multiple-choice questions
- 300 points maximum
- correct answer = 7.5, wrong answer = 0, blank = 1.5

Guess when your chance of being right is **above 20%**, because 7.5 × 0.20 = 1.5. On a 4-choice question, eliminating one wrong option raises a blind 25% guess (expected 1.875) to about 33% (expected 2.5). That is when guessing clearly pays. The published sample paper uses five choices, where a blind guess ties a blank, so you need to eliminate at least one wrong option before a guess is strictly better.

You read and trace Python and pseudocode. You do not write code, and you do not need library APIs.

## Run it on macOS

Clone the repository, then open it. Replace the URL with the address of your copy.

```bash
git clone https://github.com/YOUR-ACCOUNT/usa-j-aio-prep.git
cd usa-j-aio-prep
open index.html
```

`open index.html` loads the app in your default browser as a local file. That works because the question bank is a normal script (`data/bank.js`), not a fetch.

If you would rather serve it, use the Python that ships with macOS:

```bash
cd usa-j-aio-prep
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Stop the server with Control-C.

Nothing to install. Do not run `npm install`. The pages are HTML, CSS, and plain JavaScript.

## What you can do

- **Quest.** Teach a drone named Rook one small idea at a time. You flip the switches, step the code, or drag the slider, then pass a short check. Skills unlock the next stretch of the map. A boss exam gates the next shore.
- **Practice.** Filter by module and difficulty (bronze, silver, gold). Feedback is immediate.
- **Mock exam.** 40 questions spread across the syllabus, a 60:00 clock, skip, and a flag for review later. The score is out of 300, with a breakdown by module.
- **Head-to-head duel.** Both players answer the same 10 questions, either alternating turns or passing the laptop. A race clock breaks ties.
- **Daily challenge.** The same 5 questions for everyone on this laptop today, plus a streak.
- **Mistake review.** Missed questions come back after 1, 2, 4, 8, 16, and 32 days. A miss starts the wait over.

Keys during a question: `1`–`4` choose, `S` leave blank, `F` flag during a mock, arrow keys move, `Enter` continues after an explanation or hands the laptop over in a duel.

Two players are created the first time you open the app. Rename them, pick an emoji, or add another player (up to eight). XP, levels, badges, a sibling board, and a mastery heatmap are stored per player. Sound and the light/dark theme have toggles in the header.

## Back up progress

Progress lives in `localStorage` under the key `jaio.prep.v1` for this browser on this computer. Clearing site data deletes it.

On the home screen, **Export JSON** downloads a file such as `jaio-progress-2026-12-05.json`. Keep that file somewhere safe (AirDrop, a USB drive, or a folder you already back up).

**Import JSON** replaces the progress in this browser with the file, after you confirm. Import on the other Mac, in the same browser family is not required: any browser that can open the app can import the file.

## Add questions

Questions live in JSON, one file per module:

- `data/questions/ethics.json`
- `data/questions/math.json`
- `data/questions/coding.json`
- `data/questions/supervised.json`
- `data/questions/unsupervised.json`
- `data/questions/deep.json`

Lessons and the scoring strategy live in `data/lessons.json`.

Each question is one object:

```json
{
  "id": "math-31",
  "module": "math",
  "difficulty": "silver",
  "tags": ["dot-product"],
  "stem": "What is [1, 2] · [3, 4]?",
  "choices": ["11", "10", "24", "5"],
  "answer": 0,
  "explanations": [
    "1·3 + 2·4 = 3 + 8 = 11.",
    "10 drops the last product and adds the entries instead.",
    "24 multiplies the sums of the two vectors.",
    "5 adds an entry from each vector and stops."
  ]
}
```

Rules:

- `id` is unique across the whole bank.
- `module` is one of `ethics`, `math`, `coding`, `supervised`, `unsupervised`, `deep`.
- `difficulty` is `bronze`, `silver`, or `gold`.
- `choices` has exactly four strings, all different.
- `answer` is the index of the single correct choice: `0`, `1`, `2`, or `3`.
- `explanations` has exactly four strings, one per choice, each at least a short sentence.
- Optional `code` is a program or pseudocode block shown above the choices. Optional `codeLabel` is `Python` (the default) or `Pseudocode`.
- Optional `tags` is a list of short strings. The badge "Dot-Product Master" counts the tag `dot-product`.

The file the browser loads is `data/bank.js`, built from the JSON. After you add or edit questions:

```bash
python3 scripts/validate.py
python3 scripts/build_bank.py
```

Reload the page. `validate.py` checks that every question has exactly one correct index and an explanation for every option, and that each module has at least 25 questions.

`scripts/author/` can regenerate the original bank from the Python sources. That **overwrites** `data/questions/` and `data/lessons.json`. Use it only if you intend to replace hand-added questions. Numeric and code-tracing keys in that package are checked by running the arithmetic or the program before the question is written.

Scoring and the exam draw are checked with:

```bash
node scripts/test_logic.cjs
```

That step needs Node. Playing the app does not.

## Syllabus

1. Ethics and alignment: bias, fairness, privacy, misuse, reward hacking, specification gaming, RLHF, interpretability.
2. Math: vectors, dot products, matrix shapes, mean, variance, standard deviation, probability, conditional probability, Bayes.
3. Coding: trace Python (loops, lists, dicts, functions, conditionals, simple recursion) and pseudocode.
4. Supervised learning: linear and logistic regression, SVM margins, trees (Gini and entropy), k-nearest neighbors, bagging, random forests, boosting, bias and variance, train/validation/test, cross-validation, MSE and cross-entropy, gradient descent, accuracy, precision, recall.
5. Unsupervised learning: k-means (including one update by hand), PCA, inertia and silhouette.
6. Deep learning: perceptron and MLP forward passes, activations, backpropagation as blame flowing backward, convolution and pooling shapes, RNN versus transformer, attention and softmax, tokens and embeddings, next-token models, temperature, hallucination, context windows, GANs, diffusion, and VAEs.
