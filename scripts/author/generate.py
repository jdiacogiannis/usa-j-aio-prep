"""Write data/lessons.json and data/questions/*.json from the checked authoring modules.

Running this overwrites those JSON files, including any questions you added by hand.
Prefer editing the JSON and running scripts/build_bank.py unless you mean to regenerate.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.author.coding import questions as coding_questions
from scripts.author.deep import questions as deep_questions
from scripts.author.ethics import questions as ethics_questions
from scripts.author.lessons import bank_meta
from scripts.author.mathq import questions as math_questions
from scripts.author.supervised import questions as supervised_questions
from scripts.author.unsupervised import questions as unsupervised_questions


def main():
    meta = bank_meta()
    groups = {
        "ethics": ethics_questions(),
        "math": math_questions(),
        "coding": coding_questions(),
        "supervised": supervised_questions(),
        "unsupervised": unsupervised_questions(),
        "deep": deep_questions(),
    }
    seen = set()
    total = 0
    qdir = ROOT / "data" / "questions"
    qdir.mkdir(parents=True, exist_ok=True)
    for name, items in groups.items():
        for item in items:
            if item["module"] != name:
                raise SystemExit(item["id"] + " is in the wrong module list")
            if item["id"] in seen:
                raise SystemExit("duplicate id " + item["id"])
            seen.add(item["id"])
        if len(items) < 25:
            raise SystemExit(name + " has only " + str(len(items)) + " questions")
        total += len(items)
        path = qdir / (name + ".json")
        path.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"{name}: {len(items)} -> {path.relative_to(ROOT)}")
    if total < 150:
        raise SystemExit("only " + str(total) + " questions")
    lessons_path = ROOT / "data" / "lessons.json"
    lessons_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"lessons -> {lessons_path.relative_to(ROOT)}")
    print(f"total questions: {total}")


if __name__ == "__main__":
    main()
