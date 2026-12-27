import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-04",
  number: 4,
  title: "Singly Linked Lists: Fundamentals & Operations",
  subtitle: "Nodes and references, traversal, insertion at the front, middle and end, deletion, and the pointer-order rules that keep the list intact",
  chapter: "Ch. 4",
  weeks: "Week 4",
  clos: { official: ["CSLO1", "CSLO3"], practiced: ["CSLO2"] },
  objectives: [
    "Describe a singly linked list as a chain of `NodeType(info, next)` objects reached from `head` and ending at `None`.",
    "Write the standard **traversal loop** and use it for length, search and printing.",
    "Insert at the **front**, at a **position** and at the **end**, updating references in a safe order.",
    "Delete by value using a **predecessor** reference, including the head and not-found cases.",
    "Compare linked lists with arrays by Big-O and memory, and choose the right one for a problem.",
  ],
  concepts: [
    {
      title: "Why link nodes instead of using an array?",
      body: `An array keeps its items in **one contiguous block**:
- Inserting or deleting in the middle means **shifting** every later element: O(n).
- Its capacity is fixed, or growing it means copying everything.

A **linked list** stores each item in its own **node**, and each node knows where the next one is:
- Nodes can live anywhere in memory.
- Inserting or deleting is just **rewiring references**: O(1) once you're at the spot.
- The cost: no random access. Reaching the k-th node means walking k steps.`,
      callout: { tone: "tip", text: "Arrays win at *indexing*, while linked lists win at *rearranging*. Most of this course is about that trade-off." },
    },
    {
      title: "Nodes, references and head",
      body: `Picture: \`head → [10 | •] → [20 | •] → [30 | None]\`

- \`NodeType\` holds \`info\` (the item) and \`next\` (a reference to the following node).
- \`head\` refers to the first node. An **empty list** is \`head = None\`.
- The last node's \`next\` is \`None\`: that is how traversal knows to stop.
- A Python variable is a **reference**, so \`p = head\` copies the reference, never the node. It behaves exactly like a C++ pointer.`,
      code: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

# build 10 -> 20 -> 30 by hand
head = NodeType(10, NodeType(20, NodeType(30)))
print(head.info, head.next.info, head.next.next.info)   # 10 20 30
print(head.next.next.next)                                # None`,
      lang: "python",
    },
    {
      title: "The traversal pattern",
      body: `Almost every linked-list algorithm starts with this loop:

1. Start a cursor at \`head\`.
2. While the cursor is **not None**, use \`cursor.info\`.
3. Advance: \`cursor = cursor.next\`.

**Never move \`head\` itself** while traversing, or you lose the front of the list.`,
      code: `def length(head):
    count = 0
    current = head
    while current is not None:
        count += 1
        current = current.next
    return count

def search(head, target):
    index = 0
    current = head
    while current is not None:
        if current.info == target:
            return index
        current = current.next
        index += 1
    return -1`,
      lang: "python",
      callout: { tone: "warn", text: "`while current.next is not None` stops one node early and crashes on an empty list. For a full traversal, test `current is not None`." },
    },
    {
      title: "Insert at the front: order matters",
      body: `Two steps, **in this order**:
1. \`new_node.next = head\`: the new node grabs the rest of the list.
2. \`head = new_node\`: head moves to the new node.

If you swap them, the new node points to **itself** and every old node is lost.

This is O(1): no traversal, no shifting. Compare Python's \`lst.insert(0, x)\`, which is O(n).`,
      code: `def insert_front(self, item):
    new_node = NodeType(item)
    new_node.next = self.head     # 1. link to the old first node
    self.head = new_node          # 2. move head
    # shortcut: self.head = NodeType(item, self.head)`,
      lang: "python",
    },
    {
      title: "Insert at a position / at the end",
      body: `To insert at position \`pos\` (0-based), walk to the **predecessor** at \`pos - 1\`, then:
1. \`new_node.next = pred.next\`
2. \`pred.next = new_node\`

**Special cases:**
- \`pos == 0\` → this is insert-at-front (there is no predecessor).
- \`pos == length\` → append at the end (the predecessor is the last node).
- \`pos < 0\` or \`pos > length\` → raise \`IndexError\`.

Insert-at-end is O(n) because you must walk to the last node. Keeping a **tail** reference makes it O(1). See Lesson 5.`,
      code: `def insert_at(self, pos, item):
    if pos < 0 or pos > self._length:
        raise IndexError("position out of range")
    if pos == 0:
        self.head = NodeType(item, self.head)
    else:
        pred = self.head
        for _ in range(pos - 1):
            pred = pred.next
        pred.next = NodeType(item, pred.next)
    self._length += 1`,
      lang: "python",
    },
    {
      title: "Delete by value: the predecessor trick",
      body: `To unlink a node, its **predecessor** must skip over it: \`pred.next = pred.next.next\`.

1. **Empty list** → nothing to delete.
2. **Target is in the head** → \`head = head.next\`.
3. Otherwise walk \`pred\` while \`pred.next is not None\` and \`pred.next.info != target\`.
4. If \`pred.next\` is \`None\`, the value is not in the list.
5. Else bypass: \`pred.next = pred.next.next\`.

The removed node has no references left, so Python's garbage collector frees it. In C++ you would \`delete\` it.`,
      code: `def delete(self, target):
    if self.head is None:
        return False
    if self.head.info == target:
        self.head = self.head.next
        self._length -= 1
        return True
    pred = self.head
    while pred.next is not None and pred.next.info != target:
        pred = pred.next
    if pred.next is None:
        return False
    pred.next = pred.next.next
    self._length -= 1
    return True`,
      lang: "python",
    },
    {
      title: "Cost comparison: array vs. singly linked list",
      body: `| Operation | Array list | Singly linked list |
| --- | --- | --- |
| Access k-th item | **O(1)** | O(k) walk |
| Search by value | O(n) | O(n) |
| Insert / delete at front | O(n) shift | **O(1)** |
| Insert / delete after a known node | O(n) shift | **O(1)** |
| Insert at end | O(1) if room | O(n) walk, O(1) with tail |
| Memory per item | item only | item + one reference |
| Capacity | fixed (or costly growth) | grows one node at a time |`,
    },
    {
      title: "Common mistakes (and the errors they cause)",
      body: `1. **Losing the list:** \`head = new_node\` before \`new_node.next = head\`. The old nodes become unreachable.
2. **\`AttributeError: 'NoneType' object has no attribute 'next'\`:** you dereferenced \`None\`, usually on an empty list or by walking one step too far.
3. **Off-by-one predecessor:** walking \`pos\` steps instead of \`pos - 1\` inserts one slot too late.
4. **Forgetting the head case** in delete: the first node can never be removed.
5. **Infinite loop:** forgetting \`current = current.next\` inside the traversal.
6. **Moving \`head\` while traversing:** use a separate cursor.`,
      callout: { tone: "tip", text: "Draw boxes and arrows **before** coding. Test empty, single-node, head, middle and tail cases every time." },
    },
    {
      title: "Applications & the Python reality check",
      body: `- **Stacks and queues** with no size limit (Lesson 5).
- **Polynomial arithmetic:** one node per term.
- **Music playlists** and image viewers: next/previous.
- **Memory allocators:** a *free list* of available blocks.
- **Hash table chaining** (Lesson 11): each bucket is a linked list.

⚠ Python's built-in \`list\` is a **dynamic array**, not a linked list. That's why \`insert(0, x)\` and \`pop(0)\` cost O(n). In the labs you build real nodes, so these shortcuts are forbidden.`,
    },
  ],
  visualizer: "linked-list",
  visualizerIntro:
    "Build a list node by node. Insert at the front, at a position and at the end, delete by value, and step through a traversal while watching `head`, the cursor and each `next` arrow update in order.",
  demo: {
    title: "Build, walk and rewire a linked list",
    intro: "This SinglyLinkedList prints itself after every operation. Read each `insert`/`delete` and predict the arrows before you run it.",
    starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class SinglyLinkedList:
    def __init__(self):
        self.head = None

    def insert_front(self, item):
        new_node = NodeType(item)
        new_node.next = self.head
        self.head = new_node

    def insert_end(self, item):
        new_node = NodeType(item)
        if self.head is None:
            self.head = new_node
            return
        current = self.head
        while current.next is not None:
            current = current.next
        current.next = new_node

    def delete(self, target):
        if self.head is None:
            return False
        if self.head.info == target:
            self.head = self.head.next
            return True
        pred = self.head
        while pred.next is not None and pred.next.info != target:
            pred = pred.next
        if pred.next is None:
            return False
        pred.next = pred.next.next
        return True

    def __str__(self):
        parts = []
        current = self.head
        while current is not None:
            parts.append(str(current.info))
            current = current.next
        return "head -> " + " -> ".join(parts + ["None"])


courses = SinglyLinkedList()
print(courses)
courses.insert_end("CS101")
courses.insert_end("CS240")
courses.insert_front("MATH141")
print(courses)
courses.insert_end("CS310")
print(courses)
print("delete CS240:", courses.delete("CS240"))
print(courses)
print("delete MATH141 (head):", courses.delete("MATH141"))
print(courses)
print("delete OS301 (missing):", courses.delete("OS301"))
`,
    activity: [
      "Run the code. Before each printed line, sketch the boxes and arrows on paper and compare.",
      "In `insert_front`, swap the last two lines and run again. Explain what you see, and why the old courses vanished.",
      "Add a `search(target)` method that returns the 0-based position or -1, using the traversal pattern.",
      "What does `delete` do when the list is empty? Which line protects it from an `AttributeError`?",
      "Pair discussion: `insert_end` walks the whole list. What extra reference would make it O(1)? (Preview of Lesson 5.)",
    ],
  },
  check: {
    question: "Which loop visits **every** node of a singly linked list, including the last one, and also works on an empty list?",
    options: [
      "`while current.next is not None:`",
      "`while current is not None:`",
      "`while current.info is not None:`",
      "`for current in head:`",
    ],
    answer: 1,
    explanation:
      "`current is not None` stops only after the last node has been processed, and does nothing when `head` is None. Testing `current.next` skips the last node and crashes on an empty list. A plain node isn't iterable with `for`.",
  },
  labs: [
    {
      id: "ds-04-lab1",
      filename: "singly_linked_list.py",
      title: "Singly Linked List ADT",
      scenario: `The registrar's prototype stores each student's **course schedule** as a singly linked list of course codes. Courses are added at the front (priority), at a chosen slot, or at the end, and dropped by code.

Implement the list from scratch with \`NodeType(info, next)\`, a \`head\` reference and a \`_length\` counter. Python list shortcuts are not allowed.`,
      tasks: [
        "`insert_front(item)` and `insert_end(item)`. Both must work on an empty list.",
        "`insert_at(pos, item)` for `0 <= pos <= length` (0 = front, length = end). Raise `IndexError` otherwise.",
        "`delete(value)`: remove the **first** occurrence and return True/False. Handle the head, middle, tail and not-found cases.",
        "`search(value)`: 0-based position of the first match, or -1.",
        "`length()` and `is_empty()` in O(1) using `_length`.",
        "`get(pos)`: the item at a position (walk the list). Raise `IndexError` if out of range.",
        "`to_list()` and `__str__` (`\"10 -> 20 -> None\"`) for display and tests.",
      ],
      starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class SinglyLinkedList:
    def __init__(self):
        self.head = None
        self._length = 0

    def is_empty(self):
        pass

    def length(self):
        pass

    def insert_front(self, item):
        # 1. new_node.next = head   2. head = new_node
        pass

    def insert_end(self, item):
        pass

    def insert_at(self, pos, item):
        # walk to the predecessor at pos - 1
        pass

    def delete(self, value):
        pass

    def search(self, value):
        pass

    def get(self, pos):
        pass

    def to_list(self):
        pass

    def __str__(self):
        pass


sched = SinglyLinkedList()
sched.insert_end("CS240")
sched.insert_front("CS101")
sched.insert_at(1, "MATH141")
print(sched)
`,
      tests: `s = SinglyLinkedList()
check("new list is empty", lambda: s.is_empty() and s.length() == 0 and s.head is None)
check("str of empty list", lambda: str(s), "None")
check("delete on empty returns False", lambda: s.delete(1), False)
check("search on empty returns -1", lambda: s.search(1), -1)
s.insert_end(20)
check("insert_end on empty sets head", lambda: s.head.info, 20)
s.insert_front(10)
s.insert_end(40)
check("front and end inserts", lambda: s.to_list(), [10, 20, 40])
s.insert_at(2, 30)
check("insert_at middle", lambda: s.to_list(), [10, 20, 30, 40])
s.insert_at(0, 5)
check("insert_at 0 is front", lambda: s.to_list(), [5, 10, 20, 30, 40])
s.insert_at(5, 50)
check("insert_at length is end", lambda: s.to_list(), [5, 10, 20, 30, 40, 50])
check_raises("insert_at beyond length raises", lambda: s.insert_at(8, 99), IndexError)
check_raises("insert_at negative raises", lambda: s.insert_at(-1, 99), IndexError)
check("length tracked", lambda: s.length(), 6)
check("search finds position", lambda: s.search(30), 3)
check("search missing", lambda: s.search(99), -1)
check("get middle", lambda: s.get(2), 20)
check_raises("get out of range raises", lambda: s.get(6), IndexError)
check("str format", lambda: str(s), "5 -> 10 -> 20 -> 30 -> 40 -> 50 -> None")
check("delete head", lambda: s.delete(5) and s.head.info == 10)
check("delete middle", lambda: s.delete(30) and s.to_list() == [10, 20, 40, 50])
check("delete tail", lambda: s.delete(50) and s.to_list() == [10, 20, 40])
check("delete missing returns False", lambda: s.delete(99), False)
check("length after deletes", lambda: s.length(), 3)
d = SinglyLinkedList()
for x in [7, 8, 7]:
    d.insert_end(x)
d.delete(7)
check("delete removes only first occurrence", lambda: d.to_list(), [8, 7])
one = SinglyLinkedList()
one.insert_front("only")
one.delete("only")
check("delete single node empties list", lambda: one.is_empty() and one.head is None)
`,
      solutionCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class SinglyLinkedList:
    def __init__(self):
        self.head = None
        self._length = 0

    def is_empty(self):
        return self.head is None

    def length(self):
        return self._length

    def insert_front(self, item):
        new_node = NodeType(item)
        new_node.next = self.head
        self.head = new_node
        self._length += 1

    def insert_end(self, item):
        new_node = NodeType(item)
        if self.head is None:
            self.head = new_node
        else:
            current = self.head
            while current.next is not None:
                current = current.next
            current.next = new_node
        self._length += 1

    def insert_at(self, pos, item):
        if pos < 0 or pos > self._length:
            raise IndexError("position out of range")
        if pos == 0:
            self.insert_front(item)
            return
        pred = self.head
        for _ in range(pos - 1):
            pred = pred.next
        pred.next = NodeType(item, pred.next)
        self._length += 1

    def delete(self, value):
        if self.head is None:
            return False
        if self.head.info == value:
            self.head = self.head.next
            self._length -= 1
            return True
        pred = self.head
        while pred.next is not None and pred.next.info != value:
            pred = pred.next
        if pred.next is None:
            return False
        pred.next = pred.next.next
        self._length -= 1
        return True

    def search(self, value):
        index = 0
        current = self.head
        while current is not None:
            if current.info == value:
                return index
            current = current.next
            index += 1
        return -1

    def get(self, pos):
        if pos < 0 or pos >= self._length:
            raise IndexError("position out of range")
        current = self.head
        for _ in range(pos):
            current = current.next
        return current.info

    def to_list(self):
        out = [None] * self._length
        current = self.head
        i = 0
        while current is not None:
            out[i] = current.info
            current = current.next
            i += 1
        return out

    def __str__(self):
        text = ""
        current = self.head
        while current is not None:
            text += str(current.info) + " -> "
            current = current.next
        return text + "None"


sched = SinglyLinkedList()
sched.insert_end("CS240")
sched.insert_front("CS101")
sched.insert_at(1, "MATH141")
print(sched)
`,
      forbidden: [
        { pattern: ".append(", message: "Link a new `NodeType` instead of appending to a Python list." },
        { pattern: ".insert(", message: "`list.insert` shifts an array. Rewire `next` references yourself." },
        { pattern: ".pop(", message: "Unlink nodes by rewiring `next`, not with `list.pop`." },
        { pattern: ".remove(", message: "Write the predecessor-based delete yourself." },
        { pattern: ".index(", message: "Write the traversal search yourself." },
        { pattern: "deque(", message: "Build the list from `NodeType` objects, not `collections.deque`." },
      ],
    },
    {
      id: "ds-04-lab2",
      filename: "list_operations.py",
      title: "Pointer Gymnastics: Reverse, Dedupe, Nth-from-End, Merge",
      scenario: `Technical interviews love linked-list puzzles because they test **careful pointer rewiring**. Each function receives the **head** of a chain of \`NodeType\` nodes and returns the head of the result.

Work **in place** by rewiring \`next\` references. Do not copy the values into a Python list, and do not create new nodes except in the provided helper \`build\`.`,
      tasks: [
        "`reverse(head)`: iteratively reverse the chain using `prev`, `current` and `nxt` references. Return the new head.",
        "`remove_duplicates(head)`: keep the **first** occurrence of each value and unlink later repeats. The list is unsorted, and no `set`/`dict` is allowed (use nested traversal, O(n²)).",
        "`nth_from_end(head, n)`: the `info` of the n-th node from the end (n = 1 is the last), using **two pointers** n nodes apart. Raise `IndexError` if `n < 1` or `n > length`.",
        "`middle(head)`: the `info` of the middle node using slow/fast pointers. For an even length, return the **second** middle. Raise `ValueError` on an empty list.",
        "`merge_sorted(a, b)`: merge two ascending chains into one ascending chain by **splicing the existing nodes** (no new nodes). Return its head.",
      ],
      starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


def build(values):
    """Provided helper: [1, 2, 3] -> head of 1 -> 2 -> 3."""
    head = None
    for i in range(len(values) - 1, -1, -1):
        head = NodeType(values[i], head)
    return head


def to_list(head):
    """Provided helper: head -> Python list (for printing and tests)."""
    out = []
    while head is not None:
        out = out + [head.info]
        head = head.next
    return out


def reverse(head):
    pass


def remove_duplicates(head):
    pass


def nth_from_end(head, n):
    pass


def middle(head):
    pass


def merge_sorted(a, b):
    # tip: a dummy NodeType(None) as the start of the result chain is allowed
    pass


print(to_list(reverse(build([1, 2, 3, 4, 5]))))
print(to_list(merge_sorted(build([1, 4, 7]), build([2, 3, 8]))))
`,
      tests: `check("reverse empty", lambda: reverse(None) is None)
check("reverse single", lambda: to_list(reverse(build([7]))), [7])
check("reverse five", lambda: to_list(reverse(build([10, 20, 30, 40, 50]))), [50, 40, 30, 20, 10])
h = build([1, 2, 3])
first, last = h, h.next.next
r = reverse(h)
check("reverse reuses nodes (old last is new head)", lambda: r is last)
check("old head now points to None", lambda: first.next is None)
check("dedupe empty", lambda: remove_duplicates(None) is None)
check("dedupe unsorted keeps first occurrences", lambda: to_list(remove_duplicates(build([3, 1, 3, 2, 1, 3]))), [3, 1, 2])
check("dedupe all same", lambda: to_list(remove_duplicates(build([5, 5, 5]))), [5])
check("dedupe no duplicates", lambda: to_list(remove_duplicates(build([1, 2, 3]))), [1, 2, 3])
L = build([10, 20, 30, 40, 50])
check("nth_from_end 1 is last", lambda: nth_from_end(L, 1), 50)
check("nth_from_end 2", lambda: nth_from_end(L, 2), 40)
check("nth_from_end n == length is head", lambda: nth_from_end(L, 5), 10)
check_raises("nth_from_end too large", lambda: nth_from_end(L, 6), IndexError)
check_raises("nth_from_end zero", lambda: nth_from_end(L, 0), IndexError)
check("middle odd", lambda: middle(build([1, 2, 3, 4, 5])), 3)
check("middle even returns second middle", lambda: middle(build([1, 2, 3, 4])), 3)
check("middle single", lambda: middle(build([9])), 9)
check_raises("middle empty raises", lambda: middle(None), ValueError)
check("merge interleaved", lambda: to_list(merge_sorted(build([1, 4, 7]), build([2, 3, 8, 9]))), [1, 2, 3, 4, 7, 8, 9])
check("merge with empty a", lambda: to_list(merge_sorted(None, build([1, 2]))), [1, 2])
check("merge both empty", lambda: merge_sorted(None, None) is None)
check("merge with duplicates", lambda: to_list(merge_sorted(build([1, 3, 3]), build([3, 4]))), [1, 3, 3, 3, 4])
a, b = build([1, 5]), build([2, 6])
ids = {id(a), id(a.next), id(b), id(b.next)}
m = merge_sorted(a, b)
def _node_ids(head):
    out = set()
    while head is not None:
        out.add(id(head))
        head = head.next
    return out
check("merge splices existing nodes only", lambda: _node_ids(m) == ids)
`,
      solutionCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


def build(values):
    """Provided helper: [1, 2, 3] -> head of 1 -> 2 -> 3."""
    head = None
    for i in range(len(values) - 1, -1, -1):
        head = NodeType(values[i], head)
    return head


def to_list(head):
    """Provided helper: head -> Python list (for printing and tests)."""
    out = []
    while head is not None:
        out = out + [head.info]
        head = head.next
    return out


def reverse(head):
    prev = None
    current = head
    while current is not None:
        nxt = current.next      # save the rest
        current.next = prev     # flip the arrow
        prev = current          # advance prev
        current = nxt           # advance current
    return prev


def remove_duplicates(head):
    current = head
    while current is not None:
        runner = current
        while runner.next is not None:
            if runner.next.info == current.info:
                runner.next = runner.next.next   # unlink the repeat
            else:
                runner = runner.next
        current = current.next
    return head


def nth_from_end(head, n):
    if n < 1:
        raise IndexError("n must be >= 1")
    lead = head
    for _ in range(n):
        if lead is None:
            raise IndexError("n is larger than the list length")
        lead = lead.next
    trail = head
    while lead is not None:
        lead = lead.next
        trail = trail.next
    return trail.info


def middle(head):
    if head is None:
        raise ValueError("middle() of an empty list")
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    return slow.info


def merge_sorted(a, b):
    dummy = NodeType(None)
    tail = dummy
    while a is not None and b is not None:
        if a.info <= b.info:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a if a is not None else b
    return dummy.next


print(to_list(reverse(build([1, 2, 3, 4, 5]))))
print(to_list(merge_sorted(build([1, 4, 7]), build([2, 3, 8]))))
`,
      forbidden: [
        { pattern: "set(", message: "No `set`: detect repeats with a nested traversal so you practice pointer walking." },
        { pattern: "dict(", message: "No `dict`: use nested traversal." },
        { pattern: ".append(", message: "Rewire `next` references in place instead of collecting values in a list." },
        { pattern: " sorted(", message: "Merge by splicing nodes, not by sorting values." },
        { pattern: ".sort(", message: "Merge by splicing nodes, not by sorting values." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "You want to insert `new_node` at the **front** of a non-empty list. Which order of statements is correct?",
      options: [
        "`head = new_node` then `new_node.next = head`",
        "`new_node.next = head` then `head = new_node`",
        "`head.next = new_node` then `head = new_node`",
        "`new_node.next = head.next` then `head = new_node`",
      ],
      answer: 1,
      explanation:
        "The new node must grab the old first node **before** `head` moves. Option A creates a self-loop and loses the list, option C attaches the node in second position, and option D skips the old first node.",
    },
    {
      kind: "mcq",
      prompt:
        "`delete(target)` walks `pred` until `pred.next.info == target`, then sets `pred.next = pred.next.next`. Which input still needs a **separate** case?",
      options: [
        "The target is in the last node",
        "The target is in the middle",
        "The target is in the head node",
        "The target appears twice",
      ],
      answer: 2,
      explanation:
        "The head node has no predecessor, so `pred.next` can never refer to it. Deleting the head must move `head = head.next`. The tail and middle cases are both covered by the bypass.",
    },
    {
      kind: "mcq",
      prompt: "What is the time complexity of reading the item at position k (0-based) in a singly linked list of n nodes, given only `head`?",
      options: ["O(1)", "O(log n)", "O(k)", "O(n²)"],
      answer: 2,
      explanation: "There is no index arithmetic: you must follow k `next` references from the head. In the worst case (k = n - 1) that's O(n). Arrays do this in O(1).",
    },
    {
      kind: "mcq",
      prompt: "Which requirement is the **strongest** reason to choose a singly linked list over an array-based list?",
      options: [
        "Frequent access to the item at a given index",
        "Binary search over sorted items",
        "Frequent inserts and deletes at the front",
        "Minimum memory per stored item",
      ],
      answer: 2,
      explanation:
        "Front insertion and deletion are O(1) on a linked list but O(n) shifts on an array, and the list grows one node at a time. Indexing and binary search need random access (arrays), and arrays use less memory per item (no `next` reference).",
    },
    {
      kind: "tf",
      prompt:
        "When you can only move forward from `head`, deleting a node from a singly linked list requires a reference to that node's **predecessor**.",
      answer: true,
      explanation:
        "Unlinking means changing the predecessor's `next`. With forward-only links you cannot step back, so you walk with a `pred` reference. (LeetCode #237 avoids this by copying the next node's value into the target, which only works when the target isn't the tail.)",
    },
    {
      kind: "short",
      prompt:
        "Choose between an **array-based list** and a **singly linked list** for (a) a static **course catalog** that is loaded once per semester and browsed by position/index, and (b) a dynamic **hospital ER waitlist** where patients are constantly inserted at different positions by urgency and removed when seen. Justify both choices with Big-O.",
      modelAnswer: `**(a) Course catalog → array-based list.** The data rarely changes, and browsing by position needs **O(1)** random access. A sorted array also allows **O(log n)** binary search. It is compact (no \`next\` reference per item) and cache-friendly, and its occasional O(n) shifts don't matter because inserts are rare.

**(b) ER waitlist → singly linked list.** Patients are inserted and removed at arbitrary points all day. Once the position is found, insertion and deletion are just pointer rewiring, **O(1)**, while an array would shift up to n records each time (**O(n)**). The size is unpredictable, and a linked list grows one node at a time with no capacity limit. Finding the position by urgency is O(n) for both, so the rewiring cost decides.`,
      rubric: [
        "Catalog: array, because of O(1) index access / binary search and rare changes",
        "Waitlist: linked list, because of O(1) insert/delete once positioned vs O(n) shifting",
        "Mentions dynamic, unpredictable size favouring linked nodes",
        "Notes that searching is O(n) in both, so the update cost decides",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print?",
      code: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

head = None
for x in [3, 6, 9]:
    head = NodeType(x, head)

# insert 7 after the node holding 6
cur = head
while cur.info != 6:
    cur = cur.next
cur.next = NodeType(7, cur.next)

# delete the head node
head = head.next

cur = head
while cur is not None:
    print(cur.info, end=" -> ")
    cur = cur.next
print("None")`,
      answer: `6 -> 7 -> 3 -> None`,
      explanation:
        "Front insertion builds the list in reverse: 9 -> 6 -> 3. Inserting 7 after 6 gives 9 -> 6 -> 7 -> 3. Deleting the head removes 9, which leaves 6 -> 7 -> 3.",
    },
    {
      kind: "bugfix",
      prompt:
        "After calling `insert_front('B')` on the list `A -> None`, printing the list loops forever showing `B -> B -> B -> …`. What is the bug?",
      buggyCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

class SinglyLinkedList:
    def __init__(self):
        self.head = None

    def insert_front(self, item):
        new_node = NodeType(item)
        self.head = new_node
        new_node.next = self.head`,
      fixedCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

class SinglyLinkedList:
    def __init__(self):
        self.head = None

    def insert_front(self, item):
        new_node = NodeType(item)
        new_node.next = self.head   # 1. grab the old first node
        self.head = new_node        # 2. then move head`,
      options: [
        "`NodeType` must set `next` before `info`.",
        "`head` is moved before `new_node.next` saves the old first node.",
        "`insert_front` must walk to the end of the list first.",
        "`new_node` should be created with `NodeType(item, None)` explicitly.",
      ],
      answer: 1,
      explanation:
        "Once `self.head = new_node` runs, `self.head` **is** the new node, so the next line makes a one-node cycle and `A` becomes unreachable. Link to the old head first, then move `head`.",
    },
  ],
  leetcode: [206, 21, 141, 203, 234, 237],
};

export default lesson;
