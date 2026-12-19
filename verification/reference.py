"""Independent reference implementations and fixture cases for the crash-course labs."""
from __future__ import annotations

import math


def train_line(data):
    xs, ys = data["x"], data["y"]
    w, b, lr, steps = data["w"], data["b"], data["lr"], data["steps"]
    n = len(xs)
    for _ in range(steps):
        dw = db = 0.0
        for x, y in zip(xs, ys):
            err = w * x + b - y
            dw += err * x
            db += err
        w -= lr * (dw / n)
        b -= lr * (db / n)
    loss = 0.5 * sum((w * x + b - y) ** 2 for x, y in zip(xs, ys)) / n
    return {"w": round(w, 4), "b": round(b, 4), "loss": round(loss, 4)}


def _matvec(matrix, vector):
    return [sum(row[i] * vector[i] for i in range(len(vector))) for row in matrix]


def _dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def _softmax(scores):
    peak = max(scores)
    exps = [math.exp(s - peak) for s in scores]
    total = sum(exps)
    return [v / total for v in exps]


def decode(data):
    tokens = data["tokens"]
    embeddings = data["embeddings"]
    wq, wk, wv, wout = data["w_query"], data["w_key"], data["w_value"], data["w_out"]
    width = len(embeddings[0])
    query = _matvec(wq, embeddings[tokens[-1]])
    keys = [_matvec(wk, embeddings[token]) for token in tokens]
    values = [_matvec(wv, embeddings[token]) for token in tokens]
    scale = math.sqrt(width)
    weights = _softmax([_dot(query, key) / scale for key in keys])
    mixed = [sum(weights[i] * values[i][j] for i in range(len(values))) for j in range(width)]
    logits = [round(v, 4) for v in _matvec(wout, mixed)]
    best = max(logits)
    next_id = min(i for i, value in enumerate(logits) if value == best)
    return {"logits": logits, "next_id": next_id}


def _finite(value):
    return isinstance(value, (int, float)) and math.isfinite(value)


def recover(data):
    usable = []
    last_step = None
    for row in data["checkpoints"]:
        weights = row.get("weights")
        step = row.get("step")
        if not isinstance(weights, list) or not weights:
            continue
        if row.get("train_loss") is None or row.get("val_loss") is None:
            continue
        if not _finite(row.get("train_loss")) or not _finite(row.get("val_loss")):
            continue
        if not isinstance(step, int):
            continue
        if last_step is not None and step < last_step:
            continue
        usable.append(row)
        last_step = step
    best = usable[0]
    for row in usable[1:]:
        if row["val_loss"] < best["val_loss"]:
            best = row
    return {
        "best_step": best["step"],
        "best_val_loss": best["val_loss"],
        "weights": best["weights"],
        "usable": len(usable),
    }


def _eye(n, scale=1.0):
    return [[scale if i == j else 0.0 for j in range(n)] for i in range(n)]


