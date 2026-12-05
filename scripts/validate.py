"""Check every question: one correct index, four choices, four explanations.

Exit 0 when the bank is valid and large enough. Exit 1 with a message otherwise.

    python3 scripts/validate.py
"""

import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODULES = ["ethics", "math", "coding", "supervised", "unsupervised", "deep"]
DIFFICULTIES = {"bronze", "silver", "gold"}
MIN_PER_MODULE = 25
MIN_TOTAL = 150
MIN_EXPLANATION = 20


def fail(msg):
    print("INVALID:", msg)
    sys.exit(1)


def main():
    lessons_path = ROOT / "data" / "lessons.json"
    if not lessons_path.exists():
        fail("missing data/lessons.json")
    lessons = json.loads(lessons_path.read_text(encoding="utf-8"))
    modules = lessons.get("modules")
    if not isinstance(modules, list) or [m.get("id") for m in modules] != MODULES:
        fail("lessons.modules must list " + ", ".join(MODULES))
    strategy = lessons.get("strategy") or {}
    if not strategy.get("paragraphs") or not strategy.get("bullets"):
        fail("strategy lesson is missing paragraphs or bullets")
    for module in modules:
        lesson = module.get("lesson") or {}
        sections = lesson.get("sections") or []
        if len(sections) < 3:
            fail(module["id"] + " lesson needs at least 3 sections")
        if not lesson.get("summary"):
            fail(module["id"] + " lesson needs a summary")

    questions = []
    for path in sorted((ROOT / "data" / "questions").glob("*.json")):
        chunk = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(chunk, list):
            fail(path.name + " is not a list")
        questions.extend(chunk)

    if len(questions) < MIN_TOTAL:
        fail("only %d questions, need %d" % (len(questions), MIN_TOTAL))

    ids = []
    stems = []
    for item in questions:
        qid = item.get("id")
        if not isinstance(qid, str) or not qid:
            fail("question missing id")
        ids.append(qid)
        module = item.get("module")
        if module not in MODULES:
            fail(qid + " has bad module " + str(module))
        if item.get("difficulty") not in DIFFICULTIES:
            fail(qid + " has bad difficulty")
        stem = item.get("stem")
        if not isinstance(stem, str) or len(stem.strip()) < 12:
            fail(qid + " has a missing stem")
        stems.append(stem.strip() + "\n" + str(item.get("code") or ""))
        choices = item.get("choices")
        if not isinstance(choices, list) or len(choices) != 4:
            fail(qid + " must have exactly 4 choices")
        if any(not isinstance(c, str) or not c.strip() for c in choices):
            fail(qid + " has an empty choice")
        if len(set(choices)) != 4:
            fail(qid + " has duplicate choices")
        answer = item.get("answer")
        if type(answer) is not int or not 0 <= answer < 4:
            fail(qid + " must have exactly one correct index 0, 1, 2, or 3")
        explanations = item.get("explanations")
        if not isinstance(explanations, list) or len(explanations) != 4:
            fail(qid + " needs an explanation for every choice")
        for i, exp in enumerate(explanations):
            if not isinstance(exp, str) or len(exp.strip()) < MIN_EXPLANATION:
                fail(qid + " explanation " + str(i) + " is missing or too short")
        if "code" in item and not isinstance(item["code"], str):
            fail(qid + " code must be a string")
        tags = item.get("tags")
        if not isinstance(tags, list) or any(not isinstance(t, str) or not t for t in tags):
            fail(qid + " tags must be a list of strings")

    dupes = [i for i, n in Counter(ids).items() if n > 1]
    if dupes:
        fail("duplicate ids: " + ", ".join(dupes))
    stem_dupes = [s.split("\n", 1)[0][:80] for s, n in Counter(stems).items() if n > 1]
    if stem_dupes:
        fail("duplicate stems: " + " | ".join(stem_dupes))

    by_mod = Counter(q["module"] for q in questions)
    by_diff = Counter(q["difficulty"] for q in questions)
    for module in MODULES:
        if by_mod[module] < MIN_PER_MODULE:
            fail("%s has %d questions, need %d" % (module, by_mod[module], MIN_PER_MODULE))
    bank = ROOT / "data" / "bank.js"
    if not bank.exists():
        fail("data/bank.js is missing. Run python3 scripts/build_bank.py")
    text = bank.read_text(encoding="utf-8")
    if "window.JAIO_BANK" not in text:
        fail("bank.js does not assign window.JAIO_BANK")
    # The packed bank must contain every id so the file:// app matches the JSON.
    missing = [i for i in ids if ('"id": "' + i + '"') not in text and ('"id":"' + i + '"') not in text]
    if missing:
        fail("bank.js is stale. Missing " + ", ".join(missing[:8]) + ". Rerun build_bank.py")

    print("valid")
    print("questions", len(questions))
    print("by module", dict(by_mod))
    print("by difficulty", dict(by_diff))
    dot = sum(1 for q in questions if "dot-product" in q.get("tags", []))
    print("dot-product questions", dot)


if __name__ == "__main__":
    main()
