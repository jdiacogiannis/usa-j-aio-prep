"""Shared checks for authored questions. Running the generator is what proves the keys."""

import io
import textwrap
from contextlib import redirect_stdout


def run_code(code):
    source = textwrap.dedent(code).strip() + "\n"
    buf = io.StringIO()
    namespace = {"__name__": "__main__"}
    try:
        with redirect_stdout(buf):
            exec(source, namespace, namespace)
    except Exception as exc:
        return "ERROR:" + type(exc).__name__
    return buf.getvalue().strip()


def q(qid, module, difficulty, tags, stem, choices, answer, explanations, **extra):
    if difficulty not in ("bronze", "silver", "gold"):
        raise ValueError(qid + " bad difficulty")
    if not isinstance(choices, list) or len(choices) != 4:
        raise ValueError(qid + " needs 4 choices")
    if len(set(choices)) != 4:
        raise ValueError(qid + " duplicate choices: " + repr(choices))
    if not isinstance(explanations, list) or len(explanations) != 4:
        raise ValueError(qid + " needs 4 explanations")
    if not isinstance(answer, int) or not 0 <= answer < 4:
        raise ValueError(qid + " answer index")
    if not stem or len(stem.strip()) < 12:
        raise ValueError(qid + " stem too short")
    for i, exp in enumerate(explanations):
        if not isinstance(exp, str) or len(exp.strip()) < 20:
            raise ValueError(qid + " explanation " + str(i) + " too short")
    for choice in choices:
        if not isinstance(choice, str) or not choice.strip():
            raise ValueError(qid + " empty choice")
    item = {
        "id": qid,
        "module": module,
        "difficulty": difficulty,
        "tags": list(tags),
        "stem": stem.strip(),
        "choices": choices,
        "answer": answer,
        "explanations": [exp.strip() for exp in explanations],
    }
    for key, value in extra.items():
        if value is not None:
            item[key] = value
    return item


def traced(qid, difficulty, tags, stem, code, choices, explanations, expect, code_label="Python", executable=None):
    shown = textwrap.dedent(code).strip()
    actual = run_code(executable if executable is not None else shown)
    if actual != expect:
        raise SystemExit(qid + " ran as " + repr(actual) + " but expected " + repr(expect))
    if expect not in choices:
        raise SystemExit(qid + " expected output is not one of the choices")
    answer = choices.index(expect)
    return q(
        qid,
        "coding",
        difficulty,
        tags,
        stem,
        choices,
        answer,
        explanations,
        code=shown,
        codeLabel=code_label,
    )
