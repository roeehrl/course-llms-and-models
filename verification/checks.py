"""Independently recompute numeric keys and lab fixtures."""
from __future__ import annotations

import json
import math
from pathlib import Path

import verification.reference as reference

ROOT = Path(__file__).resolve().parents[1]
items = json.loads((ROOT / "content" / "items.json").read_text())
course = json.loads((ROOT / "content" / "course.json").read_text())
fixtures = json.loads((ROOT / "content" / "code-fixtures.json").read_text())

expected_numeric = {
    "pm-pred-1": 5,
    "pm-pred-2": 5,
    "pm-pred-3": 4.5,
    "tn-count-1": 2048,
    "tn-count-2": 96,
    "tn-count-3": 6,
    "lu-prob-1": 0.5,
    "lu-prob-2": round(math.log(4), 3),
    "lu-prob-3": 2.6,
    "tk-count-1": 80,
    "tk-count-2": 4,
    "tk-count-3": 2,
    "at-score-1": 1,
    "at-score-2": 2,
    "at-score-3": 1,
    "ev-acc-1": 0.9,
    "ev-acc-2": 2,
    "ev-acc-3": 35,
    "ds-batch-1": 8,
    "ds-batch-2": 128,
    "ds-batch-3": 16,
    "sv-cache-1": 512,
    "sv-cache-2": 5,
    "sv-cache-3": 2,
    "mo-rate-1": 6.1,
    "mo-rate-2": 0.13,
    "mo-rate-3": 5.6,
}

by_id = {item["id"]: item for item in items}
for item_id, value in expected_numeric.items():
    item = by_id[item_id]
    assert item["type"] == "numeric", item_id
    got = item["grading"]["expected"]
    tol = item["grading"]["absoluteTolerance"]
    assert abs(got - value) <= max(tol, 1e-12), (item_id, got, value)

assert math.isclose(1.5 * 4 - 1, 5)
assert math.isclose(((-2) * 3 + 4 - 1) ** 2 / 2, 4.5)
assert 4 * 16 * 32 == 2048
assert 2 * 3 * 4 * 4 == 96
assert 1 * 4 + 2 == 6
assert math.isclose(2 - 0.1 * (-6), 2.6)
assert 2 * 4 * 10 == 80
assert 2 * 2 * 4 * 2 * 8 * 2 == 512
assert math.isclose(1.31 - 1.18, 0.13)
assert math.isclose(6.1 - 0.5, 5.6)

episodes = [episode for chapter in course["chapters"] for episode in chapter["episodes"]]
assert len(course["chapters"]) == 5
assert len(episodes) == 12
assert len(course["assessments"]) == 72
for episode in episodes:
    readable = [block for block in episode["blocks"] if block["type"] in ("text", "visual")]
    assert readable[-1]["type"] == "visual", episode["id"]
    assert sum(1 for block in readable if block["type"] == "visual") == 2, episode["id"]
    for block in episode["blocks"]:
        if block["type"] != "text":
            continue
        words = block["markdown"].split()
        assert 100 <= len(words) <= 170, (episode["id"], block["id"], len(words))
        for paragraph in block["markdown"].split("\n\n"):
            assert len(paragraph.split()) <= 48, (episode["id"], block["id"], len(paragraph.split()))
    gate = next(gate for gate in course["gates"] if gate["id"] == episode["gateId"])
    families = {by_id[item_id]["familyId"] for item_id in gate["assessmentIds"]}
    assert len(families) >= 2
    assert any(by_id[item_id]["type"] != "choice" for item_id in gate["assessmentIds"])

rebuilt = reference.registry()
assert rebuilt == fixtures
for fixture in fixtures["fixtures"]:
    solver = reference.SOLVERS[fixture["id"]]
    for case in fixture["cases"]:
        assert solver(case["input"]) == case["expected"]

# Broken variants must not match the hidden cases.
broken_line = {"w": 0, "b": 0, "loss": 0}
assert broken_line != reference.train_line(reference.FIXTURES["train-line-a"][0]["input"])
print("numeric keys, path shape and lab fixtures match independent checks")
