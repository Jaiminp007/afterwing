"""Verify and describe the captured screen. Does not execute any world."""
import hashlib
import json
import sys
from fractions import Fraction as F
from math import comb
from pathlib import Path
from statistics import median

here = Path(__file__).resolve().parent
header, *rows, end = map(json.loads, (here / "screen.ndjson").read_text().splitlines())
v = end["verdict"]
seeds = list(range(8311, 8327))
arms = ["FULL", "FEED", "FROZEN", "WIPE", "NOINHERIT"]
by = {(r["seed"], r["arm"]): r for r in rows}
assert seeds == header["seeds"] and len(by) == len(rows) == 80
assert set(by) == {(s, a) for s in seeds for a in arms}
for fn, digest in header["hashes"].items():
    assert hashlib.sha256((here / fn).read_bytes()).hexdigest() == digest


def centered(ys):
    # Equally spaced x; centering on half steps cancels both offsets in OLS.
    weights = [2*i - len(ys) + 1 for i in range(len(ys))]
    return F(sum(w*y for w, y in zip(weights, ys)), 100*sum(w*i for i, w in enumerate(weights)))


def test(diffs, saved):
    wins = sum(x > 0 for x in diffs)
    upper = sum(comb(16, i) for i in range(wins, 17))
    assert (wins, sum(x == 0 for x in diffs), f"{upper}/65536", upper*100 < 65536) == (
        saved["wins"], saved["ties"], saved["tail"], saved["pass"])
    return saved["pass"]


for r in rows:
    tr = r["traj"]
    assert [pt[0] for pt in tr] == list(range(100, 80001, 100))
    assert all(0 <= b[1] - a[1] <= 1600 for a, b in zip([[0, 0, 0]] + tr, tr))
    assert tr[-1][1:] == [r["cap"], r["k"]]
    assert r["attempts"] == 1280000 and r["cap"] == r["blindWins"] + r["keyed"]
    assert 0 <= r["rootLabels"] <= r["labels"] <= r["grants"] <= r["attempts"]
    assert r["grants"] == r["cap"] or r["arm"] == "FEED"
    assert r["k"] == sum(r["depthFits"]) - r["erasedFits"]
    assert r["k"] <= r["ever"] <= sum(r["depthFits"])
    assert r["total"] == 16 * 8 * sum(4**d for d in range(13))
    for col, key in [(1, "s"), (2, "k")]:
        values = [centered([pt[col] for pt in tr[i:i+200]]) for i in range(0, 800, 200)]
        assert values == [F(int(a), int(b)) for a, b in r["metrics"][key]]
        r[key.upper()] = values
    s, k = r["S"], r["K"]
    r["D"], r["A"] = s[3] - s[1], k[3] - k[1]
    for key in ["D", "A"]:
        assert r[key] == F(*map(int, r["metrics"][key]))
    r["blocks"] = [tr[i+99][1] - (tr[i-1][1] if i else 0) for i in range(0, 800, 100)]
    r["maxDepth"] = max((j for j, c in enumerate(r["depthFits"]) if c), default=-1)
    if r["arm"] == "FULL":
        assert r["reachable"] == 128 + 4 * (r["k"] - r["depthFits"][-1])
        assert r["k"] == r["ever"] and 2*r["ever"] <= r["reachable"] and r["inheritedUses"] > 0
    if r["arm"] == "NOINHERIT":
        assert min(r["nonemptyErases"], r["erasedFits"], r["erasedPoints"], r["keyed"]) > 0
        assert r["inheritedUses"] == 0

for arm in arms:
    rs = [by[s, arm] for s in seeds]
    orders = [min(r["S"][3] - r["S"][2], r["S"][2] - r["S"][1]) for r in rs]
    ratios = [5*r["S"][3] - 6*r["S"][1] for r in rs]
    own = v["own"][arm]
    order_ok, ratio_ok = test(orders, own["order"]), test(ratios, own["factor"])
    assert (order_ok and ratio_ok) == own["passesA"] == (arm == "FULL")
    assert sum(o > 0 and q > 0 for o, q in zip(orders, ratios)) == own["allThree"]
    if arm != "FULL":
        assert test([by[s, "FULL"]["D"] - by[s, arm]["D"] for s in seeds], v["paired"][arm])
