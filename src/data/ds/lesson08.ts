import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-08",
  number: 8,
  title: "Doubly Linked Lists & Lists Based on DLL",
  subtitle: "back/next pointers, exact rewiring order, sentinels, and an LRU-style recent-documents cache",
  chapter: "Ch. 6",
  weeks: "Week 10",
  clos: { official: ["CSLO2", "CSLO3", "CSLO4"], practiced: [] },
  objectives: [
    "Describe a doubly linked node (`info`, `back`, `next`) and the `list_data` / `tail` external pointers.",
    "Insert and delete in a doubly linked list, updating the **four** (insert) or **two** (delete) links in a safe order.",
    "Handle the edge cases: empty list, first node, last node, single node.",
    "Implement a sorted List ADT on a doubly linked list and traverse it in both directions.",
    "Compare singly vs. doubly linked lists and choose one for a given problem (e.g. an LRU cache).",
  ],
  concepts: [
    {
      title: "Why add a back pointer?",
      body: `A singly linked list can only move **forward**. That causes two recurring pains:

- To delete a node you need its **predecessor**, so you drag a \`pred_loc\` pointer along (Lesson 7).
- You cannot traverse from the end or step backwards (e.g. "previous page" in a browser).

A **doubly linked list (DLL)** gives every node a \`back\` pointer as well as \`next\`. Given a reference to any node, you can reach both neighbours in O(1).`,
      callout: { tone: "info", text: "Cost of the convenience: one extra reference per node, and more links to keep consistent on every update." },
    },
    {
      title: "Node anatomy & external pointers",
      body: `| Field | Points to | At the ends |
| --- | --- | --- |
| \`info\` | the stored item | n/a |
| \`next\` | the following node | last node: \`None\` |
| \`back\` | the preceding node | first node: \`None\` |

The list object keeps \`list_data\` (Dale's name for the **head**) and usually a \`tail\` pointer. **Invariant:** for every node \`n\` with a successor, \`n.next.back is n\`.`,
      code: `class NodeType:
    def __init__(self, info):
        self.info = info
        self.back = None    # previous node
        self.next = None    # following node

class DoublyLinkedList:
    def __init__(self):
        self.list_data = None   # head
        self.tail = None
        self.length = 0`,
      lang: "python",
    },
    {
      title: "Insert at the front / at the back",
      body: `**Front** (\`push_front\`):
1. \`new.next = list_data\`
2. if the list was empty: \`tail = new\`, else \`list_data.back = new\`
3. \`list_data = new\`

**Back** (\`push_back\`) is the mirror image using \`tail\` and \`back\`.

Both are O(1). The \`if empty\` branch is the classic edge case: forget it and \`tail\` stays \`None\`.`,
      code: `def push_back(self, item):
    new = NodeType(item)
    new.back = self.tail
    if self.tail is None:        # empty list
        self.list_data = new
    else:
        self.tail.next = new
    self.tail = new
    self.length += 1`,
      lang: "python",
    },
    {
      title: "Insert before `location`: the exact order",
      body: `To insert \`new\` **before** an interior node \`location\`, set four links:

1. \`new.back = location.back\`
2. \`new.next = location\`
3. \`location.back.next = new\`
4. \`location.back = new\` ← **must be last**

If you run step 4 before step 3, \`location.back\` already points at \`new\`, so step 3 becomes \`new.next = new\`, a self-loop, and the predecessor is lost.`,
      callout: { tone: "warn", text: "Rule of thumb: set the NEW node's links first (they break nothing), then rewire the old neighbours, changing `location.back` last." },
    },
    {
      title: "Delete `location`: two links, four cases",
      body: `Interior node (has both neighbours):
- \`location.back.next = location.next\`
- \`location.next.back = location.back\`

| Case | Extra work |
| --- | --- |
| Only node | \`list_data = tail = None\` |
| First node | \`list_data = location.next\`; new head's \`back = None\` |
| Last node | \`tail = location.back\`; new tail's \`next = None\` |
| Interior | the two lines above |

Forgetting the second line leaves the successor's \`back\` pointing at a **deleted** node: forward traversal looks fine, backward traversal is corrupted.`,
    },
    {
      title: "Sorted List ADT on a DLL",
      body: `Dale's sorted list on a DLL keeps items in ascending order:

- **find_item(item):** walk from \`list_data\` until \`location.info >= item\`, stopping early on a sorted list. No \`pred_loc\` needed: the predecessor is \`location.back\`.
- **put_item:** find the first node with \`info > item\` and insert before it (or append at the tail).
- **delete_item:** find the node, then apply the four-case delete.
- **Reverse iteration:** walk from \`tail\` following \`back\`, e.g. print in descending order.`,
      code: `def find_location(self, item):
    location = self.list_data
    while location is not None and location.info < item:
        location = location.next
    return location   # first node with info >= item, or None`,
      lang: "python",
    },
    {
      title: "Header & trailer (sentinel) nodes",
      body: `A **header** node before the first item and a **trailer** node after the last item never hold real data. With them:

- every real node has a non-\`None\` \`back\` **and** \`next\`
- insert/delete always use the interior-node code: **no special cases**
- an empty list is \`header.next is trailer\`

Header/trailer nodes can store sentinel keys (e.g. -∞ / +∞) so a sorted search always stops.`,
      code: `header, trailer = NodeType(None), NodeType(None)
header.next = trailer
trailer.back = header
# insert before trailer == append, no 'if empty' needed`,
      lang: "python",
    },
    {
      title: "Singly vs. doubly linked: costs",
      body: `| Operation | Singly (head only) | Singly (head + tail) | Doubly (head + tail) |
| --- | --- | --- | --- |
| Insert at front | O(1) | O(1) | O(1) |
| Insert at back | O(n) | O(1) | O(1) |
| Delete first | O(1) | O(1) | O(1) |
| Delete last | O(n) | O(n) | **O(1)** |
| Delete a node, given a reference to it | O(n) | O(n) | **O(1)** |
| Traverse backwards | O(n) extra space / recursion | same | **O(n), native** |
| Memory per node | 1 link | 1 link | **2 links** |`,
    },
    {
      title: "Pointer-bug checklist",
      body: `Before you run DLL code, check that:

1. Every insert sets **4** links (2 on the new node, 1 on each neighbour).
2. Every delete sets **2** links, plus \`list_data\`/\`tail\` when at an end.
3. Empty list and single node cases are handled.
4. \`length\` is updated.
5. A \`verify_links()\` helper passes: forward and backward walks visit the same nodes in mirror order.

Draw boxes and arrows on paper for one interior case and both end cases.`,
      callout: { tone: "tip", text: "Writing a `verify_links()` helper once saves hours of debugging later." },
    },
  ],
  visualizer: "doubly-linked",
  visualizerIntro:
    "Insert and delete nodes and watch each back/next link change in order. Try deleting the first, last and an interior node, and use the step controls to pause between pointer updates.",
  demo: {
    title: "A sorted doubly linked list, forward and backward",
    intro: "This is a minimal sorted DLL with put_item and delete_item. Run it, then follow the activity steps.",
    starterCode: `class NodeType:
    def __init__(self, info):
        self.info = info
        self.back = None
        self.next = None


class SortedDLL:
    def __init__(self):
        self.list_data = None
        self.tail = None
        self.length = 0

    def put_item(self, item):
        new = NodeType(item)
        location = self.list_data
        while location is not None and location.info < item:
            location = location.next
        if location is None:                 # append at the tail
            new.back = self.tail
            if self.tail is None:
                self.list_data = new
            else:
                self.tail.next = new
            self.tail = new
        else:                                # insert before location
            new.back = location.back
            new.next = location
            if location.back is None:
                self.list_data = new
            else:
                location.back.next = new
            location.back = new
        self.length += 1

    def delete_item(self, item):
        location = self.list_data
        while location is not None and location.info != item:
            location = location.next
        if location is None:
            return False
        if location.back is None:
            self.list_data = location.next
        else:
            location.back.next = location.next
        if location.next is None:
            self.tail = location.back
        else:
            location.next.back = location.back
        self.length -= 1
        return True

    def forward(self):
        out, p = [], self.list_data
        while p is not None:
            out.append(p.info)
            p = p.next
        return out

    def backward(self):
        out, p = [], self.tail
        while p is not None:
            out.append(p.info)
            p = p.back
        return out


lst = SortedDLL()
for x in [40, 10, 30, 50, 20]:
    lst.put_item(x)
print("forward :", lst.forward())
print("backward:", lst.backward())
lst.delete_item(30)      # interior
lst.delete_item(10)      # first
lst.delete_item(50)      # last
print("after deletes:", lst.forward(), "| backward:", lst.backward(), "| length:", lst.length)
`,
    activity: [
      "Run the code. Check that **backward** is exactly the reverse of **forward** after every operation.",
      "In `delete_item`, comment out the line `location.next.back = location.back` and run again. Which output breaks, forward or backward? Why does only one direction break?",
      "In `put_item`, swap the order of `location.back.next = new` and `location.back = new`. Predict what happens before you run it.",
      "Add a method `print_descending()` that walks from `tail` using `back`. What is its Big-O, and what would it cost on a singly linked list?",
    ],
  },
  check: {
    question:
      "You are inserting `new` before an interior node `location`. You have already set `new.back = location.back` and `new.next = location`. Which assignment must come **last**?",
    options: [
      "location.back.next = new",
      "location.back = new",
      "new.back.next = location",
      "location.next.back = new",
    ],
    answer: 1,
    explanation:
      "`location.back.next = new` still needs the OLD predecessor, reached through `location.back`. If you overwrite `location.back` first, that line writes `new.next = new` and the predecessor link is lost. (Writing `new.back.next = new` would also work, because new.back already holds the old predecessor.)",
  },
  labs: [
    {
      id: "ds-08-lab1",
      filename: "reverse_doubly_ll.py",
      title: "Reverse a Doubly Linked List In Place",
      scenario: `A document editor keeps its edit history in a doubly linked list. The "reverse history" feature must flip the list **in place**: no new nodes, no Python list tricks. Only rewire the existing \`back\`/\`next\` pointers and swap \`list_data\` with \`tail\`.

You also write \`verify_links()\`, a self-check that the forward and backward links agree. Instructors use the same kind of helper to grade pointer labs.`,
      tasks: [
        "`verify_links()`: return True only if (a) an empty list has `list_data` and `tail` both `None`, (b) `list_data.back` and `tail.next` are `None`, (c) for every node `n` with a successor, `n.next.back is n`, (d) the forward walk ends at `tail`, and (e) the number of nodes equals `self.length`.",
        "`reverse_in_place()`: for **every** node swap its `back` and `next` references, then swap `self.list_data` and `self.tail`.",
        "Reuse the existing nodes: after reversing, the node objects must be the same objects (identity), just in mirror order.",
        "Handle the empty list and the single-element list without errors.",
        "Use `to_list()` / `to_list_backward()` to check your work. Do **not** build a reversed Python list and rebuild the nodes.",
      ],
      starterCode: `class NodeType:
    def __init__(self, info):
        self.info = info
        self.back = None
        self.next = None


class ReversibleDoublyLinkedList:
    def __init__(self):
        self.list_data = None   # head
        self.tail = None
        self.length = 0

    def insert_back(self, item):
        new = NodeType(item)
        new.back = self.tail
        if self.tail is None:
            self.list_data = new
        else:
            self.tail.next = new
        self.tail = new
        self.length += 1

    def to_list(self):
        out, p = [], self.list_data
        while p is not None:
            out.append(p.info)
            p = p.next
        return out

    def to_list_backward(self):
        out, p = [], self.tail
        while p is not None:
            out.append(p.info)
            p = p.back
        return out

    def verify_links(self):
        # TODO: check head/tail ends, n.next.back is n, forward walk ends at tail, count == length
        pass

    def reverse_in_place(self):
        # TODO: swap back/next on every node, then swap list_data and tail
        pass


dll = ReversibleDoublyLinkedList()
for x in [10, 20, 30, 40, 50]:
    dll.insert_back(x)
dll.reverse_in_place()
print(dll.to_list(), dll.to_list_backward(), dll.verify_links())
`,
      tests: `def build(values):
    d = ReversibleDoublyLinkedList()
    for v in values:
        d.insert_back(v)
    return d

e = build([])
check("empty list verifies", lambda: e.verify_links())
e.reverse_in_place()
check("empty reverse keeps list empty", lambda: e.list_data is None and e.tail is None and e.to_list() == [])
check("empty list still verifies after reverse", lambda: e.verify_links())

s = build([7])
s.reverse_in_place()
check("single element unchanged", lambda: s.to_list(), [7])
check("single element head is tail", lambda: s.list_data is s.tail)
check("single element links verify", lambda: s.verify_links())

d = build([10, 20, 30, 40, 50])
check("5-element list verifies before reverse", lambda: d.verify_links())
original_nodes = []
p = d.list_data
while p is not None:
    original_nodes.append(p)
    p = p.next
d.reverse_in_place()
check("forward order reversed", lambda: d.to_list(), [50, 40, 30, 20, 10])
check("backward order reversed", lambda: d.to_list_backward(), [10, 20, 30, 40, 50])
check("list_data now holds 50", lambda: d.list_data.info, 50)
check("tail now holds 10", lambda: d.tail.info, 10)
check("new head has back None", lambda: d.list_data.back is None)
check("new tail has next None", lambda: d.tail.next is None)
check("verify_links passes after reverse", lambda: d.verify_links())
check("length unchanged", lambda: d.length, 5)

def same_nodes():
    p, seen = d.list_data, []
    while p is not None:
        seen.append(p)
        p = p.next
    return len(seen) == 5 and all(a is b for a, b in zip(seen, reversed(original_nodes)))
check("same node objects reused (no new nodes)", same_nodes)

d.reverse_in_place()
check("double reverse restores original", lambda: d.to_list(), [10, 20, 30, 40, 50])

broken = build([1, 2, 3])
broken.list_data.next.next.back = broken.list_data   # corrupt: 3.back should be 2
check("verify_links detects a bad back pointer", lambda: broken.verify_links(), False)
bad_len = build([1, 2, 3])
bad_len.length = 4
check("verify_links detects a wrong length", lambda: bad_len.verify_links(), False)
bad_tail = build([1, 2])
bad_tail.tail = bad_tail.list_data
check("verify_links detects a wrong tail", lambda: bad_tail.verify_links(), False)
`,
      solutionCode: `class NodeType:
    def __init__(self, info):
        self.info = info
        self.back = None
        self.next = None


class ReversibleDoublyLinkedList:
    def __init__(self):
        self.list_data = None   # head
        self.tail = None
        self.length = 0

    def insert_back(self, item):
        new = NodeType(item)
        new.back = self.tail
        if self.tail is None:
            self.list_data = new
        else:
            self.tail.next = new
        self.tail = new
        self.length += 1

    def to_list(self):
        out, p = [], self.list_data
        while p is not None:
            out.append(p.info)
            p = p.next
        return out

    def to_list_backward(self):
        out, p = [], self.tail
        while p is not None:
            out.append(p.info)
            p = p.back
        return out

    def verify_links(self):
        if self.list_data is None or self.tail is None:
            return self.list_data is None and self.tail is None and self.length == 0
        if self.list_data.back is not None or self.tail.next is not None:
            return False
        count = 0
        node = self.list_data
        last = None
        while node is not None:
            count += 1
            if count > self.length:          # also stops on a cycle
                return False
            if node.next is not None and node.next.back is not node:
                return False
            last = node
            node = node.next
        return last is self.tail and count == self.length

    def reverse_in_place(self):
        current = self.list_data
        while current is not None:
            current.back, current.next = current.next, current.back
            current = current.back           # 'back' now holds the old 'next'
        self.list_data, self.tail = self.tail, self.list_data


dll = ReversibleDoublyLinkedList()
for x in [10, 20, 30, 40, 50]:
    dll.insert_back(x)
dll.reverse_in_place()
print(dll.to_list(), dll.to_list_backward(), dll.verify_links())
`,
      forbidden: [
        { pattern: "[::-1]", message: "Don't reverse a Python list: rewire the node pointers in place." },
        { pattern: ".reverse(", message: "Don't use `list.reverse()`: swap each node's back/next instead." },
        { pattern: "reversed(", message: "Don't use `reversed()`: walk the nodes and swap their links." },
      ],
    },
    {
      id: "ds-08-lab2",
      filename: "recent_cache.py",
      title: "RecentCache: a Doubly Linked LRU-Style Cache",
      scenario: `The university portal shows a **"Recently opened documents"** panel holding at most \`capacity\` entries (default 4).

- Opening a document already in the panel (**hit**) moves it to the front.
- Opening a new document (**miss**) inserts it at the front. If the panel is full, the **least recently used** document at the tail is evicted first.

Implement it with a **doubly linked list**: \`list_data\` is the most recent document and \`tail\` is the least recent. With a node reference, moving a node to the front and evicting the tail are both O(1).

Trace to check: \`["DocA", "DocB", "DocC", "DocD", "DocB", "DocE"]\` → panel \`DocE, DocB, DocD, DocC\`, and \`DocA\` is evicted.`,
      tasks: [
        "`__init__(capacity=4)`: raise `ValueError` if capacity < 1; start with an empty DLL (`list_data`, `tail`, `length`) and an empty `evicted` history list.",
        "`_find(doc_name)`: sequential search through the nodes; return the node or `None`.",
        "`_unlink(node)`: remove a node from anywhere in the list (four cases: only / first / last / interior), clearing its own links.",
        "`_push_front(node)`: link a node in as the new `list_data` (handle the empty list).",
        "`access(doc_name)`: return `\"hit\"` or `\"miss\"`. On a hit, move the node to the front. On a miss, evict the tail if full (record its name in `self.evicted`), then push a new node to the front.",
        "`items()` (most recent first), `items_backward()` (least recent first), `size()`.",
      ],
      starterCode: `class CacheNode:
    def __init__(self, info):
        self.info = info
        self.back = None
        self.next = None


class RecentCache:
    def __init__(self, capacity=4):
        # TODO: validate capacity, create list_data, tail, length, evicted
        pass

    def _find(self, doc_name):
        pass

    def _unlink(self, node):
        # TODO: only node / first / last / interior
        pass

    def _push_front(self, node):
        pass

    def access(self, doc_name):
        # TODO: return "hit" or "miss"
        pass

    def items(self):
        pass

    def items_backward(self):
        pass

    def size(self):
        pass


cache = RecentCache(4)
for doc in ["DocA", "DocB", "DocC", "DocD", "DocB", "DocE"]:
    print(doc, cache.access(doc), cache.items())
print("evicted:", cache.evicted)
`,
      tests: `def links_ok(c):
    if c.list_data is None:
        return c.tail is None and c.length == 0
    if c.list_data.back is not None or c.tail.next is not None:
        return False
    n, count, last = c.list_data, 0, None
    while n is not None:
        count += 1
        if n.next is not None and n.next.back is not n:
            return False
        last, n = n, n.next
    return last is c.tail and count == c.length

check_raises("capacity 0 rejected", lambda: RecentCache(0), ValueError)
c = RecentCache()
check("default capacity is 4", lambda: c.capacity, 4)
check("starts empty", lambda: c.items() == [] and c.size() == 0)
trace = ["DocA", "DocB", "DocC", "DocD", "DocB", "DocE"]
results = [c.access(d) for d in trace]
check("hit/miss sequence", lambda: results, ["miss", "miss", "miss", "miss", "hit", "miss"])
check("panel order after trace", lambda: c.items(), ["DocE", "DocB", "DocD", "DocC"])
check("DocA evicted", lambda: c.evicted, ["DocA"])
check("backward order", lambda: c.items_backward(), ["DocC", "DocD", "DocB", "DocE"])
check("size capped at capacity", lambda: c.size(), 4)
check("links consistent after trace", lambda: links_ok(c))
check("accessing the tail moves it to front", lambda: (c.access("DocC"), c.items())[1], ["DocC", "DocE", "DocB", "DocD"])
check("accessing the head keeps the order", lambda: (c.access("DocC"), c.items())[1], ["DocC", "DocE", "DocB", "DocD"])
check("interior hit moves to front", lambda: (c.access("DocB"), c.items())[1], ["DocB", "DocC", "DocE", "DocD"])
check("links consistent after moves", lambda: links_ok(c))
c.access("DocF")
check("next eviction is the least recent", lambda: c.evicted, ["DocA", "DocD"])
one = RecentCache(1)
one.access("X"); one.access("Y")
check("capacity 1 keeps only newest", lambda: one.items(), ["Y"])
check("capacity 1 evicts X", lambda: one.evicted, ["X"])
check("capacity 1 links consistent", lambda: links_ok(one))
check("capacity 1 hit", lambda: one.access("Y"), "hit")
`,
      solutionCode: `class CacheNode:
    def __init__(self, info):
        self.info = info
        self.back = None
        self.next = None


class RecentCache:
    def __init__(self, capacity=4):
        if capacity < 1:
            raise ValueError("capacity must be at least 1")
        self.capacity = capacity
        self.list_data = None    # most recently used
        self.tail = None         # least recently used
        self.length = 0
        self.evicted = []

    def _find(self, doc_name):
        location = self.list_data
        while location is not None:
            if location.info == doc_name:
                return location
            location = location.next
        return None

    def _unlink(self, node):
        if node.back is None:            # first node
            self.list_data = node.next
        else:
            node.back.next = node.next
        if node.next is None:            # last node
            self.tail = node.back
        else:
            node.next.back = node.back
        node.back = None
        node.next = None
        self.length -= 1

    def _push_front(self, node):
        node.back = None
        node.next = self.list_data
        if self.list_data is None:       # empty list
            self.tail = node
        else:
            self.list_data.back = node
        self.list_data = node
        self.length += 1

    def access(self, doc_name):
        node = self._find(doc_name)
        if node is not None:
            if node is not self.list_data:
                self._unlink(node)
                self._push_front(node)
            return "hit"
        if self.length == self.capacity:
            victim = self.tail
            self._unlink(victim)
            self.evicted.append(victim.info)
        self._push_front(CacheNode(doc_name))
        return "miss"

    def items(self):
        out, p = [], self.list_data
        while p is not None:
            out.append(p.info)
            p = p.next
        return out

    def items_backward(self):
        out, p = [], self.tail
        while p is not None:
            out.append(p.info)
            p = p.back
        return out

    def size(self):
        return self.length


cache = RecentCache(4)
for doc in ["DocA", "DocB", "DocC", "DocD", "DocB", "DocE"]:
    print(doc, cache.access(doc), cache.items())
print("evicted:", cache.evicted)
`,
      forbidden: [
        { pattern: "OrderedDict", message: "Build the recency order yourself with a doubly linked list, not `OrderedDict`." },
        { pattern: "deque", message: "Use your own doubly linked nodes, not `collections.deque`." },
        { pattern: ".insert(", message: "Don't keep a Python list in order: relink nodes with `_unlink` / `_push_front`." },
        { pattern: ".pop(", message: "Evict by unlinking the tail node, not with `list.pop`." },
        { pattern: ".remove(", message: "Remove a node by rewiring its neighbours, not with `list.remove`." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which pair of assignments correctly unlinks an **interior** node `location` from a doubly linked list?",
      options: [
        "`location.back = location.next` and `location.next = location.back`",
        "`location.back.next = location.next` and `location.next.back = location.back`",
        "`location.next.next = location.back` and `location.back.back = location.next`",
        "`location.back.next = location` and `location.next.back = location`",
      ],
      answer: 1,
      explanation:
        "The predecessor's `next` must skip to the successor, and the successor's `back` must skip to the predecessor. Changing `location`'s own fields does not remove it from its neighbours' view.",
    },
    {
      kind: "mcq",
      prompt:
        "You already hold a reference to a node somewhere in the middle of a list. What is the cost of deleting that node in a **singly** linked list vs. a **doubly** linked list?",
      options: ["O(1) vs O(1)", "O(n) vs O(1)", "O(1) vs O(n)", "O(n) vs O(n)"],
      answer: 1,
      explanation:
        "The singly linked version must search from the head for the predecessor, which is O(n). The doubly linked version reaches the predecessor through `back` in O(1). (The 'copy the next node's data' trick from LeetCode 237 fails on the last node.)",
    },
    {
      kind: "mcq",
      prompt: "Inserting `new` before interior node `location`: which ordering is **correct**?",
      options: [
        "`location.back = new; location.back.next = new; new.back = location.back; new.next = location`",
        "`new.back = location.back; new.next = location; location.back.next = new; location.back = new`",
        "`new.next = location; location.back = new; new.back = location.back; new.back.next = new`",
        "`location.back.next = new; location.back = new; new.next = location.back; new.back = location`",
      ],
      answer: 1,
      explanation:
        "Set the new node's two links first. Then make the old predecessor point forward to `new`, and only then overwrite `location.back`. Any order that changes `location.back` early loses the predecessor.",
    },
    {
      kind: "mcq",
      prompt: "What is the main benefit of adding **header and trailer** (sentinel) nodes to a doubly linked list?",
      options: [
        "They halve the memory used per node.",
        "Insert and delete need no special end cases.",
        "They make searching O(log n).",
        "They allow the list to store duplicate keys.",
      ],
      answer: 1,
      explanation:
        "With sentinels, the first real node's `back` is the header and the last real node's `next` is the trailer, so the interior-node code works everywhere. Memory use actually grows by two nodes.",
    },
    {
      kind: "tf",
      prompt: "A doubly linked list uses more memory per node than a singly linked list that stores the same data.",
      answer: true,
      explanation:
        "Each DLL node stores an extra `back` reference. That extra space is the price of traversing in both directions and of deleting a known node without searching for its predecessor.",
    },
    {
      kind: "short",
      prompt:
        "Compare **singly** and **doubly** linked lists. Give two advantages of the doubly linked list, its main cost, and one application where you would choose each.",
      modelAnswer: `**Doubly linked advantages:** (1) O(1) deletion of a node when you already hold a reference to it, because the predecessor is \`node.back\`, so no \`pred_loc\` search is needed; (2) native backward traversal and O(1) removal at the tail when a \`tail\` pointer is kept.

**Cost:** one extra reference per node (more memory), and every insert/delete must update more links (4 on insert, 2 on delete), so there are more chances for pointer bugs.

**Choose doubly** for an LRU cache, browser back/forward history or a text-editor cursor list, where you move or remove arbitrary nodes and go both ways. **Choose singly** for a stack or simple queue, or for memory-tight forward-only processing, where the extra link buys nothing.`,
      rubric: [
        "O(1) delete given a node reference (predecessor via back)",
        "Backward traversal / O(1) delete at tail",
        "Extra memory: one more reference per node",
        "More link updates → more pointer-bug risk",
        "Concrete application for each (e.g. LRU cache vs. linked stack)",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It deletes an interior node and then inserts a node before `D`.",
      code: `class Node:
    def __init__(self, info):
        self.info = info
        self.back = None
        self.next = None

nodes = [Node(x) for x in "ABCD"]
for i in range(3):
    nodes[i].next = nodes[i + 1]
    nodes[i + 1].back = nodes[i]
head, tail = nodes[0], nodes[3]

# delete B (interior)
b = nodes[1]
b.back.next = b.next
b.next.back = b.back

# insert X before D
x = Node("X")
d = nodes[3]
x.back = d.back
x.next = d
d.back.next = x
d.back = x

p, out = head, []
while p is not None:
    out.append(p.info)
    p = p.next
print("->".join(out))
p, out = tail, []
while p is not None:
    out.append(p.info)
    p = p.back
print("<-".join(out))
print(x.back.info, x.next.info)`,
      answer: `A->C->X->D
D<-X<-C<-A
C D`,
      explanation:
        "Deleting B links A↔C. Inserting X before D sets X.back = C and X.next = D, then C.next = X and D.back = X. Both walks agree, so the links are consistent.",
    },
    {
      kind: "bugfix",
      prompt:
        "`delete_interior` should remove a node that has both neighbours. Forward traversal still looks right afterwards, but `print_backward()` shows the deleted value. What is the bug?",
      buggyCode: `def delete_interior(location):
    """location has both a back and a next neighbour."""
    location.back.next = location.next
    location.back = None
    location.next = None`,
      fixedCode: `def delete_interior(location):
    """location has both a back and a next neighbour."""
    location.back.next = location.next
    location.next.back = location.back   # successor must skip back over location
    location.back = None
    location.next = None`,
      options: [
        "`location.back.next` should be set to `location`, not `location.next`.",
        "The successor's `back` link still points at the deleted node.",
        "Setting `location.back = None` must happen before `location.back.next` is changed.",
        "The function must return the deleted node or Python will keep it in the list.",
      ],
      answer: 1,
      explanation:
        "Unlinking an interior node needs **two** neighbour updates. Only the forward link was fixed. The successor's `back` still points at the deleted node, so walking from the tail visits it.",
    },
  ],
  leetcode: [1472, 146],
};

export default lesson;