FIXTURES = {
    "train-line-a": [
        {"id": "one-step", "input": {"x": [0, 1], "y": [1, 3], "w": 0, "b": 0, "lr": 0.1, "steps": 1}},
        {"id": "zero-lr", "input": {"x": [1, 2], "y": [2, 4], "w": 0.5, "b": -0.5, "lr": 0, "steps": 5}},
        {"id": "three-steps", "input": {"x": [1, 2, 3], "y": [2, 4, 6], "w": 0, "b": 0, "lr": 0.05, "steps": 3}},
    ],
    "train-line-b": [
        {"id": "shift", "input": {"x": [0, 2], "y": [1, 5], "w": 1, "b": 0, "lr": 0.2, "steps": 2}},
        {"id": "neg", "input": {"x": [-1, 1], "y": [-2, 2], "w": 0, "b": 0, "lr": 0.1, "steps": 4}},
        {"id": "single", "input": {"x": [4], "y": [1], "w": 0, "b": 0, "lr": 0.25, "steps": 1}},
    ],
    "train-line-c": [
        {"id": "zero-steps", "input": {"x": [1, 3], "y": [0, 2], "w": 2, "b": 1, "lr": 0.3, "steps": 0}},
        {"id": "long", "input": {"x": [0, 1, 2, 3], "y": [1, 2, 3, 4], "w": 0, "b": 0, "lr": 0.1, "steps": 8}},
        {"id": "already-fit", "input": {"x": [1, 2], "y": [3, 5], "w": 2, "b": 1, "lr": 0.1, "steps": 2}},
    ],
    "decoder-a": [
        {
            "id": "two-token",
            "input": {
                "tokens": [0, 1],
                "embeddings": [[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]],
                "w_query": _eye(2),
                "w_key": _eye(2),
                "w_value": _eye(2),
                "w_out": [[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]],
            },
        },
        {
            "id": "one-token",
            "input": {
                "tokens": [2],
                "embeddings": [[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]],
                "w_query": _eye(2),
                "w_key": _eye(2),
                "w_value": _eye(2),
                "w_out": [[1.0, 0.0], [0.0, 1.0], [0.5, 0.5]],
            },
        },
    ],
    "decoder-b": [
        {
            "id": "scaled-query",
            "input": {
                "tokens": [1, 0, 1],
                "embeddings": [[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]],
                "w_query": _eye(2, 2.0),
                "w_key": _eye(2),
                "w_value": _eye(2),
                "w_out": [[1.0, -1.0], [-1.0, 1.0], [0.0, 0.0]],
            },
        },
        {
            "id": "tie",
            "input": {
                "tokens": [0],
                "embeddings": [[1.0, 1.0], [0.0, 1.0]],
                "w_query": _eye(2),
                "w_key": _eye(2),
                "w_value": _eye(2),
                "w_out": [[1.0, 1.0], [1.0, 1.0]],
            },
        },
    ],
    "decoder-c": [
        {
            "id": "three-wide",
            "input": {
                "tokens": [0, 2],
                "embeddings": [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]],
                "w_query": _eye(3),
                "w_key": _eye(3),
                "w_value": _eye(3),
                "w_out": [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]],
            },
        },
        {
            "id": "value-mix",
            "input": {
                "tokens": [0, 1],
                "embeddings": [[2.0, 0.0], [0.0, 2.0]],
                "w_query": _eye(2),
                "w_key": _eye(2),
                "w_value": _eye(2, 0.5),
                "w_out": [[1.0, 0.0], [0.0, 1.0]],
            },
        },
    ],
    "recover-a": [
        {
            "id": "nan-last",
            "input": {
                "checkpoints": [
                    {"step": 1, "train_loss": 1.2, "val_loss": 1.4, "weights": [0.1, 0.2]},
                    {"step": 2, "train_loss": 0.8, "val_loss": 1.1, "weights": [0.3, 0.4]},
                    {"step": 3, "train_loss": 0.2, "val_loss": None, "weights": [0.9, 0.9]},
                ]
            },
        },
        {
            "id": "missing-weights",
            "input": {
                "checkpoints": [
                    {"step": 1, "train_loss": 1.0, "val_loss": 1.5, "weights": [1.0]},
                    {"step": 2, "train_loss": 0.7, "val_loss": 0.9, "weights": []},
                    {"step": 3, "train_loss": 0.6, "val_loss": 1.0, "weights": [0.5]},
                ]
            },
        },
    ],
    "recover-b": [
        {
            "id": "tie-keeps-earlier",
            "input": {
                "checkpoints": [
                    {"step": 4, "train_loss": 0.5, "val_loss": 0.7, "weights": [1.0, 0.0]},
                    {"step": 5, "train_loss": 0.4, "val_loss": 0.7, "weights": [2.0, 0.0]},
                ]
            },
        },
        {
            "id": "improves-then-overfits",
            "input": {
                "checkpoints": [
                    {"step": 1, "train_loss": 1.0, "val_loss": 1.2, "weights": [0.0]},
                    {"step": 2, "train_loss": 0.4, "val_loss": 0.6, "weights": [1.0]},
                    {"step": 3, "train_loss": 0.1, "val_loss": 0.9, "weights": [2.0]},
                ]
            },
        },
    ],
    "recover-c": [
        {
            "id": "backwards-step",
            "input": {
                "checkpoints": [
                    {"step": 1, "train_loss": 1.0, "val_loss": 1.1, "weights": [0.2]},
                    {"step": 3, "train_loss": 0.5, "val_loss": 0.8, "weights": [0.4]},
                    {"step": 2, "train_loss": 0.4, "val_loss": 0.3, "weights": [0.9]},
                ]
            },
        },
        {
            "id": "inf-train",
            "input": {
                "checkpoints": [
                    {"step": 1, "train_loss": 1.0, "val_loss": 1.0, "weights": [1.0]},
                    {"step": 2, "train_loss": None, "val_loss": 0.2, "weights": [2.0]},
                    {"step": 3, "train_loss": 0.8, "val_loss": 0.9, "weights": [1.5]},
                ]
            },
        },
    ],
}

SOLVERS = {
    "train-line-a": train_line,
    "train-line-b": train_line,
    "train-line-c": train_line,
    "decoder-a": decode,
    "decoder-b": decode,
    "decoder-c": decode,
    "recover-a": recover,
    "recover-b": recover,
    "recover-c": recover,
}


def registry():
    fixtures = []
    for fixture_id, cases in FIXTURES.items():
        solver = SOLVERS[fixture_id]
        fixtures.append({
            "id": fixture_id,
            "language": "python",
            "cases": [
                {"id": case["id"], "input": case["input"], "expected": solver(case["input"])}
                for case in cases
            ],
        })
    return {"schemaVersion": 1, "id": "llms-crash-code", "version": "1.0.0", "fixtures": fixtures}
