import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-11",
  number: 11,
  title: "Hashing & Hash Tables: Collision Resolution",
  subtitle: "Hash functions, linear & quadratic probing, separate chaining, load factor, tombstones and rehashing",
  chapter: "Ch. 9",
  weeks: "Weeks 12–13",
  clos: { official: ["CSLO2", "CSLO3", "CSLO4"], practiced: [] },
  objectives: [
    "Design simple hash functions (**division**, **folding**, **polynomial string hashing**) and explain what makes one good.",
    "Resolve collisions with **linear probing**, **quadratic probing** and **separate chaining**, tracing every probe by hand.",
    "Compute the **load factor** α = num_items / table_size and predict its effect on probe counts.",
    "Explain **primary** and **secondary clustering** and why quadratic probing reduces primary clustering.",
    "Delete from an open-addressing table with `\"<DELETED>\"` **tombstones**, and explain why resizing requires a **full rehash**.",
  ],
  concepts: [
    {
      title: "The idea: compute the index, don't search for it",
      body: `Sequential search is O(n) and binary search is O(log n). Hashing aims for **O(1) on average** by turning the key directly into an array index:

\`index = hash(key) % table_size\`

- **Hash function:** maps a key to an integer.
- **Hash table:** an array of \`table_size\` slots (also called buckets).
- **Collision:** two different keys map to the **same** index. Collisions are unavoidable when there are more possible keys than slots (the pigeonhole principle).

A hashing scheme = **hash function + collision-resolution policy**.`,
      callout: { tone: "tip", text: "A good hash function is fast, deterministic, and spreads keys **uniformly** across all slots." },
    },
    {
      title: "Hash functions you can build by hand",
      body: `| Method | How it works | Example (table_size = 17) |
| --- | --- | --- |
| **Division** | \`key % table_size\` | 52 % 17 = 1 |
| **Folding** | split the key into parts and add them | 123456 → 12 + 34 + 56 = 102 → 102 % 17 = 0 |
| **Polynomial string** | \`h = h * 31 + ord(ch)\` for each char, then \`% size\` | "CS101" → one bucket index |

Use a **prime** table size. Keys that share a pattern (all multiples of 10, for example) then spread out instead of piling onto a few slots.`,
      code: `def string_hash(key, table_size):
    h = 0
    for ch in key:
        h = (h * 31 + ord(ch)) % table_size   # Horner's rule
    return h

print(string_hash("CS240", 7), string_hash("CS310", 7))   # 6 6 -> collision!`,
      lang: "python",
    },
    {
      title: "Linear probing (open addressing)",
      body: `On a collision, try the **next** slot, wrapping around:

\`probe(i) = (home + i) % table_size\`, for i = 0, 1, 2, …

Keys [17, 34, 51, 68, 85] all hash to **0** when table_size = 17, so they land in slots 0, 1, 2, 3, 4.

- Insert: probe until you find an empty slot (\`None\`) or a tombstone.
- Search: probe until you find the key (**found**) or \`None\` (**not found**).

**Primary clustering:** occupied runs grow into long blocks, and any key that hashes *into* a block must walk to its end. Long blocks attract even more keys.`,
      callout: { tone: "warn", text: "With linear probing, keys that hash to *different* home slots still pile into the same cluster." },
    },
    {
      title: "Quadratic probing & double hashing",
      body: `**Quadratic probing** jumps further on each attempt:

\`probe(i) = (home + i²) % table_size\` → offsets 0, 1, 4, 9, 16, …

- It breaks up primary clustering because nearby home slots follow different paths.
- Keys with the **same** home slot still follow the **same** path. This is **secondary clustering**.
- With a prime table size and α ≤ 0.5, quadratic probing is guaranteed to find an empty slot. Above that it *may* fail even when slots are free.

**Double hashing:** \`probe(i) = (h1(key) + i · h2(key)) % table_size\`. A second hash picks the step size, which removes secondary clustering too.`,
    },
    {
      title: "Separate chaining (buckets)",
      body: `Each slot holds a **chain** (a list or linked list) of every entry that hashes there:

| Bucket | Chain |
| --- | --- |
| 0 | CS101 |
| 1 | CS102 |
| 6 | CS240 → CS310 |

- Insert: hash, then add to that bucket's chain (after checking for the key).
- Search/delete: hash, then scan **only that chain**.
- No clustering between buckets, and deletion is a normal chain removal: **no tombstones needed**.
- α can exceed 1 (more items than buckets). The average chain length is α.`,
    },
    {
      title: "Load factor α = num_items / table_size",
      body: `α measures how full the table is, and it drives performance:

| Strategy | α allowed | Expected probes (unsuccessful search) |
| --- | --- | --- |
| Linear probing | α < 1 | ≈ ½ (1 + 1/(1 − α)²) |
| Quadratic / double hashing | α < 1 | ≈ 1/(1 − α) |
| Separate chaining | any α | ≈ 1 + α |

At α = 0.5, linear probing averages ~2.5 probes. At α = 0.9 it averages **~50**.

**Rule of thumb:** keep open-addressing tables at α ≤ 0.5–0.7. When α passes the threshold, **resize**.`,
    },
    {
      title: "Deleting with \"<DELETED>\" tombstones",
      body: `In open addressing you **cannot** just set a slot back to \`None\`. That would cut the probe chain, and keys placed *after* it would become unreachable.

Instead, mark the slot with a tombstone, \`"<DELETED>"\`:

1. **Search** skips tombstones and stops **only** at \`None\` (or after table_size probes).
2. **Insert** may reuse the **first** tombstone it passed. It should still check the rest of the chain for a duplicate.
3. **Delete** finds the key and replaces it with \`"<DELETED>"\`.`,
      code: `DELETED = "<DELETED>"

def search(table, key):
    size = len(table)
    for i in range(size):
        idx = (key % size + i) % size
        if table[idx] is None:
            return -1           # empty slot: key is not in the table
        if table[idx] == key:
            return idx          # tombstones fall through to the next probe
    return -1`,
      lang: "python",
      callout: { tone: "warn", text: "Classic bug: `if slot is None or slot == DELETED: return -1`. That stops at a tombstone and misses keys further along the chain." },
    },
    {
      title: "Resizing requires full rehashing",
      body: `Every index depends on \`table_size\`: \`key % 17\` and \`key % 37\` are different numbers. When the table grows:

1. Allocate a new, larger array (the next prime above 2 × size).
2. **Re-insert every live key** with the new size. Skip tombstones, which are discarded.
3. Replace the old array.

Copying slots one-to-one would leave keys at indexes the new hash function never looks at. Rehashing costs O(n), but it happens rarely, so the **amortised** cost per insert stays O(1).`,
    },
    {
      title: "Complexity & the Python dict guardrail",
      body: `| Operation | Average | Worst case |
| --- | --- | --- |
| Insert / search / delete (good hash, low α) | **O(1)** | O(n) |
| Rehash on resize | O(n) | O(n) |
| Find min / sorted order | O(n) | O(n) |

The worst case happens when every key collides into one cluster or one chain.

Python's \`dict\` and \`set\` are hash tables that use open addressing and automatic resizing. In this lesson's labs they are **forbidden inside your table**: you write the probing, the chains and the tombstones yourself.`,
      callout: { tone: "info", text: "Hash tables trade order for speed. If you need sorted traversal or range queries, prefer a BST (Lesson 12)." },
    },
  ],
  visualizer: "hash-table",
  visualizerIntro:
    "Build a table live. Switch between Linear Probing, Quadratic Probing and Separate Chaining, insert the clustered keys, and watch the load factor α and the highlighted primary clusters. Then delete a key to see the \"<DELETED>\" tombstone that keeps later searches working.",
  demo: {
    title: "Division hashing: linear probing vs. chaining",
    intro: "Student IDs are hashed into an 11-slot table in two ways. Run it, then follow the activity steps.",
    starterCode: `TABLE_SIZE = 11
ids = [2026001, 2026012, 2026023, 2026005, 2026034, 2026016]

# ---- open addressing with linear probing ----
table = [None] * TABLE_SIZE
probes = 0
for key in ids:
    home = key % TABLE_SIZE
    i = 0
    while table[(home + i) % TABLE_SIZE] is not None:
        i += 1
    slot = (home + i) % TABLE_SIZE
    table[slot] = key
    probes += i + 1
    print(f"{key}: home {home:2d} -> slot {slot:2d}  ({i + 1} probe(s))")

print("table:", table)
print("total probes:", probes)

# ---- separate chaining ----
buckets = [[] for _ in range(TABLE_SIZE)]
for key in ids:
    buckets[key % TABLE_SIZE].append(key)
for b, chain in enumerate(buckets):
    if chain:
        print(f"bucket {b:2d}: {chain}")

print("load factor:", round(len(ids) / TABLE_SIZE, 2))
`,
    activity: [
      "Run the code. Which IDs share a home slot? How many extra probes did linear probing need?",
      "Change `TABLE_SIZE` to **10** (not prime). Run again. Why do so many IDs now collide? (Hint: look at the last digit.)",
      "Add four more IDs. Watch α and the total probe count grow. At what α would you resize?",
      "Pair discussion: delete `2026012` by setting its slot to `None`. Which later search breaks, and how does a `\"<DELETED>\"` tombstone fix it?",
    ],
  },
  check: {
    question: "With `table_size = 11` and `h(key) = key % 11`, which slot is the home slot of key 47?",
    options: ["4", "3", "7", "11"],
    answer: 1,
    explanation: "47 = 4 × 11 + 3, so 47 % 11 = 3. Valid slots run from 0 to 10, so 11 can never be an index.",
  },
  labs: [
    {
      id: "ds-11-lab1",
      filename: "quadratic_probing.py",
      title: "Quadratic vs. Linear Probing on Clustered Keys",
      scenario: `A network monitor hashes device IDs into a **17-slot** table with \`hash_index(key) = key % 17\`. The IDs arrive in tight groups: [17, 34, 51, 68, 85] all land on slot 0, [18, 35, 52] on slot 1 and [19, 36, 53] on slot 2.

Build **LinearProbingHashTable** from scratch with tombstone deletion. Then derive **QuadraticProbingHashTable** by overriding only the probe sequence. Count every slot each insert examines (\`total_probes\`) to measure how much clustering costs.`,
      tasks: [
        "`__init__(table_size=17)`: `self.table = [None] * table_size`, plus `num_items = 0` and `total_probes = 0`.",
        "`hash_index(key)` returns `key % table_size`. `probe_index(key, i)` returns `(home + i) % table_size` for linear probing.",
        "`insert(key)`: probe i = 0, 1, …, counting **every** slot examined in `total_probes`. Place the key in the first tombstone you passed, or else in the first `None`, and return the slot. If the key is already present, return its slot. Raise `OverflowError` when no slot is found.",
        "`search(key)`: return the slot or `-1`. **Skip** `\"<DELETED>\"` and stop only at `None` (or after `table_size` probes).",
        "`delete(key)`: replace the key with `\"<DELETED>\"`, decrement `num_items`, and return True/False. `load_factor()` returns `num_items / table_size`.",
        "`QuadraticProbingHashTable(LinearProbingHashTable)`: override **only** `probe_index` → `(home + i * i) % table_size`.",
        "`compare_strategies(keys, table_size=17)`: insert the keys into one table of each kind and return `(linear_probes, quadratic_probes)`.",
      ],
      starterCode: `DELETED = "<DELETED>"


class LinearProbingHashTable:
    def __init__(self, table_size=17):
        # TODO: fixed table of None, num_items, total_probes
        pass

    def hash_index(self, key):
        pass

    def probe_index(self, key, i):
        # linear: (home + i) % table_size
        pass

    def insert(self, key):
        # count every slot examined in self.total_probes
        # reuse the first tombstone passed, else the first None
        pass

    def search(self, key):
        # skip DELETED, stop only at None
        pass

    def delete(self, key):
        pass

    def load_factor(self):
        pass


class QuadraticProbingHashTable(LinearProbingHashTable):
    def probe_index(self, key, i):
        # quadratic: (home + i*i) % table_size
        pass


def compare_strategies(keys, table_size=17):
    # return (linear_total_probes, quadratic_total_probes)
    pass


KEYS = [17, 34, 51, 68, 85, 18, 35, 52, 19, 36, 53]
print(compare_strategies(KEYS))
`,
      tests: `KEYS = [17, 34, 51, 68, 85, 18, 35, 52, 19, 36, 53]
lin = LinearProbingHashTable(17)
quad = QuadraticProbingHashTable(17)
for k in KEYS:
    lin.insert(k)
    quad.insert(k)
check("table is a fixed array of 17 slots", lambda: len(lin.table), 17)
check("hash_index(52) == 1", lambda: lin.hash_index(52), 1)
check("linear: clustered keys fill slots 0..10 in order", lambda: lin.table,
      [17, 34, 51, 68, 85, 18, 35, 52, 19, 36, 53, None, None, None, None, None, None])
check("quadratic: final slot positions", lambda: quad.table,
      [17, 34, 18, 19, 51, 35, 36, None, None, 68, 52, 53, None, None, None, None, 85])
check("linear total probes = 57", lambda: lin.total_probes, 57)
check("quadratic total probes = 33", lambda: quad.total_probes, 33)
check("compare_strategies returns (57, 33)", lambda: compare_strategies(KEYS), (57, 33))
check("quadratic needs fewer probes than linear", lambda: quad.total_probes < lin.total_probes)
check("load factor 11/17", lambda: round(lin.load_factor(), 3), 0.647)
check("search finds 53 in linear at slot 10", lambda: lin.search(53), 10)
check("search finds 53 in quadratic at slot 11", lambda: quad.search(53), 11)
check("search missing key returns -1", lambda: lin.search(99), -1)
check("delete 34 returns True", lambda: lin.delete(34), True)
check("deleted slot holds the tombstone", lambda: lin.table[1], "<DELETED>")
check("num_items decremented", lambda: lin.num_items, 10)
check("search skips the tombstone to find 85", lambda: lin.search(85), 4)
check("search skips the tombstone to find 36", lambda: lin.search(36), 9)
check("search for deleted key returns -1", lambda: lin.search(34), -1)
check("delete missing key returns False", lambda: lin.delete(34), False)
check("insert reuses the first tombstone (102 % 17 == 0)", lambda: lin.insert(102), 1)
check("inserting a duplicate returns its slot", lambda: lin.insert(85), 4)
check("duplicate does not change num_items", lambda: lin.num_items, 11)
check("quadratic delete + search past tombstone", lambda: (quad.delete(34), quad.search(51)), (True, 4))
tiny = LinearProbingHashTable(3)
tiny.insert(1); tiny.insert(2); tiny.insert(3)
check_raises("full table raises OverflowError", lambda: tiny.insert(4), OverflowError)
`,
      solutionCode: `DELETED = "<DELETED>"


class LinearProbingHashTable:
    """Open addressing with linear probing: slot = (home + i) % table_size."""

    def __init__(self, table_size=17):
        self.table_size = table_size
        self.table = [None] * table_size
        self.num_items = 0
        self.total_probes = 0          # slots examined by all inserts

    def hash_index(self, key):
        return key % self.table_size

    def probe_index(self, key, i):
        return (self.hash_index(key) + i) % self.table_size

    def insert(self, key):
        first_tombstone = -1
        for i in range(self.table_size):
            idx = self.probe_index(key, i)
            self.total_probes += 1
            slot = self.table[idx]
            if slot is None:
                target = first_tombstone if first_tombstone != -1 else idx
                self.table[target] = key
                self.num_items += 1
                return target
            if slot == DELETED:
                if first_tombstone == -1:
                    first_tombstone = idx
            elif slot == key:
                return idx                      # already present
        if first_tombstone != -1:
            self.table[first_tombstone] = key
            self.num_items += 1
            return first_tombstone
        raise OverflowError(f"no free slot found for key {key}")

    def search(self, key):
        for i in range(self.table_size):
            idx = self.probe_index(key, i)
            slot = self.table[idx]
            if slot is None:
                return -1                       # a truly empty slot ends the search
            if slot != DELETED and slot == key:
                return idx                      # tombstones are skipped, not stopped at
        return -1

    def delete(self, key):
        idx = self.search(key)
        if idx == -1:
            return False
        self.table[idx] = DELETED
        self.num_items -= 1
        return True

    def load_factor(self):
        return self.num_items / self.table_size


class QuadraticProbingHashTable(LinearProbingHashTable):
    """Same algorithm, different probe sequence: slot = (home + i*i) % table_size."""

    def probe_index(self, key, i):
        return (self.hash_index(key) + i * i) % self.table_size


def compare_strategies(keys, table_size=17):
    linear = LinearProbingHashTable(table_size)
    quadratic = QuadraticProbingHashTable(table_size)
    for k in keys:
        linear.insert(k)
        quadratic.insert(k)
    return linear.total_probes, quadratic.total_probes


KEYS = [17, 34, 51, 68, 85, 18, 35, 52, 19, 36, 53]
print(compare_strategies(KEYS))
`,
      forbidden: [
        { pattern: "dict(", message: "Build the table on a fixed array: no Python dict inside your hash table." },
        { pattern: "set(", message: "No Python set: probing is the point of the lab." },
        { pattern: "hash(", message: "Use `key % table_size` as specified, not Python's built-in `hash()`." },
        { pattern: ".index(", message: "Find slots by probing, not with `list.index` (a hidden O(n) scan)." },
        { pattern: ".append(", message: "The table is a fixed array of `table_size` slots: never append to it." },
      ],
    },
    {
      id: "ds-11-lab2",
      filename: "course_hash_system.py",
      title: "Course Prerequisite Checker on a Chaining Hash Table",
      scenario: `The registrar wants a fast prerequisite checker. Course codes are strings, so you need your own **polynomial string hash**:

\`h = (h * 31 + ord(ch)) % table_size\`

Collisions are resolved by **separate chaining**. With 7 buckets, CS240 and CS310 share bucket 6, so your chain logic is tested on a real collision.

| Code | Title | Prerequisites |
| --- | --- | --- |
| CS101 | Introduction to Programming | none |
| CS102 | Programming II | CS101 |
| CS240 | Data Structures | CS102 |
| DB201 | Database Systems | CS102 |
| CS310 | Algorithms | CS240, CS102 |
| OS301 | Operating Systems | CS240, DB201 |`,
      tasks: [
        "`Course(code, title, prereqs)`: a simple record class (prereqs is a list of codes).",
        "`ChainingHashTable(table_size=7)`: `self.buckets` holds one empty chain per bucket. Each chain stores `(key, value)` pairs. Track `num_items`.",
        "`hash_code(key)`: the polynomial string hash above, written by hand (no built-in `hash()`).",
        "`put(key, value)` (replace the value if the key exists), `get(key)` (value or `None`), `remove(key)` (True/False), `contains(key)`.",
        "`load_factor()` and `longest_chain()`: the length of the longest bucket chain.",
        "`build_catalog()`: return a ChainingHashTable(7) loaded with the six courses above.",
        "`can_enroll(catalog, course_code, completed_courses)`: return `(True, [])` or `(False, missing)`, with `missing` in prerequisite order. Raise `KeyError` for an unknown course.",
      ],
      starterCode: `class Course:
    def __init__(self, code, title, prereqs):
        self.code = code
        self.title = title
        self.prereqs = prereqs


class ChainingHashTable:
    def __init__(self, table_size=7):
        # TODO: one empty chain per bucket, num_items = 0
        pass

    def hash_code(self, key):
        # h = (h * 31 + ord(ch)) % table_size for every character
        pass

    def put(self, key, value):
        pass

    def get(self, key):
        pass

    def remove(self, key):
        pass

    def contains(self, key):
        pass

    def load_factor(self):
        pass

    def longest_chain(self):
        pass


def build_catalog():
    # CS101, CS102, CS240, DB201, CS310, OS301 (see the table)
    pass


def can_enroll(catalog, course_code, completed_courses):
    # return (True, []) or (False, [missing prerequisites in order])
    pass


catalog = build_catalog()
print(can_enroll(catalog, "OS301", ["CS101", "CS102", "CS240"]))
`,
      tests: `t = ChainingHashTable(7)
check("hash_code('CS101') == 0", lambda: t.hash_code("CS101"), 0)
check("hash_code('CS240') == 6", lambda: t.hash_code("CS240"), 6)
check("CS240 and CS310 collide", lambda: t.hash_code("CS240") == t.hash_code("CS310"))
check("hash stays in range", lambda: all(0 <= t.hash_code(k) < 7 for k in ["A", "ZZZZZZ", "DB201", ""]))
check("empty table get -> None", lambda: t.get("CS101") is None)
cat = build_catalog()
check("catalog holds 6 courses", lambda: cat.num_items, 6)
check("load factor 6/7", lambda: round(cat.load_factor(), 3), 0.857)
check("bucket 6 chain holds the collision", lambda: cat.longest_chain(), 2)
check("get CS310 title through a chain", lambda: cat.get("CS310").title, "Algorithms")
check("get CS240 prereqs", lambda: cat.get("CS240").prereqs, ["CS102"])
check("contains DB201", lambda: cat.contains("DB201"))
check("does not contain MATH101", lambda: not cat.contains("MATH101"))
check("eligible with all prereqs", lambda: can_enroll(cat, "CS240", ["CS101", "CS102"]), (True, []))
check("no prereqs needed for CS101", lambda: can_enroll(cat, "CS101", []), (True, []))
check("missing prereqs reported in order", lambda: can_enroll(cat, "OS301", ["CS101"]), (False, ["CS240", "DB201"]))
check("partially missing", lambda: can_enroll(cat, "CS310", ["CS101", "CS102"]), (False, ["CS240"]))
check_raises("unknown course raises KeyError", lambda: can_enroll(cat, "AI999", []), KeyError)
cat.put("CS240", Course("CS240", "Data Structures (Python)", ["CS102"]))
check("put existing key replaces value", lambda: (cat.get("CS240").title, cat.num_items), ("Data Structures (Python)", 6))
check("remove from a chain returns True", lambda: cat.remove("CS240"), True)
check("other key in same chain still found", lambda: cat.get("CS310").code, "CS310")
check("removed key gone", lambda: (cat.contains("CS240"), cat.num_items), (False, 5))
check("remove missing returns False", lambda: cat.remove("CS240"), False)
`,
      solutionCode: `class Course:
    def __init__(self, code, title, prereqs):
        self.code = code
        self.title = title
        self.prereqs = prereqs

    def __repr__(self):
        return f"Course({self.code!r}, {self.title!r})"


class ChainingHashTable:
    """Separate chaining: each bucket is a chain of (key, value) pairs."""

    def __init__(self, table_size=7):
        self.table_size = table_size
        self.buckets = [[] for _ in range(table_size)]
        self.num_items = 0

    def hash_code(self, key):
        h = 0
        for ch in key:
            h = (h * 31 + ord(ch)) % self.table_size
        return h

    def put(self, key, value):
        chain = self.buckets[self.hash_code(key)]
        for i in range(len(chain)):
            if chain[i][0] == key:
                chain[i] = (key, value)       # replace existing value
                return
        chain.append((key, value))            # add to this bucket's chain
        self.num_items += 1

    def get(self, key):
        for k, v in self.buckets[self.hash_code(key)]:
            if k == key:
                return v
        return None

    def remove(self, key):
        chain = self.buckets[self.hash_code(key)]
        for i in range(len(chain)):
            if chain[i][0] == key:
                del chain[i]
                self.num_items -= 1
                return True
        return False

    def contains(self, key):
        return self.get(key) is not None

    def load_factor(self):
        return self.num_items / self.table_size

    def longest_chain(self):
        longest = 0
        for chain in self.buckets:
            if len(chain) > longest:
                longest = len(chain)
        return longest


def build_catalog():
    catalog = ChainingHashTable(7)
    for course in [
        Course("CS101", "Introduction to Programming", []),
        Course("CS102", "Programming II", ["CS101"]),
        Course("CS240", "Data Structures", ["CS102"]),
        Course("DB201", "Database Systems", ["CS102"]),
        Course("CS310", "Algorithms", ["CS240", "CS102"]),
        Course("OS301", "Operating Systems", ["CS240", "DB201"]),
    ]:
        catalog.put(course.code, course)
    return catalog


def can_enroll(catalog, course_code, completed_courses):
    course = catalog.get(course_code)
    if course is None:
        raise KeyError(f"unknown course {course_code}")
    missing = [p for p in course.prereqs if p not in completed_courses]
    return (len(missing) == 0, missing)


catalog = build_catalog()
print(can_enroll(catalog, "OS301", ["CS101", "CS102", "CS240"]))
`,
      forbidden: [
        { pattern: "dict(", message: "Store entries in your own bucket chains, not in a Python dict." },
        { pattern: "set(", message: "No Python set: walk the chain yourself." },
        { pattern: "hash(", message: "Write the polynomial string hash yourself instead of calling built-in `hash()`." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt:
        "A table has `table_size = 10`, `h(key) = key % 10`, and uses **linear probing**. Starting empty, you insert 22, 32, then 42. In which slot does 42 land?",
      options: ["2", "3", "4", "12"],
      answer: 2,
      explanation: "All three keys have home slot 2. 22 takes slot 2, 32 probes to 3, and 42 probes 2 → 3 → 4.",
    },
    {
      kind: "mcq",
      prompt: "Which collision-resolution strategy suffers most from **primary clustering**?",
      options: ["Separate chaining", "Linear probing", "Quadratic probing", "Double hashing"],
      answer: 1,
      explanation:
        "Linear probing builds contiguous runs of occupied slots, and any key that hashes into a run must walk to its end. That makes the run grow even faster. Quadratic probing breaks up these runs, and chaining keeps every bucket separate.",
    },
    {
      kind: "mcq",
      prompt: "A separate-chaining table has **10 buckets** and stores **25 items**. What is the load factor α, and is it legal?",
      options: [
        "α = 0.4; legal",
        "α = 2.5; illegal, because α must stay below 1",
        "α = 2.5; legal, because chains can hold many items",
        "α = 25; legal",
      ],
      answer: 2,
      explanation:
        "α = num_items / table_size = 25 / 10 = 2.5. Only open addressing requires α < 1, because each slot holds one key. With chaining, α is the average chain length.",
    },
    {
      kind: "mcq",
      prompt: "In an **open-addressing** table, what is the correct way to delete a key?",
      options: [
        "Set the slot back to `None`.",
        "Shift every later key one slot to the left.",
        "Mark the slot with a `\"<DELETED>\"` tombstone.",
        "Rebuild the table from scratch after every delete.",
      ],
      answer: 2,
      explanation:
        "Setting the slot to `None` would end later searches early, so keys placed after it on the probe path become unreachable. A tombstone keeps the chain intact. Shifting keys breaks other probe sequences, and rebuilding every time is O(n).",
    },
    {
      kind: "tf",
      prompt: "With separate chaining, the load factor α can be greater than 1.",
      answer: true,
      explanation:
        "Each bucket holds a chain of any length, so a table can store more items than it has buckets. The limit α ≤ 1 applies only to open addressing (linear/quadratic probing, double hashing).",
    },
    {
      kind: "short",
      prompt:
        "Explain what the **load factor** α means and how it affects **clustering** and probe counts in a linear-probing table. Then explain why, when the table is resized, every key must be **rehashed** instead of copied to the same index.",
      modelAnswer: `**Load factor** α = num_items / table_size is the fraction of slots in use. As α rises, an empty slot becomes harder to find. With **linear probing**, occupied slots merge into long contiguous runs (**primary clustering**). A key that hashes anywhere inside a run must probe to its end, and then extends the run itself. The expected number of probes therefore grows like 1/(1 − α)²: about 2.5 at α = 0.5, but about 50 at α = 0.9. That is why we resize once α passes roughly 0.5–0.7.

When resizing, the index of each key is \`hash(key) % table_size\`, and **table_size has changed**. A key at slot \`k % 17\` belongs at \`k % 37\` in the new table. If you copied slots one-to-one, a later search would compute the new index and never find the key. So every **live** key is re-inserted with the new size (tombstones are dropped). This **full rehash** is O(n), but it is rare, so the amortised cost per insert stays O(1).`,
      rubric: [
        "Defines α = num_items / table_size",
        "Higher α → more collisions and longer probe sequences",
        "Explains primary clustering: runs of occupied slots grow and attract more keys",
        "Index depends on table_size, so it changes after resizing",
        "Every live key must be re-inserted (rehashed); tombstones are discarded",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? (Linear probing on a 7-slot table, with a tombstone.)",
      code: `size = 7
table = [None] * size

def insert(key):
    i = key % size
    while table[i] is not None and table[i] != "<DELETED>":
        i = (i + 1) % size
    table[i] = key
    return i

for k in [10, 17, 24, 5]:
    print(k, "->", insert(k))

table[4] = "<DELETED>"      # delete 17
print(table)
print(31, "->", insert(31))`,
      answer: `10 -> 3
17 -> 4
24 -> 5
5 -> 6
[None, None, None, 10, '<DELETED>', 24, 5]
31 -> 4`,
      explanation:
        "10, 17 and 24 all have home slot 3 (mod 7), so they fill 3, 4 and 5. 5 % 7 = 5 is taken, so it probes to 6. After 17 becomes a tombstone, 31 (home 3) finds slot 3 occupied and reuses the tombstone at slot 4.",
    },
    {
      kind: "bugfix",
      prompt:
        "After `delete(34)`, searching for keys that were inserted **after** 34 on the same probe path returns -1, even though they are in the table. What is the bug in `search`?",
      buggyCode: `DELETED = "<DELETED>"

def search(table, key):
    size = len(table)
    i = key % size
    for _ in range(size):
        if table[i] is None or table[i] == DELETED:
            return -1
        if table[i] == key:
            return i
        i = (i + 1) % size
    return -1`,
      fixedCode: `DELETED = "<DELETED>"

def search(table, key):
    size = len(table)
    i = key % size
    for _ in range(size):
        if table[i] is None:          # only a truly empty slot ends the search
            return -1
        if table[i] == key:           # a tombstone never equals a key: keep probing
            return i
        i = (i + 1) % size
    return -1`,
      options: [
        "The loop should run `size + 1` times.",
        "The search stops at a `\"<DELETED>\"` tombstone instead of skipping it.",
        "`i = key % size` should be `i = key // size`.",
        "`table[i] == key` must be `table[i] is key`.",
      ],
      answer: 1,
      explanation:
        "Tombstones exist precisely so that probe chains stay connected after a deletion. The search must skip them and terminate only at `None` or after `size` probes. Otherwise every key placed beyond a deleted slot becomes invisible.",
    },
  ],
  leetcode: [217, 242, 706],
};

export default lesson;
