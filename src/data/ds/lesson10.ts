import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-10",
  number: 10,
  title: "Searching Algorithms & Data Structure Selection",
  subtitle: "Sequential, early-termination, self-organizing and binary search, measured by comparison counts",
  chapter: "Ch. 7",
  weeks: "Week 11",
  clos: { official: ["CSLO2", "CSLO4"], practiced: [] },
  objectives: [
    "Implement **sequential search** on unsorted lists and **early-termination** search on sorted lists, and count comparisons.",
    "Explain **self-organizing lists** (move-to-front, transpose) and when skewed access makes them pay off.",
    "Implement **binary search** with correct `low`, `mid`, `high` updates and analyse it as O(log n).",
    "Adapt binary search to variants: insert position, first/last occurrence, rotated sorted arrays.",
    "**Choose** a data structure and search strategy from the workload: static vs. dynamic data, access pattern, random access.",
  ],
  concepts: [
    {
      title: "The search problem & how we measure it",
      body: `**Search:** given a collection and a target key, return the item's position (or the item), or report that it is absent.

We measure cost by the number of **key comparisons**:
- **Successful** search: the target is present.
- **Unsuccessful** search: the target is absent, which is often the worst case.

We also ask whether the structure has **random access** (array: \`a[i]\` in O(1)) or only sequential access (linked list).`,
    },
    {
      title: "Sequential (linear) search",
      body: `Check items one by one from the front.

| Case | Comparisons (n items) |
| --- | --- |
| Best | 1 (target first) |
| Average, successful | ≈ n/2 |
| Unsuccessful | n (must check all) |

Works on **any** list, sorted or not, array or linked. O(n).`,
      code: `def sequential_search(items, target):
    comparisons = 0
    for i in range(len(items)):
        comparisons += 1
        if items[i] == target:
            return i, comparisons
    return -1, comparisons`,
      lang: "python",
    },
    {
      title: "Early termination on a sorted list",
      body: `If the list is **sorted ascending**, stop as soon as \`items[i] > target\`: the target cannot appear later.

- Successful search: still ≈ n/2 on average.
- **Unsuccessful** search: improves from n to ≈ n/2 on average.
- Still O(n), but it is the best you can do on a **sorted linked list** (no random access, so no binary search).`,
      code: `def sorted_search(items, target):
    comparisons = 0
    for i in range(len(items)):
        comparisons += 1
        if items[i] == target:
            return i, comparisons
        if items[i] > target:          # passed the spot: stop early
            return -1, comparisons
    return -1, comparisons`,
      lang: "python",
    },
    {
      title: "Self-organizing lists: move-to-front & transpose",
      body: `Real access patterns are rarely uniform. Often **80% of searches hit 20% of the keys**. A self-organizing list moves popular items toward the front:

| Strategy | On a successful search | Adapts | Risk |
| --- | --- | --- | --- |
| **Move-to-front** | move the item to index 0 | fast | one rare access can push a hot item back |
| **Transpose** | swap the item with its predecessor | slowly | stable, needs many hits to climb |

In an array, move-to-front shifts the items before it, which is O(i). In a linked list it is an O(1) relink.`,
      callout: { tone: "info", text: "Self-organizing helps only when access is skewed. On uniform access, move-to-front is about the same as plain sequential search." },
    },
    {
      title: "Binary search: low, mid, high",
      body: `It requires a **sorted** list with **random access**. Each probe halves the remaining range:

1. \`low, high = 0, n - 1\`
2. while \`low <= high\`: \`mid = (low + high) // 2\`
3. equal → found; \`a[mid] < target\` → \`low = mid + 1\`; else → \`high = mid - 1\`
4. loop ends with \`low > high\` → not found

At most ⌊log₂ n⌋ + 1 probes: **10** for 1,000 items, **20** for 1,000,000.`,
      code: `def binary_search(a, target):
    low, high = 0, len(a) - 1
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      lang: "python",
    },
    {
      title: "Binary search pitfalls",
      body: `| Bug | Symptom |
| --- | --- |
| \`while low < high\` | the last candidate (\`low == high\`) is never checked, so the boundary element is missed |
| \`high = mid\` (with \`<=\`) | when \`low == high == mid\` the range never shrinks, so the loop runs forever |
| \`low = mid\` | same infinite loop from the other side |
| searching an unsorted list | wrong answers, silently |

Rule: with an **inclusive** range \`[low, high]\` use \`<=\` and **always** move past \`mid\` (\`mid ± 1\`).`,
      callout: { tone: "warn", text: "Boundary-finding variants (e.g. finding a rotation point) deliberately use `low < high` with `high = mid`. Mixing the two styles is what causes the bugs." },
    },
    {
      title: "Variants you will meet on LeetCode",
      body: `- **Insert position (#35):** when the loop ends, \`low\` is where the target belongs.
- **First/last occurrence (#34):** on a match, record \`mid\` and keep searching left (or right).
- **Rotated sorted array (#33):** one half around \`mid\` is always sorted. Check whether the target lies in that half's range and discard the other half.

All of them stay O(log n). Only the "which half" decision changes.`,
    },
    {
      title: "Search complexity summary",
      body: `| Method | Needs | Successful (avg) | Unsuccessful | Big-O |
| --- | --- | --- | --- | --- |
| Sequential | nothing | n/2 | n | O(n) |
| Sorted, early termination | sorted | n/2 | ≈ n/2 | O(n) |
| Move-to-front / transpose | skewed access to pay off | ≪ n/2 when skewed | n | O(n) worst |
| Binary | sorted + random access | ≈ log₂ n | ⌊log₂ n⌋+1 | O(log n) |
| Hashing (Lesson 11) | hash function | ≈ 1 | ≈ 1 | O(1) avg |`,
    },
    {
      title: "Choosing the structure from the workload",
      body: `Ask four questions:
1. **Static or dynamic?** Rarely changing data can be kept sorted in an array, where binary search wins. Frequent inserts/deletes make array shifting expensive.
2. **Access pattern?** Uniform vs. skewed (self-organizing), or FIFO/priority (queue).
3. **Random access needed?** Binary search needs it, and linked lists can't provide it.
4. **Size?** For n ≈ 20, sequential search is fine and simplest.

Example: a **course catalog** (static, searched often) → sorted array + binary search. A **hospital waitlist** (constant arrivals, removals, urgent cases) → a linked or priority structure.`,
    },
  ],
  visualizer: "search-stepper",
  visualizerIntro:
    "Run the same target through sequential, early-termination, move-to-front/transpose and binary search side by side. Watch `low`, `mid` and `high`, and compare the live comparison counters.",
  demo: {
    title: "Counting comparisons across search strategies",
    intro: "Each search returns (index, comparisons). Run the program to fill a comparison table for several targets, then follow the activity steps.",
    starterCode: `def sequential_search(items, target):
    comparisons = 0
    for i in range(len(items)):
        comparisons += 1
        if items[i] == target:
            return i, comparisons
    return -1, comparisons


def sorted_search(items, target):
    comparisons = 0
    for i in range(len(items)):
        comparisons += 1
        if items[i] == target:
            return i, comparisons
        if items[i] > target:
            return -1, comparisons
    return -1, comparisons


def binary_search(items, target):
    low, high = 0, len(items) - 1
    comparisons = 0
    while low <= high:
        mid = (low + high) // 2
        comparisons += 1
        if items[mid] == target:
            return mid, comparisons
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1, comparisons


data = list(range(3, 300, 3))        # 99 sorted multiples of 3
print(f"{'target':>7} | {'sequential':>10} | {'early-stop':>10} | {'binary':>6}")
for target in [3, 150, 297, 100, 301]:
    s = sequential_search(data, target)[1]
    e = sorted_search(data, target)[1]
    b = binary_search(data, target)[1]
    print(f"{target:>7} | {s:>10} | {e:>10} | {b:>6}")
`,
    activity: [
      "Run the program. Which target is the **worst case** for sequential search? Is it also the worst case for early termination?",
      "Target 100 is absent. Why does early termination stop after only 34 comparisons?",
      "Change `data` to 999 items: `list(range(3, 3000, 3))`. How much do the binary-search counts grow? Relate this to log₂ n.",
      "Discuss with a partner: which of these three functions could run on a **sorted singly linked list**, and which could not?",
    ],
  },
  check: {
    question: "What is the maximum number of probes binary search needs on a sorted array of 1,000,000 items?",
    options: ["About 1,000", "About 500,000", "20", "1"],
    answer: 2,
    explanation:
      "Each probe halves the range: ⌊log₂ 1,000,000⌋ + 1 = 19 + 1 = 20. Sequential search may need 1,000,000.",
  },
  labs: [
    {
      id: "ds-10-lab1",
      filename: "search_rotated.py",
      title: "Binary Search on a Rotated Sorted List",
      scenario: `A sensor log stores readings sorted by time, but the buffer **wrapped around**: a sorted list was rotated at an unknown pivot.

\`[45, 56, 68, 79, 8, 14, 23, 31]\`

You must still find a reading in **O(log n)**. Sequential scanning is not allowed. Key insight: around any \`mid\`, **at least one half is sorted**. Check whether the target lies inside that sorted half's range and keep only the half that can contain it.`,
      tasks: [
        "`search_rotated(nums, target, stats=None)`: return the index of `target` in the rotated list, or -1. Assume distinct values.",
        "If `stats` is a dict, add 1 to `stats[\"probes\"]` on every loop iteration (the tests use this to check O(log n)).",
        "Decide which half is sorted with `nums[low] <= nums[mid]`, then check whether `target` falls inside that half's range.",
        "Handle an empty list, a single element, and a list that is not rotated at all.",
        "`find_rotation_point(nums)`: return the index of the smallest element (4 for the sample) in O(log n); raise `ValueError` on an empty list. Use the boundary-finding style (`while low < high`, `high = mid`) and explain in a comment why it is correct here.",
      ],
      starterCode: `def search_rotated(nums, target, stats=None):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if stats is not None:
            stats["probes"] = stats.get("probes", 0) + 1
        # TODO: found? which half is sorted? is target inside it?
        break   # remove this line
    return -1


def find_rotation_point(nums):
    # TODO: binary search for the index of the minimum element
    pass


readings = [45, 56, 68, 79, 8, 14, 23, 31]
print(search_rotated(readings, 14), search_rotated(readings, 50), find_rotation_point(readings))
`,
      tests: `readings = [45, 56, 68, 79, 8, 14, 23, 31]

def all_found(nums):
    return all(search_rotated(nums, v) == i for i, v in enumerate(nums))

check("finds every sample reading at its index", lambda: all_found(readings))
check("target in left sorted half", lambda: search_rotated(readings, 68), 2)
check("target in right sorted half", lambda: search_rotated(readings, 23), 6)
check("absent value between halves", lambda: search_rotated(readings, 50), -1)
check("absent value above all", lambda: search_rotated(readings, 100), -1)
check("absent value below all", lambda: search_rotated(readings, 1), -1)
check("empty list", lambda: search_rotated([], 5), -1)
check("single element found", lambda: search_rotated([5], 5), 0)
check("single element absent", lambda: search_rotated([5], 4), -1)
check("not rotated", lambda: all_found([1, 2, 3, 4, 5, 6, 7, 8]))
check("rotated by one", lambda: all_found([8, 1, 2, 3, 4, 5, 6, 7]))
check("two elements rotated", lambda: all_found([9, 2]))

big = list(range(377, 1000)) + list(range(0, 377))
def worst_probes():
    worst = 0
    for t in range(-3, 1003, 7):
        s = {}
        r = search_rotated(big, t, s)
        if (0 <= t < 1000 and big[r] != t) or (not 0 <= t < 1000 and r != -1):
            return -1
        worst = max(worst, s.get("probes", 0))
    return worst
check("O(log n): at most 10 probes on 1000 items", lambda: 1 <= worst_probes() <= 10)

check("rotation point of sample", lambda: find_rotation_point(readings), 4)
check("rotation point when not rotated", lambda: find_rotation_point([1, 2, 3, 4]), 0)
check("rotation point of two elements", lambda: find_rotation_point([2, 1]), 1)
check("rotation point of single element", lambda: find_rotation_point([7]), 0)
check("rotation point on 1000 items", lambda: find_rotation_point(big), 623)
check_raises("rotation point of empty list", lambda: find_rotation_point([]), ValueError)
`,
      solutionCode: `def search_rotated(nums, target, stats=None):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if stats is not None:
            stats["probes"] = stats.get("probes", 0) + 1
        if nums[mid] == target:
            return mid
        if nums[low] <= nums[mid]:                 # left half [low..mid] is sorted
            if nums[low] <= target < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:                                      # right half [mid..high] is sorted
            if nums[mid] < target <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1


def find_rotation_point(nums):
    if len(nums) == 0:
        raise ValueError("empty list has no rotation point")
    low, high = 0, len(nums) - 1
    # Boundary-finding style: the answer is always inside [low, high], and
    # mid < high, so 'high = mid' still shrinks the range; the loop stops when
    # one candidate remains. Here 'low < high' with 'high = mid' is correct.
    while low < high:
        mid = (low + high) // 2
        if nums[mid] > nums[high]:                 # minimum is right of mid
            low = mid + 1
        else:                                      # minimum is mid or left of it
            high = mid
    return low


readings = [45, 56, 68, 79, 8, 14, 23, 31]
print(search_rotated(readings, 14), search_rotated(readings, 50), find_rotation_point(readings))
`,
      forbidden: [
        { pattern: ".index(", message: "`list.index` is a hidden O(n) sequential search. Write the modified binary search." },
        { pattern: " in nums", message: "`x in nums` is a hidden O(n) scan. The point is O(log n)." },
        { pattern: "sorted(", message: "Don't sort the data: search the rotated list as it is." },
        { pattern: ".sort(", message: "Don't sort the data: search the rotated list as it is." },
        { pattern: "for ", message: "A `for` loop suggests scanning. Use the `while low <= high` halving loop." },
      ],
    },
    {
      id: "ds-10-lab2",
      filename: "search_advisor.py",
      title: "Search Advisor: a Reproducible Benchmark",
      scenario: `Your team must pick a search strategy for a student-ID lookup service. Instead of guessing, you will **measure** it.

Build a reproducible benchmark (\`random.Random(42)\`, **n = 200** distinct keys, **400 queries**) that compares the **average comparisons per query** of:
1. **Unsorted sequential search**
2. **Move-to-front** (self-organizing, on its own copy of the keys)
3. **Binary search** (on a sorted copy)

Run it on two workloads:
- **Workload A (uniform):** every key is equally likely.
- **Workload B (80/20 skewed):** 80% of queries hit a random 20% "hot" subset of the keys.

Finally, write \`recommend()\` so the numbers turn into a decision. \`make_keys\` and \`make_workload\` are provided, so everyone's benchmark draws the same random numbers.`,
      tasks: [
        "`sequential_search(items, target)` → `(index, comparisons)`. Count 1 per element examined; an absent target costs `len(items)`.",
        "`move_to_front_search(items, target)` → `(index_after_move, comparisons)`. On a hit, shift the earlier items right **by hand** and put the target at index 0 (return 0). On a miss, return `(-1, len(items))` and leave the list unchanged.",
        "`binary_search(sorted_items, target)` → `(index, comparisons)`, counting **1 per probe** (each loop iteration).",
        "`run_benchmark(seed=42, n=200, queries=400)`: one `random.Random(seed)`. Call `make_keys`, then `make_workload` for `\"uniform\"` and then `\"skewed\"`. Run each query through all three strategies (fresh copies of the keys per workload), and return `{workload: {strategy: average rounded to 2 decimals}}`.",
        "`recommend(workload_results, allow_sorted=True)`: return the strategy name with the lowest average; exclude `\"binary\"` when `allow_sorted` is False (e.g. the data cannot be kept sorted).",
      ],
      starterCode: `import random

STRATEGIES = ("sequential", "move_to_front", "binary")


# ---- provided: identical random draws for everyone ----
def make_keys(n, rng):
    return rng.sample(range(1000, 10000), n)          # distinct, unsorted


def make_workload(keys, queries, kind, rng):
    if kind == "uniform":
        return [rng.choice(keys) for _ in range(queries)]
    hot = rng.sample(keys, len(keys) // 5)            # 20% hot keys
    hot_set = set(hot)
    cold = [k for k in keys if k not in hot_set]
    out = []
    for _ in range(queries):
        if rng.random() < 0.8:                        # 80% of queries
            out.append(rng.choice(hot))
        else:
            out.append(rng.choice(cold))
    return out


# ---- your code ----
def sequential_search(items, target):
    pass


def move_to_front_search(items, target):
    pass


def binary_search(sorted_items, target):
    pass


def run_benchmark(seed=42, n=200, queries=400):
    pass


def recommend(workload_results, allow_sorted=True):
    pass


results = run_benchmark()
print(results)
`,
      tests: `check("sequential hit", lambda: sequential_search([5, 3, 8], 8), (2, 3))
check("sequential first item", lambda: sequential_search([5, 3, 8], 5), (0, 1))
check("sequential miss costs n", lambda: sequential_search([5, 3, 8], 9), (-1, 3))
m = ["A", "B", "C", "D"]
check("move-to-front hit returns index 0 and comparisons", lambda: move_to_front_search(m, "C"), (0, 3))
check("move-to-front reorders by shifting", lambda: m, ["C", "A", "B", "D"])
check("move-to-front miss leaves list unchanged", lambda: (move_to_front_search(m, "Z"), m), ((-1, 4), ["C", "A", "B", "D"]))
check("move-to-front hit at front", lambda: (move_to_front_search(m, "C"), m), ((0, 1), ["C", "A", "B", "D"]))
s = list(range(0, 400, 2))
check("binary search finds every key in <= 8 probes", lambda: all(binary_search(s, k)[0] == i and binary_search(s, k)[1] <= 8 for i, k in enumerate(s)))
check("binary search miss", lambda: binary_search(s, 7)[0], -1)
check("binary search empty", lambda: binary_search([], 7), (-1, 0))

r1 = run_benchmark()
r2 = run_benchmark()
check("reproducible: same seed, same results", lambda: r1 == r2)
check("different seed gives different numbers", lambda: run_benchmark(seed=7) != r1)
check("result structure", lambda: sorted(r1) == ["skewed", "uniform"] and all(sorted(r1[w]) == sorted(STRATEGIES) for w in r1))
check("exact reproducible numbers (seed 42)", lambda: r1, {"uniform": {"sequential": 99.6, "move_to_front": 97.67, "binary": 6.89}, "skewed": {"sequential": 95.39, "move_to_front": 56.0, "binary": 6.92}})
check("binary << sequential on both workloads", lambda: all(r1[w]["binary"] * 5 < r1[w]["sequential"] for w in r1))
check("move-to-front beats sequential on skewed workload", lambda: r1["skewed"]["move_to_front"] < 0.75 * r1["skewed"]["sequential"])
check("uniform sequential is about n/2", lambda: 80 <= r1["uniform"]["sequential"] <= 120)
check("recommend binary when sorting is allowed", lambda: recommend(r1["uniform"]), "binary")
check("recommend move-to-front for skewed unsorted data", lambda: recommend(r1["skewed"], allow_sorted=False), "move_to_front")
check("recommend picks the minimum", lambda: recommend({"sequential": 5.0, "move_to_front": 7.0, "binary": 9.0}), "sequential")
`,
      solutionCode: `import random

STRATEGIES = ("sequential", "move_to_front", "binary")


# ---- provided: identical random draws for everyone ----
def make_keys(n, rng):
    return rng.sample(range(1000, 10000), n)          # distinct, unsorted


def make_workload(keys, queries, kind, rng):
    if kind == "uniform":
        return [rng.choice(keys) for _ in range(queries)]
    hot = rng.sample(keys, len(keys) // 5)            # 20% hot keys
    hot_set = set(hot)
    cold = [k for k in keys if k not in hot_set]
    out = []
    for _ in range(queries):
        if rng.random() < 0.8:                        # 80% of queries
            out.append(rng.choice(hot))
        else:
            out.append(rng.choice(cold))
    return out


# ---- solution ----
def sequential_search(items, target):
    comparisons = 0
    for i in range(len(items)):
        comparisons += 1
        if items[i] == target:
            return i, comparisons
    return -1, comparisons


def move_to_front_search(items, target):
    comparisons = 0
    for i in range(len(items)):
        comparisons += 1
        if items[i] == target:
            for j in range(i, 0, -1):                 # shift earlier items right
                items[j] = items[j - 1]
            items[0] = target
            return 0, comparisons
    return -1, comparisons


def binary_search(sorted_items, target):
    low, high = 0, len(sorted_items) - 1
    comparisons = 0
    while low <= high:
        mid = (low + high) // 2
        comparisons += 1
        if sorted_items[mid] == target:
            return mid, comparisons
        if sorted_items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1, comparisons


def run_benchmark(seed=42, n=200, queries=400):
    rng = random.Random(seed)
    keys = make_keys(n, rng)
    results = {}
    for kind in ("uniform", "skewed"):
        workload = make_workload(keys, queries, kind, rng)
        seq_items = list(keys)
        mtf_items = list(keys)
        sorted_items = sorted(keys)                   # one-time preprocessing
        totals = {name: 0 for name in STRATEGIES}
        for target in workload:
            totals["sequential"] += sequential_search(seq_items, target)[1]
            totals["move_to_front"] += move_to_front_search(mtf_items, target)[1]
            totals["binary"] += binary_search(sorted_items, target)[1]
        results[kind] = {name: round(totals[name] / queries, 2) for name in STRATEGIES}
    return results


def recommend(workload_results, allow_sorted=True):
    best = None
    for name in STRATEGIES:
        if name == "binary" and not allow_sorted:
            continue
        if best is None or workload_results[name] < workload_results[best]:
            best = name
    return best


results = run_benchmark()
print(results)
print("uniform  ->", recommend(results["uniform"]))
print("skewed, unsorted ->", recommend(results["skewed"], allow_sorted=False))
`,
      forbidden: [
        { pattern: ".index(", message: "Count comparisons yourself: `list.index` hides the sequential search." },
        { pattern: ".insert(", message: "Move-to-front must shift the items by hand, not with `list.insert`." },
        { pattern: ".pop(", message: "Move-to-front must shift the items by hand, not with `list.pop`." },
        { pattern: ".remove(", message: "Move-to-front must shift the items by hand, not with `list.remove`." },
        { pattern: "bisect", message: "Write binary search yourself so you can count its probes." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Binary search on the sorted list below for target **23**. Which sequence of `mid` indices is probed?",
      code: `a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
# low = 0, high = 9, mid = (low + high) // 2`,
      options: ["4, 7, 5", "4, 6, 5", "5", "4, 2, 3"],
      answer: 0,
      explanation:
        "mid = 4 (16 < 23) → low = 5; mid = (5+9)//2 = 7 (56 > 23) → high = 6; mid = (5+6)//2 = 5 → a[5] = 23, found after 3 probes.",
    },
    {
      kind: "mcq",
      prompt: "Your data is kept in a **sorted singly linked list**. Which search is the best fit?",
      options: [
        "Binary search: the list is sorted.",
        "Sequential search with early termination.",
        "Move-to-front: it keeps the list sorted.",
        "Hashing on the node addresses.",
      ],
      answer: 1,
      explanation:
        "Binary search needs O(1) random access to `mid`, which a linked list cannot provide (reaching the middle is O(n)). Early termination uses the sorted order to stop unsuccessful searches early. Move-to-front would destroy the sorted order.",
    },
    {
      kind: "mcq",
      prompt: "Move-to-front gives the biggest improvement over plain sequential search when:",
      options: [
        "Every key is searched equally often.",
        "Most searches are for keys that are not in the list.",
        "A few keys get most of the searches.",
        "The list is already sorted ascending.",
      ],
      answer: 2,
      explanation:
        "Hot keys migrate to the front, so repeated hits cost only a few comparisons. With uniform access the order keeps churning and the average stays about n/2. Misses always cost n.",
    },
    {
      kind: "mcq",
      prompt: "Roughly how many comparisons does an **unsuccessful** search take on average in a sorted list of n items using **early termination**?",
      options: ["1", "log₂ n", "n / 2", "n"],
      answer: 2,
      explanation:
        "The search stops at the first item larger than the target. On average that position is halfway, so about n/2. That is better than n for unsorted sequential search, but still O(n).",
    },
    {
      kind: "tf",
      prompt: "Binary search can be applied directly to a sorted singly linked list and still run in O(log n) time.",
      answer: false,
      explanation:
        "Binary search does O(log n) **probes**, but each probe needs the middle element. On a linked list, reaching it means walking O(n) nodes, so the total is O(n) or worse. O(log n) requires random access.",
    },
    {
      kind: "short",
      prompt:
        "Choose a data structure and search strategy for (a) a **university course catalog** (about 2,000 courses, updated once per semester, searched thousands of times a day by course code) and (b) a **hospital emergency waitlist** (patients arrive and leave constantly, urgent cases jump ahead). Justify each choice.",
      modelAnswer: `**(a) Course catalog:** the data is **static** and read-heavy. Keep it in a **sorted array** (sorted once per semester) and use **binary search**, about 11 probes for 2,000 items, or use a hash table keyed by course code for O(1) average lookups. The rare O(n) shifting on updates doesn't matter.

**(b) Hospital waitlist:** the data is **dynamic**, with constant inserts and removals in the middle. A sorted array would shift on every change, and binary search's advantage disappears. Use a **linked structure** (a doubly linked list ordered by priority, so removals given a node are O(1)) or a priority queue. Searches here are mostly "who is next?" at the front, not arbitrary key lookups.

General rule: static and searched often → sorted array + binary search (or hashing). Dynamic with many inserts/deletes → linked or priority structure.`,
      rubric: [
        "Catalog: static/read-heavy → sorted array + binary search (or hash table)",
        "Mentions O(log n) and that rare update cost is acceptable",
        "Waitlist: dynamic → linked list / priority structure",
        "Explains why array shifting or binary search does not suit frequent updates",
        "States the general static vs. dynamic selection rule",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It compares **transpose** and **move-to-front** on the same access sequence.",
      code: `def transpose_search(items, target):
    for i in range(len(items)):
        if items[i] == target:
            if i > 0:
                items[i - 1], items[i] = items[i], items[i - 1]
            return i
    return -1

def mtf_search(items, target):
    for i in range(len(items)):
        if items[i] == target:
            for j in range(i, 0, -1):
                items[j] = items[j - 1]
            items[0] = target
            return i
    return -1

a = ["A", "B", "C", "D", "E"]
b = list(a)
for key in ["D", "D", "B"]:
    transpose_search(a, key)
    mtf_search(b, key)
print(a)
print(b)
print(transpose_search(a, "Z"), mtf_search(b, "E"))`,
      answer: `['A', 'B', 'D', 'C', 'E']
['B', 'D', 'A', 'C', 'E']
-1 4`,
      explanation:
        "Transpose: D swaps with C → [A,B,D,C,E]; D swaps with B → [A,D,B,C,E]; B swaps with D → [A,B,D,C,E]. Move-to-front: D jumps to the front → [D,A,B,C,E]; D is already first; B jumps to the front → [B,D,A,C,E]. Z is absent (-1), and E was found at index 4 before being moved.",
    },
    {
      kind: "bugfix",
      prompt:
        "This binary search returns -1 for `binary_search([7], 7)` and also misses the last element of longer lists. A classmate fixed only the loop condition, and then the search sometimes hung forever. What is the complete fix?",
      buggyCode: `def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low < high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid
    return -1`,
      fixedCode: `def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:              # check the last candidate too
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1          # always move past mid
    return -1`,
      options: [
        "Change `mid = (low + high) // 2` to `mid = (low + high) / 2`.",
        "Use `while low <= high:` and `high = mid - 1`.",
        "Initialise `high = len(items)` instead of `len(items) - 1`.",
        "Swap the `elif` and `else` branches.",
      ],
      answer: 1,
      explanation:
        "With an inclusive range `[low, high]`, the loop must run while `low <= high`, and both updates must step past `mid`. `while low < high` exits with one unchecked element. `<=` combined with `high = mid` gets stuck when `low == high == mid` and `items[mid] > target`.",
    },
  ],
  leetcode: [704, 35, 34, 33],
};

export default lesson;
