import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-07",
  number: 7,
  title: "Unsorted & Sorted Singly Linked Lists (List ADT on Linked Nodes)",
  subtitle: "The same List ADT on nodes: list_data, the pred_loc / location dual-pointer search, and early termination",
  chapter: "Ch. 6",
  weeks: "Week 9",
  clos: { official: ["CSLO2", "CSLO3"], practiced: ["CSLO4"] },
  objectives: [
    "Re-implement Dale's **List ADT** (UnsortedType and SortedType) on linked nodes, keeping the interface from Lesson 6.",
    "Use the **dual-pointer** pattern (`pred_loc`, `location`, `more_to_search`) to find insertion and deletion points.",
    "Handle the four insertion cases (empty list, front, middle, end) and the deletion cases (head, middle, tail, missing).",
    "Apply **early termination** in sorted searches and explain why binary search does not work on a linked list.",
    "Compare array-based and linked list implementations operation by operation.",
  ],
  concepts: [
    {
      title: "Same ADT, new implementation",
      body: `The interface from Lesson 6 stays **exactly the same**: \`put_item\`, \`get_item → (item, found)\`, \`delete_item\`, \`make_empty\`, \`is_full\`, \`get_length\`, \`reset_list\`, \`get_next_item\`.

Only the **private data** changes:

| Array version | Linked version |
| --- | --- |
| \`_info = [None] * max_items\` | \`list_data\`: reference to the first NodeType |
| \`_length\` | \`_length\` |
| \`_current_pos\` (an index) | \`_current_pos\` (a node reference) |

\`list_data\` is **Dale's name for the head pointer**. Read it as "head".`,
      callout: { tone: "info", text: "Client code written for the array-based list runs unchanged on the linked one. That is information hiding at work." },
    },
    {
      title: "Unsorted linked list",
      body: `Order doesn't matter, so **put_item inserts at the front**: O(1), with no traversal and no shifting.

| Operation | Cost | How |
| --- | --- | --- |
| put_item | O(1) | \`list_data = NodeType(item, list_data)\` |
| get_item | O(n) | walk until found or \`None\` |
| delete_item | O(n) | find the node **and its predecessor**, then bypass it |
| is_full | O(1) | only when memory runs out (always False here) |`,
      code: `def put_item(self, item):
    self.list_data = NodeType(item, self.list_data)
    self._length += 1

def get_item(self, item):
    location = self.list_data
    while location is not None:
        if location.info == item:
            return location.info, True
        location = location.next
    return item, False`,
      lang: "python",
    },
    {
      title: "Why we need pred_loc",
      body: `To unlink or insert before \`location\`, we must change the \`next\` of the node **before** it. A singly linked node can't look backwards, so we walk with **two pointers**:

- \`location\` → the node being examined
- \`pred_loc\` → the node just before it (\`None\` while \`location\` is the first node)

Both advance together: \`pred_loc = location\`, then \`location = location.next\`.`,
      code: `pred_loc = None
location = self.list_data
while location is not None and location.info < item:
    pred_loc = location
    location = location.next
# now: pred_loc.info < item <= location.info`,
      lang: "python",
    },
    {
      title: "SortedType.put_item: the four cases",
      body: `After the dual-pointer search stops:

| Case | pred_loc | location | Rewiring |
| --- | --- | --- | --- |
| Empty list | None | None | \`list_data = new\` |
| New smallest (front) | None | first node | \`new.next = list_data; list_data = new\` |
| Middle | node | node | \`new.next = location; pred_loc.next = new\` |
| New largest (end) | last node | None | \`new.next = None; pred_loc.next = new\` |

Only **two branches** are needed: \`pred_loc is None\` (front or empty) vs. everything else.`,
      code: `def put_item(self, item):
    pred_loc, location = None, self.list_data
    more_to_search = location is not None
    while more_to_search:
        if location.info <= item:        # keep looking
            pred_loc = location
            location = location.next
            more_to_search = location is not None
        else:
            more_to_search = False
    new_node = NodeType(item, location)  # new.next = location
    if pred_loc is None:
        self.list_data = new_node        # insert at front
    else:
        pred_loc.next = new_node         # insert after pred_loc
    self._length += 1`,
      lang: "python",
    },
    {
      title: "SortedType.delete_item",
      body: `Search with the same two pointers. In a **sorted** list we can stop early: once \`location.info > item\`, the item isn't there.

- **Deleting the head** (\`pred_loc is None\`): \`list_data = location.next\`
- **Otherwise:** \`pred_loc.next = location.next\` (bypass the node)

The bypassed node has no references left, so Python's garbage collector frees it. This replaces C++'s \`delete tempLocation;\`.`,
      code: `def delete_item(self, item):
    pred_loc, location = None, self.list_data
    while location is not None and location.info < item:
        pred_loc, location = location, location.next
    if location is None or location.info != item:
        return False                      # early termination: not present
    if pred_loc is None:
        self.list_data = location.next    # deleting the first node
    else:
        pred_loc.next = location.next
    self._length -= 1
    return True`,
      lang: "python",
    },
    {
      title: "Iterator on nodes",
      body: `\`_current_pos\` now holds a **node reference**, not an index:

- \`reset_list()\` → \`_current_pos = None\`
- \`get_next_item()\` → move to \`list_data\` if \`_current_pos\` is None, else to \`_current_pos.next\`, and return its \`info\`

Each step is O(1), so a full traversal is O(n). That matches the array version.`,
      code: `def get_next_item(self):
    if self._current_pos is None:
        self._current_pos = self.list_data
    else:
        self._current_pos = self._current_pos.next
    if self._current_pos is None:
        raise IndexError("no more items")
    return self._current_pos.info`,
      lang: "python",
    },
    {
      title: "No binary search on a linked list",
      body: `Binary search needs to jump to the **middle** element in O(1). A linked list only gives you \`list_data\`. Reaching the middle means following \`next\` n/2 times.

- Finding each "mid" costs O(n), so binary search on nodes costs O(n) or worse. It never beats the scan.
- The best we can do is **early termination**: stop as soon as \`location.info > item\`. On average that halves the work for *unsuccessful* searches, but it is **still O(n)**.

(Lesson 12's binary search **tree** links nodes so that every step *does* halve the search.)`,
    },
    {
      title: "Array vs. linked sorted list",
      body: `| Operation | Sorted array (L6) | Sorted linked (L7) |
| --- | --- | --- |
| get_item | **O(log n)** binary search | O(n) early termination |
| find insert/delete point | O(log n) | O(n) |
| make room / close gap | O(n) **shifts** | **O(1)** pointer rewiring |
| put_item overall | O(n) | O(n) |
| capacity | fixed (\`is_full\`) | grows until memory runs out |
| extra memory | unused slots | one \`next\` per item |

Both are O(n) overall for put/delete. The difference is **what** the O(n) does: moving data vs. walking pointers.`,
    },
    {
      title: "Common linked-list ADT bugs",
      body: `- Not handling \`pred_loc is None\`, which crashes with \`'NoneType' object has no attribute 'next'\` when inserting the smallest item.
- Wrong rewiring order: \`pred_loc.next = new\` **before** \`new.next = pred_loc.next\` makes the node point to itself.
- Comparing \`location.info\` after \`location\` became \`None\`. Put the \`location is not None\` check **first**, so the \`and\` short-circuits.
- Forgetting \`_length += 1 / -= 1\`.
- Deleting with only one pointer, then discovering you need the predecessor.`,
      callout: { tone: "tip", text: "Draw the four cases (empty, front, middle, end) on paper and test each one. Most lab failures are the front case." },
    },
  ],
  visualizer: "dual-pointer",
  visualizerIntro:
    "Step through a sorted insert or delete on a singly linked list. Watch `pred_loc` trail one node behind `location` until the search stops, then see exactly which `next` reference is rewired.",
  demo: {
    title: "Tracing pred_loc and location",
    intro: "This sorted linked list prints both pointers on every step of the search. Run it and watch the front, middle and end cases.",
    starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class SortedType:
    def __init__(self):
        self.list_data = None      # Dale's name for the head pointer
        self._length = 0

    def put_item(self, item, verbose=True):
        pred_loc, location = None, self.list_data
        while location is not None and location.info <= item:
            if verbose:
                print(f"   pred_loc={pred_loc.info if pred_loc else None}, location={location.info} -> advance")
            pred_loc, location = location, location.next
        new_node = NodeType(item, location)
        if pred_loc is None:
            self.list_data = new_node
            case = "front"
        else:
            pred_loc.next = new_node
            case = "end" if location is None else "middle"
        self._length += 1
        print(f"put {item}: inserted at {case} -> {self}")

    def __str__(self):
        parts, p = [], self.list_data
        while p is not None:
            parts.append(str(p.info))
            p = p.next
        return " -> ".join(parts + ["None"])


gpa = SortedType()
for g in [3.1, 2.4, 3.8, 3.5]:
    gpa.put_item(g)
`,
    activity: [
      "Run the code. Which insert was the **front** case, and what was `pred_loc` when the search stopped?",
      "Insert 4.0 and then 1.9. Count how many times each search advanced.",
      "Delete the `if pred_loc is None:` branch so the code always runs `pred_loc.next = new_node`. Insert 1.0. Read the error message out loud: which case broke?",
      "Pair discussion: the array version from Lesson 6 found the spot in O(log n). Why can't this version? What does it do *better* than the array once the spot is found?",
    ],
  },
  check: {
    question: "In SortedType.put_item, the search loop ends with `pred_loc is None` and `location` referring to the first node. Where does the new item go?",
    options: [
      "After the first node",
      "At the end of the list",
      "At the front: `new.next = list_data`, then `list_data = new`",
      "Nowhere: this means the item is a duplicate",
    ],
    answer: 2,
    explanation:
      "`pred_loc is None` means the loop never advanced: the new item is smaller than the first item (or the list is empty). It becomes the new first node, so `list_data` must change.",
  },
  labs: [
    {
      id: "ds-07-lab1",
      filename: "sorted_linked_list.py",
      title: "SortedType on Linked Nodes (pred_loc / location)",
      scenario: `The graduate office keeps a **sorted list of thesis defense dates** (as ints like \`20270512\`). Defenses are added and cancelled all semester, and the number varies wildly. Implement Dale's **SortedType** on linked nodes.

Use the dual-pointer search everywhere. \`get_item\` uses **early termination** and records how many nodes it examined in \`self.last_comparisons\`.`,
      tasks: [
        "`put_item(item)`: dual-pointer search; insert **after** equal items; handle empty, front, middle and end.",
        "`delete_item(item)`: delete the first matching node; handle head, middle and tail; stop early once `location.info > item`; return True/False.",
        "`get_item(item)`: return `(stored, True)` or `(item, False)` with early termination. Set `last_comparisons` = number of nodes examined.",
        "`get_length()`, `make_empty()`, and `is_full()` (always False for a linked list in Python).",
        "Iterator `reset_list()` / `get_next_item()` using a node reference; raise `IndexError` past the end.",
        "`to_list()` returns the values in order (for testing).",
      ],
      starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class SortedType:
    def __init__(self):
        self.list_data = None      # head pointer (Dale's name)
        self._length = 0
        self._current_pos = None
        self.last_comparisons = 0

    def is_full(self):
        pass

    def get_length(self):
        pass

    def make_empty(self):
        pass

    def put_item(self, item):
        pred_loc, location = None, self.list_data
        # TODO: dual-pointer search, then handle pred_loc is None
        pass

    def delete_item(self, item):
        pass

    def get_item(self, item):
        pass

    def reset_list(self):
        pass

    def get_next_item(self):
        pass

    def to_list(self):
        pass


dates = SortedType()
for d in [20270512, 20270420, 20270601]:
    dates.put_item(d)
print(dates.to_list())
`,
      tests: `s = SortedType()
check("new list empty", lambda: s.get_length() == 0 and s.list_data is None and s.to_list() == [])
s.put_item(30)
check("insert into empty list", lambda: s.to_list(), [30])
s.put_item(10)
check("insert new smallest at front updates list_data", lambda: (s.to_list(), s.list_data.info), ([10, 30], 10))
s.put_item(50)
check("insert new largest at end", lambda: s.to_list(), [10, 30, 50])
s.put_item(20); s.put_item(40)
check("insert in the middle", lambda: s.to_list(), [10, 20, 30, 40, 50])
check("length tracked", lambda: s.get_length(), 5)
check("get_item found", lambda: s.get_item(40), (40, True))
check("found 40 after examining 4 nodes", lambda: s.last_comparisons, 4)
check("get_item missing", lambda: s.get_item(25), (25, False))
check("early termination stops at 30 (3 nodes)", lambda: s.last_comparisons, 3)
check("get_item larger than all examines every node", lambda: (s.get_item(99)[1], s.last_comparisons), (False, 5))
check("delete head", lambda: (s.delete_item(10), s.list_data.info), (True, 20))
check("delete tail", lambda: (s.delete_item(50), s.to_list()), (True, [20, 30, 40]))
check("tail node's next is None after deleting tail", lambda: s.list_data.next.next.next is None)
check("delete middle", lambda: (s.delete_item(30), s.to_list()), (True, [20, 40]))
check("delete missing returns False", lambda: s.delete_item(25), False)
check("delete larger than all returns False", lambda: s.delete_item(99), False)
check("length after deletes", lambda: s.get_length(), 2)
s.delete_item(20); s.delete_item(40)
check("delete until empty", lambda: s.list_data is None and s.get_length() == 0)
check("delete from empty returns False", lambda: s.delete_item(1), False)

d = SortedType()
d.put_item(5); d.put_item(5); d.put_item(1)
check("duplicates kept in order", lambda: d.to_list(), [1, 5, 5])
check("is_full always False", lambda: d.is_full(), False)
d.reset_list()
check("iterator visits in order", lambda: [d.get_next_item() for _ in range(3)], [1, 5, 5])
check_raises("iterator past end raises", lambda: d.get_next_item(), IndexError)
d.make_empty()
check("make_empty", lambda: d.list_data is None and d.get_length() == 0)
`,
      solutionCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class SortedType:
    def __init__(self):
        self.list_data = None
        self._length = 0
        self._current_pos = None
        self.last_comparisons = 0

    def is_full(self):
        return False

    def get_length(self):
        return self._length

    def make_empty(self):
        self.list_data = None
        self._length = 0
        self._current_pos = None

    def put_item(self, item):
        pred_loc, location = None, self.list_data
        more_to_search = location is not None
        while more_to_search:
            if location.info <= item:
                pred_loc = location
                location = location.next
                more_to_search = location is not None
            else:
                more_to_search = False
        new_node = NodeType(item, location)
        if pred_loc is None:
            self.list_data = new_node
        else:
            pred_loc.next = new_node
        self._length += 1

    def delete_item(self, item):
        pred_loc, location = None, self.list_data
        while location is not None and location.info < item:
            pred_loc = location
            location = location.next
        if location is None or location.info != item:
            return False
        if pred_loc is None:
            self.list_data = location.next
        else:
            pred_loc.next = location.next
        self._length -= 1
        return True

    def get_item(self, item):
        self.last_comparisons = 0
        location = self.list_data
        while location is not None:
            self.last_comparisons += 1
            if location.info == item:
                return location.info, True
            if location.info > item:
                break
            location = location.next
        return item, False

    def reset_list(self):
        self._current_pos = None

    def get_next_item(self):
        if self._current_pos is None:
            self._current_pos = self.list_data
        else:
            self._current_pos = self._current_pos.next
        if self._current_pos is None:
            raise IndexError("no more items")
        return self._current_pos.info

    def to_list(self):
        out = []
        p = self.list_data
        while p is not None:
            out.append(p.info)
            p = p.next
        return out


dates = SortedType()
for d in [20270512, 20270420, 20270601]:
    dates.put_item(d)
print(dates.to_list())
`,
      forbidden: [
        { pattern: "[None] *", message: "This is the linked version: store items in NodeType objects, not a fixed array." },
        { pattern: ".insert(", message: "Insert by rewiring `pred_loc.next`, not with `list.insert`." },
        { pattern: ".sort(", message: "Keep the chain sorted on every insert. Never sort afterwards." },
        { pattern: "sorted(", message: "Keep the chain sorted on every insert. Never call `sorted`." },
        { pattern: ".index(", message: "Walk the nodes yourself instead of `list.index`." },
        { pattern: "bisect", message: "Binary search doesn't apply to linked nodes. Use the dual-pointer walk." },
      ],
    },
    {
      id: "ds-07-lab2",
      filename: "sorted_chain_ops.py",
      title: "Merging & Intersecting Sorted Section Rosters",
      scenario: `Each course section stores its students as a **sorted chain of nodes** (student IDs, ascending). The advising office needs four operations on raw chains, written from scratch:

- **merge** two sections into one sorted chain for the final-exam hall
- **intersection**: students enrolled in *both* CS240 and CS310
- **remove_duplicates** after a registration glitch double-enrolled some students
- **insert_in_order**: a late add, inserted with the \`pred_loc\` / \`location\` pattern

\`from_list\` and \`to_list\` helpers are provided. Using a **dummy header node** (Lesson 5) makes merge and intersection much simpler.`,
      tasks: [
        "`merge(a, b)`: return a **new** sorted chain of all values from both chains (keep duplicates). Do not modify or reuse the input nodes.",
        "`intersection(a, b)`: return a **new** sorted chain of the values that appear in both chains, each value only once. Walk both chains together in O(n + m).",
        "`remove_duplicates(head)`: remove repeated values from a sorted chain **in place** and return the head.",
        "`insert_in_order(head, value)`: insert `value` with `pred_loc` / `location` (after equal values) and return the (possibly new) head.",
        "No Python `set`, `dict`, `sort` or `sorted`: everything is pointer walking.",
      ],
      starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


def from_list(values):
    head = None
    for v in reversed(values):
        head = NodeType(v, head)
    return head


def to_list(head):
    out = []
    while head is not None:
        out.append(head.info)
        head = head.next
    return out


def merge(a, b):
    # tip: dummy = NodeType(None); tail = dummy
    pass


def intersection(a, b):
    pass


def remove_duplicates(head):
    pass


def insert_in_order(head, value):
    pass


cs240 = from_list([101, 105, 110])
cs310 = from_list([102, 105, 120])
print(to_list(merge(cs240, cs310)))
print(to_list(intersection(cs240, cs310)))
`,
      tests: `a = from_list([101, 105, 110])
b = from_list([102, 105, 120])
m = merge(a, b)
check("merge two sorted chains", lambda: to_list(m), [101, 102, 105, 105, 110, 120])
check("merge leaves inputs unchanged", lambda: (to_list(a), to_list(b)), ([101, 105, 110], [102, 105, 120]))
check("merge builds new nodes", lambda: m is not a and m is not b)
check("merge with one empty chain copies the other", lambda: to_list(merge(None, from_list([3, 4]))), [3, 4])
check("merge two empty chains", lambda: merge(None, None) is None)
x = from_list([101, 105, 105, 110, 130])
y = from_list([100, 105, 110, 110, 140])
check("intersection without duplicates", lambda: to_list(intersection(x, y)), [105, 110])
check("intersection leaves inputs unchanged", lambda: to_list(x), [101, 105, 105, 110, 130])
check("intersection with empty chain", lambda: intersection(x, None) is None)
check("intersection with no common values", lambda: intersection(from_list([1, 3]), from_list([2, 4])) is None)
h = from_list([1, 1, 2, 3, 3, 3])
r = remove_duplicates(h)
check("remove_duplicates in place", lambda: (to_list(r), r is h), ([1, 2, 3], True))
check("remove_duplicates on empty", lambda: remove_duplicates(None) is None)
check("remove_duplicates all same", lambda: to_list(remove_duplicates(from_list([7, 7, 7]))), [7])
head = insert_in_order(None, 5)
check("insert_in_order into empty", lambda: to_list(head), [5])
head = insert_in_order(from_list([2, 4]), 1)
check("insert_in_order new head", lambda: to_list(head), [1, 2, 4])
head = insert_in_order(head, 3)
check("insert_in_order middle", lambda: to_list(head), [1, 2, 3, 4])
head = insert_in_order(head, 9)
check("insert_in_order end", lambda: to_list(head), [1, 2, 3, 4, 9])
`,
      solutionCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


def from_list(values):
    head = None
    for v in reversed(values):
        head = NodeType(v, head)
    return head


def to_list(head):
    out = []
    while head is not None:
        out.append(head.info)
        head = head.next
    return out


def merge(a, b):
    dummy = NodeType(None)          # header node: no front special case
    tail = dummy
    while a is not None and b is not None:
        if a.info <= b.info:
            tail.next = NodeType(a.info)
            a = a.next
        else:
            tail.next = NodeType(b.info)
            b = b.next
        tail = tail.next
    rest = a if a is not None else b
    while rest is not None:
        tail.next = NodeType(rest.info)
        tail = tail.next
        rest = rest.next
    return dummy.next


def intersection(a, b):
    dummy = NodeType(None)
    tail = dummy
    while a is not None and b is not None:
        if a.info < b.info:
            a = a.next
        elif b.info < a.info:
            b = b.next
        else:
            if tail is dummy or tail.info != a.info:
                tail.next = NodeType(a.info)
                tail = tail.next
            a = a.next
            b = b.next
    return dummy.next


def remove_duplicates(head):
    location = head
    while location is not None and location.next is not None:
        if location.next.info == location.info:
            location.next = location.next.next   # bypass the duplicate
        else:
            location = location.next
    return head


def insert_in_order(head, value):
    pred_loc, location = None, head
    while location is not None and location.info <= value:
        pred_loc = location
        location = location.next
    new_node = NodeType(value, location)
    if pred_loc is None:
        return new_node
    pred_loc.next = new_node
    return head


cs240 = from_list([101, 105, 110])
cs310 = from_list([102, 105, 120])
print(to_list(merge(cs240, cs310)))
print(to_list(intersection(cs240, cs310)))
`,
      forbidden: [
        { pattern: "set(", message: "No Python sets: walk both sorted chains together with two pointers." },
        { pattern: "dict(", message: "No dictionaries: the chains are sorted, so pointer walking is enough." },
        { pattern: ".sort(", message: "No sorting: merge by comparing the front nodes of both chains." },
        { pattern: "sorted(", message: "No sorting: merge by comparing the front nodes of both chains." },
        { pattern: "[None] *", message: "Work with nodes, not arrays." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "After the search loop in SortedType.put_item, `pred_loc is None` and `location is None`. What does this mean?",
      options: [
        "The item is larger than every item in the list",
        "The list is empty, so the new node becomes `list_data`",
        "The item is a duplicate of the first item",
        "The search failed and the item must be rejected",
      ],
      answer: 1,
      explanation:
        "`location is None` with `pred_loc is None` means the loop never examined a node, so the list was empty. The new node becomes the only node: `list_data = new_node`.",
    },
    {
      kind: "mcq",
      prompt: "Which code correctly links `new_node` between `pred_loc` and the node after it?",
      code: `# (A)
new_node.next = pred_loc.next
pred_loc.next = new_node
# (B)
pred_loc.next = new_node
new_node.next = pred_loc.next
# (C)
pred_loc.next = new_node
# (D)
new_node.next = pred_loc
pred_loc.next = new_node`,
      options: ["(A)", "(B)", "(C)", "(D)"],
      answer: 0,
      explanation:
        "(A) first points the new node at the rest of the chain, then hooks it in. (B) overwrites `pred_loc.next` first, so `new_node.next = pred_loc.next` makes the node point to **itself** and the rest of the list is lost. (C) also loses the rest. (D) creates a cycle.",
    },
    {
      kind: "mcq",
      prompt: "What is the worst-case cost of `get_item` on a **sorted singly linked list** of n items, with early termination?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 2,
      explanation:
        "Early termination helps unsuccessful searches on average, but searching for the largest item (or something larger) still visits every node. Binary search is impossible without O(1) access to the middle.",
    },
    {
      kind: "mcq",
      prompt:
        "A clinic's appointment list (sorted by time) grows from 10 to 5,000 entries during flu season. Staff constantly add and cancel appointments while scanning forward from the start of the day. Which implementation fits best?",
      options: [
        "Sorted array list: binary search makes it strictly faster",
        "Sorted linked list: O(1) rewiring and no fixed capacity",
        "Unsorted array list: inserts are O(1)",
        "Unsorted linked list: the times don't need to be in order",
      ],
      answer: 1,
      explanation:
        "The size is unpredictable and the workload is insert/delete-heavy while scanning in order. A linked list never fills up and avoids shifting thousands of entries. Unsorted options break the in-order scanning the staff rely on.",
    },
    {
      kind: "tf",
      prompt: "Early termination makes searching a sorted linked list O(log n).",
      answer: false,
      explanation:
        "Early termination only stops a failed search sooner, roughly halving the average work. It is still a linear walk, so the cost stays O(n). O(log n) needs random access (sorted array) or a balanced tree.",
    },
    {
      kind: "short",
      prompt:
        "A student says: \"My linked list is sorted, so I'll use binary search in `get_item` to make it O(log n).\" Explain why this does not work, and say what you would use instead if fast searching really matters.",
      modelAnswer: `Binary search relies on **O(1) random access** to the middle element of the current range. A singly linked list only gives direct access to \`list_data\` (the head). Reaching the middle node means following \`next\` about n/2 times, then n/4 for the next middle, and so on. That totals **O(n) pointer moves** (n/2 + n/4 + … ≈ n), plus the O(log n) comparisons. It is no faster than a sequential scan and much more complicated.

On a sorted linked list the right technique is a sequential search with **early termination** (stop when \`location.info > item\`), which is still O(n). If fast searching truly matters, use a **sorted array** (binary search, O(log n), but O(n) shifting on insert/delete) or a **binary search tree** (Lesson 12: O(log n) when balanced, with linked insert/delete).`,
      rubric: [
        "Binary search needs O(1) access to the middle element",
        "Linked list must walk n/2, n/4, … nodes → O(n) total",
        "Correct technique on linked list: sequential search with early termination",
        "Alternative: sorted array or BST for O(log n) search",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It performs sorted inserts with the dual-pointer search.",
      code: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

list_data = None
for item in [40, 10, 30, 50, 20]:
    pred_loc, location = None, list_data
    steps = 0
    while location is not None and location.info < item:
        pred_loc, location = location, location.next
        steps += 1
    node = NodeType(item, location)
    if pred_loc is None:
        list_data = node
    else:
        pred_loc.next = node
    print(item, "after", steps, "moves")

p = list_data
out = []
while p is not None:
    out.append(p.info)
    p = p.next
print(out)`,
      answer: `40 after 0 moves
10 after 0 moves
30 after 1 moves
50 after 3 moves
20 after 1 moves
[10, 20, 30, 40, 50]`,
      explanation:
        "40 goes into an empty list. 10 < 40, so it goes to the front with 0 moves. 30 passes 10 (1 move). 50 passes 10, 30, 40 (3 moves, end case). 20 passes 10 and stops at 30 (1 move).",
    },
    {
      kind: "bugfix",
      prompt:
        "This sorted linked list works for most inserts, but `put_item(1)` on the list `5 -> 9` crashes with `AttributeError: 'NoneType' object has no attribute 'next'`. What is the bug?",
      buggyCode: `def put_item(self, item):
    pred_loc, location = None, self.list_data
    while location is not None and location.info < item:
        pred_loc = location
        location = location.next
    new_node = NodeType(item)
    new_node.next = location
    pred_loc.next = new_node
    self._length += 1`,
      fixedCode: `def put_item(self, item):
    pred_loc, location = None, self.list_data
    while location is not None and location.info < item:
        pred_loc = location
        location = location.next
    new_node = NodeType(item)
    new_node.next = location
    if pred_loc is None:            # new smallest item, or empty list
        self.list_data = new_node
    else:
        pred_loc.next = new_node
    self._length += 1`,
      options: [
        "The loop condition should be `location.info > item`.",
        "The front case is missing: `pred_loc` can still be `None`.",
        "`new_node.next = location` should be `new_node.next = pred_loc`.",
        "`self._length += 1` must come before the loop.",
      ],
      answer: 1,
      explanation:
        "When 1 is smaller than every item, the loop never runs and `pred_loc` stays `None`. The new node must become the head: `list_data = new_node`. The same branch also fixes inserting into an empty list.",
    },
  ],
  leetcode: [707, 125],
};

export default lesson;