assert test([by[s, "FULL"]["A"] for s in seeds], v["knowledge"])
assert test([by[s, "FULL"]["A"] - by[s, "FEED"]["A"] for s in seeds], v["vsFeed"])
assert all(v[k] for k in ["a", "b", "c", "d", "e", "integrity", "pass"])


def fmt(x):
    return str(x) if isinstance(x, int) else f"{float(x):.6g}"


def details():
    print("\n## Per-world data\n")
    print("C and K are counts at T0 and T1. Slopes are per tick, rounded only here. "
          "The machine record includes every integer sample, exact slope and counter.\n")
    for arm in arms:
        print(f"### {arm}\n")
        print("| Seed | C20k | K20k | C80k | K80k | C slopes Q1/Q2/Q3/Q4 | K slopes Q1/Q2/Q3/Q4 | "
              "D | A | Ever found | Accessible now | Occupied bands | Max depth ever | Seconds |")
        print("|" + "---|"*14)
        for seed in seeds:
            r = by[seed, arm]
            columns = [seed, *r["traj"][199][1:], r["cap"], r["k"],
                       " / ".join(map(fmt, r["S"])), " / ".join(map(fmt, r["K"])), fmt(r["D"]), fmt(r["A"]),
                       r["ever"], r["reachable"], r["bands"], r["maxDepth"], fmt(r["sec"])]
            print("| " + " | ".join(map(str, columns)) + " |")
        print("\n| Seed | Solves per successive 10k ticks | Grants | Labels | Root labels | "
              "Blind solves | Fitted uses | Inherited uses | Nonempty erasures | Fitted erased | Partial erased |")
        print("|" + "---|"*11)
        for seed in seeds:
            r = by[seed, arm]
            print("| " + " | ".join(map(str, [seed, ", ".join(map(str, r["blocks"])),
                  *[r[k] for k in ["grants", "labels", "rootLabels", "blindWins", "keyed", "inheritedUses",
                                   "nonemptyErases", "erasedFits", "erasedPoints"]]])) + " |")
        print()


if sys.argv[1:] == ["--tables"]:
    details()
else:
    for arm in arms:
        rs = [by[s, arm] for s in seeds]
        metrics = {"C0": [r["traj"][199][1] for r in rs], "K0": [r["traj"][199][2] for r in rs]}
        metrics.update({f"{key}{i+1}": [r[key][i] for r in rs] for key in ["S", "K"] for i in range(4)})
        metrics.update({k: [r[k] for r in rs] for k in
                        ["cap", "k", "D", "A", "ever", "reachable", "total", "bands", "maxDepth", "keyed", "blindWins",
                         "grants", "labels", "rootLabels", "inheritedUses", "deaths", "nonemptyErases",
                         "erasedFits", "erasedPoints", "sec"]})
        metrics.update({"ratio": [r["S"][3]/r["S"][1] for r in rs],
                        "ever/reach": [F(r["ever"], r["reachable"]) for r in rs],
                        "ever/total": [F(r["ever"], r["total"]) for r in rs],
                        "bandFraction": [F(r["bands"], r["bandSlots"]) for r in rs],
                        "childLabels": [r["labels"]-r["rootLabels"] for r in rs]})
        print(arm, "min / median / max")
        for key, xs in metrics.items():
            print(" ", key, *(fmt(x) for x in [min(xs), median(xs), max(xs)]))
        print("  median 10k blocks:", [median(r["blocks"][i] for r in rs) for i in range(8)])
        print("  seeds with strictly rising blocks:", sum(all(a < b for a, b in zip(r["blocks"], r["blocks"][1:])) for r in rs))
    print("PASS: captured trajectories, budgets, source hashes and independent rational tests agree.")
