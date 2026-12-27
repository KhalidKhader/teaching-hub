import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-05",
  number: 5,
  title: "Linked Implementations & List Variations",
  subtitle: "Linked stacks and queues (front/rear pointers), plus circular, header/trailer and head+tail list variations",
  chapter: "Ch. 4",
  weeks: "Weeks 5–7",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: ["CSLO4"] },
  objectives: [
    "Compare **array-based** and **linked** memory layouts and explain when each one wins.",
    "Implement a **linked stack** (top = first node) and a **linked queue** (`front` and `rear` pointers) from scratch.",
    "Handle the empty and single-node special cases that make linked queues tricky.",
    "Describe **circular**, **header/trailer (dummy node)** and **head + tail** variations and the special cases each one removes.",
    "Choose between array and linked implementations from the required operations and their Big-O costs.",
  ],
  concepts: [
    {
      title: "Array vs. linked memory layout",
      body: `| | Array-based | Linked |
| --- | --- | --- |
| Memory | one contiguous block | nodes scattered in memory, joined by references |
| Capacity | fixed at construction (\`[None] * cap\`) | grows one node at a time |
| Extra space | unused slots | one \`next\` reference per item |
| Access by position | O(1): \`items[i]\` | O(n): follow \`next\` i times |
| Insert/delete at a known spot | O(n) shifting | O(1) pointer rewiring |

A linked structure trades **random access** for **cheap insertion and deletion and no fixed capacity**.`,
      callout: { tone: "info", text: "The ADT does not change, only the implementation. Client code calling `push`/`pop` or `enqueue`/`dequeue` works with either version." },
    },
    {
      title: "The node: NodeType(info, next)",
      body: `Every linked structure in this course is built from one small class. In C++, Dale writes \`struct NodeType { ItemType info; NodeType* next; };\`.

In Python a variable holds a **reference**, so \`next\` behaves exactly like a pointer. \`None\` plays the role of \`nullptr\`.`,
      code: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info     # the data
        self.next = next     # reference to the next node (or None)

# build 3 -> 7 -> None by hand
second = NodeType(7)
first = NodeType(3, second)
print(first.info, first.next.info, first.next.next)   # 3 7 None`,
      lang: "python",
    },
    {
      title: "Linked stack: top is the first node",
      body: `Push and pop both happen at the **front** of the chain, so both are O(1) with no shifting.

1. **push:** make a new node whose \`next\` is the old top, then move \`top\` to it.
2. **pop:** save \`top.info\`, then move \`top\` to \`top.next\`. The old node is garbage-collected.
3. **is_full:** a linked stack only fills up when memory runs out (Dale's C++ \`IsFull\` tries \`new\` and catches \`bad_alloc\`).`,
      code: `class LinkedStack:
    def __init__(self):
        self._top = None

    def push(self, item):
        self._top = NodeType(item, self._top)   # new node points at old top

    def pop(self):
        if self._top is None:
            raise EmptyStackError("pop from empty stack")
        item = self._top.info
        self._top = self._top.next
        return item`,
      lang: "python",
    },
    {
      title: "Linked queue: front and rear pointers",
      body: `A queue removes at one end and adds at the other, so it keeps **two** external pointers:

- \`front\` → the node to dequeue next
- \`rear\` → the last node, where new nodes attach

| Operation | Steps | Cost |
| --- | --- | --- |
| enqueue | new node; link \`rear.next\` to it; move \`rear\` | O(1) |
| dequeue | save \`front.info\`; move \`front\` to \`front.next\` | O(1) |

**Special cases:** enqueue into an **empty** queue must set \`front\` too. A dequeue that **empties** the queue must also set \`rear = None\`.`,
      code: `def enqueue(self, item):
    new_node = NodeType(item)
    if self._rear is None:        # empty queue
        self._front = new_node
    else:
        self._rear.next = new_node
    self._rear = new_node

def dequeue(self):
    if self._front is None:
        raise EmptyQueueError("dequeue from empty queue")
    item = self._front.info
    self._front = self._front.next
    if self._front is None:       # queue became empty
        self._rear = None
    return item`,
      lang: "python",
    },
    {
      title: "Circular linked list: point at the LAST node",
      body: `In a circular list, the last node's \`next\` points back to the first node, so the chain never ends.

Dale keeps a single external pointer to the **last** node, because then:
- the last node is \`list_data\`, so you reach it in O(1)
- the first node is \`list_data.next\`, also O(1)

That makes insert at the front, insert at the end and "rotate" all O(1). This suits **round-robin** schedulers and turn-based games.`,
      code: `# insert at the END of a circular list (last = external pointer)
def insert_end(self, item):
    node = NodeType(item)
    if self._last is None:
        node.next = node            # a single node points to itself
    else:
        node.next = self._last.next # new node -> first
        self._last.next = node      # old last -> new node
    self._last = node               # new node is now last`,
      lang: "python",
      callout: { tone: "warn", text: "Traversal loops must stop when they get back to the start. `while p is not None` never ends on a circular list." },
    },
    {
      title: "Header & trailer (dummy) nodes",
      body: `A **header node** sits before the first real item and a **trailer node** after the last. Neither holds real data.

Why bother? Every real node then has a predecessor (and a successor), so **insert/delete at the front is no longer a special case**. The code that handles "middle" positions handles the ends too.

| Without dummies | With a header node |
| --- | --- |
| \`if pred is None: head = new\` | always \`pred.next = new\` |
| empty list is \`head is None\` | empty list is \`header.next is None\` |

The cost is one extra node of memory. The benefit is fewer branches and fewer bugs.`,
    },
    {
      title: "Head + tail singly linked list",
      body: `Adding a \`tail\` reference makes **append** O(1). This is exactly how the linked queue works.

| Operation | head only | head + tail |
| --- | --- | --- |
| insert front | O(1) | O(1) |
| insert end | O(n) | **O(1)** |
| delete front | O(1) | O(1) |
| delete end | O(n) | **still O(n)** |

Deleting the last node needs its **predecessor**, and a singly linked node can't look backwards. Lesson 8's doubly linked list fixes this with a \`back\` pointer.`,
    },
    {
      title: "Choosing an implementation",
      body: `| Situation | Better choice | Why |
| --- | --- | --- |
| Maximum size known and small | array stack/queue | no per-node overhead, cache-friendly |
| Size unpredictable (print spooler, undo log) | linked | never "full", no wasted slots |
| Need \`items[i]\` access | array | O(1) indexing |
| Frequent insert/delete at both ends of a list | circular or head+tail linked | O(1) rewiring |
| Embedded system, no dynamic memory | array | predictable memory |

Both stack versions are O(1) per operation. The real trade-off is **memory model and capacity**, not speed.`,
    },
    {
      title: "Common linked-structure bugs",
      body: `- **Losing the chain:** overwriting \`head\` before saving \`head.next\`.
- **Stale rear:** dequeuing the last node but leaving \`rear\` pointing at it. The next enqueue then attaches to a dead node.
- **Wrong rewiring order:** \`pred.next = new; new.next = pred.next\` makes \`new\` point to itself.
- **Infinite loop on circular lists:** traversal stops on \`None\`, which never comes.
- **Off-by-one in length:** forgetting \`self._length += 1\` / \`-= 1\`.

Draw boxes and arrows **before** you code. Each arrow you redraw is one assignment.`,
      callout: { tone: "tip", text: "Test every linked method on three lists: empty, one node, and many nodes." },
    },
  ],
  visualizer: "array-vs-linked",
  visualizerIntro:
    "Compare the same sequence stored in a contiguous array and in linked nodes. Insert and delete in both, and watch shifting (array) versus pointer rewiring (linked). Then switch on the circular, header and tail variations.",
  demo: {
    title: "Linked stack and linked queue side by side",
    intro: "Both structures use the same NodeType. Run the code and watch where nodes are added and removed.",
    starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


def chain(node):
    """Return a printable picture of a chain of nodes."""
    parts = []
    while node is not None:
        parts.append(str(node.info))
        node = node.next
    return " -> ".join(parts + ["None"])


# ---- linked stack: push/pop at the top (first node) ----
top = None
for page in ["home", "courses", "DS240", "lesson5"]:
    top = NodeType(page, top)          # push
print("stack :", chain(top))
visited = top.info
top = top.next                         # pop
print("popped", visited, "->", chain(top))

# ---- linked queue: enqueue at rear, dequeue at front ----
front = rear = None
for job in ["report.pdf", "slides.pptx", "lab5.py"]:
    node = NodeType(job)
    if rear is None:
        front = node
    else:
        rear.next = node
    rear = node
print("queue :", chain(front), "| front =", front.info, "| rear =", rear.info)

printed = front.info
front = front.next
if front is None:
    rear = None
print("printed", printed, "->", chain(front))
`,
    activity: [
      "Run the code. In the stack, the **last** page pushed is first in the chain. Why?",
      "In the queue section, delete the line `if front is None: rear = None`. Dequeue all three jobs and then enqueue one more. Print `chain(front)`. What went wrong?",
      "Turn the queue into a **circular** queue that keeps only `rear` (where `rear.next` is the front). Rewrite enqueue in 4 lines.",
      "Pair discussion: the stack and the queue are both O(1) per operation. What do you give up compared with the array versions from Lessons 2–3, and what do you gain?",
    ],
  },
  check: {
    question: "A linked queue holds exactly one node. After `dequeue()`, which pointers must be `None`?",
    options: ["Only `front`", "Only `rear`", "Both `front` and `rear`", "Neither: the node is reused"],
    answer: 2,
    explanation:
      "Moving `front` to `front.next` makes it `None`, but `rear` still points at the removed node. Dequeue must also set `rear = None`, or the next enqueue attaches to a node nobody can reach.",
  },
  labs: [
    {
      id: "ds-05-lab1",
      filename: "linked_queue_stack.py",
      title: "LinkedStack + LinkedQueue from Scratch",
      scenario: `The CS department's print server keeps an **undo stack** of admin commands and a **print queue** of jobs. Neither has a known maximum size, so both must be **linked**: no Python list as backing storage and no \`collections.deque\`.

Build both from \`NodeType(info, next)\`. Keep an explicit \`_length\` counter in each class.`,
      tasks: [
        "`LinkedStack`: `push(item)`, `pop()` (returns the item), `top()`, `is_empty()`, `length()`, `make_empty()`. Raise `EmptyStackError` on `pop`/`top` of an empty stack.",
        "`LinkedQueue`: `enqueue(item)`, `dequeue()` (returns the item), `peek_front()`, `is_empty()`, `length()`, `make_empty()`. Raise `EmptyQueueError` on an empty queue.",
        "The queue must keep **both** `_front` and `_rear`. Enqueue into an empty queue sets both. A dequeue that empties the queue resets `_rear` to `None`.",
        "`to_list()` on both: return a Python list for testing, top→bottom for the stack and front→rear for the queue.",
        "Every operation except `to_list` must be O(1).",
      ],
      starterCode: `class EmptyStackError(Exception):
    pass


class EmptyQueueError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class LinkedStack:
    def __init__(self):
        self._top = None
        self._length = 0

    def push(self, item):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def is_empty(self):
        pass

    def length(self):
        pass

    def make_empty(self):
        pass

    def to_list(self):
        pass


class LinkedQueue:
    def __init__(self):
        self._front = None
        self._rear = None
        self._length = 0

    def enqueue(self, item):
        # TODO: special case for an empty queue
        pass

    def dequeue(self):
        # TODO: remember to reset _rear when the queue becomes empty
        pass

    def peek_front(self):
        pass

    def is_empty(self):
        pass

    def length(self):
        pass

    def make_empty(self):
        pass

    def to_list(self):
        pass


q = LinkedQueue()
q.enqueue("report.pdf"); q.enqueue("lab5.py")
print(q.to_list())
`,
      tests: `s = LinkedStack()
check("new stack is empty", lambda: s.is_empty() and s.length() == 0)
check_raises("pop empty stack raises", lambda: s.pop(), EmptyStackError)
check_raises("top empty stack raises", lambda: s.top(), EmptyStackError)
for x in ["cmd1", "cmd2", "cmd3"]:
    s.push(x)
check("stack to_list is top->bottom", lambda: s.to_list(), ["cmd3", "cmd2", "cmd1"])
check("top does not remove", lambda: (s.top(), s.length()), ("cmd3", 3))
check("pop returns LIFO order", lambda: [s.pop(), s.pop()], ["cmd3", "cmd2"])
check("stack length after pops", lambda: s.length(), 1)
s.make_empty()
check("stack make_empty", lambda: s.is_empty() and s.to_list() == [] and s._top is None)

q = LinkedQueue()
check("new queue is empty", lambda: q.is_empty() and q.length() == 0)
check_raises("dequeue empty raises", lambda: q.dequeue(), EmptyQueueError)
check_raises("peek empty raises", lambda: q.peek_front(), EmptyQueueError)
q.enqueue("A")
check("single enqueue sets front and rear to same node", lambda: q._front is q._rear and q._front.info == "A")
check("dequeue single node returns it", lambda: q.dequeue(), "A")
check("rear reset to None when queue empties", lambda: q._front is None and q._rear is None)
q.enqueue("B")
check("enqueue after emptying works", lambda: q.to_list(), ["B"])
q.enqueue("C"); q.enqueue("D")
check("queue to_list front->rear", lambda: q.to_list(), ["B", "C", "D"])
check("rear points at last node", lambda: q._rear.info == "D" and q._rear.next is None)
check("FIFO order", lambda: [q.dequeue(), q.peek_front(), q.length()], ["B", "C", 2])
q.make_empty()
check("queue make_empty resets both pointers", lambda: q._front is None and q._rear is None and q.length() == 0)
`,
      solutionCode: `class EmptyStackError(Exception):
    pass


class EmptyQueueError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class LinkedStack:
    def __init__(self):
        self._top = None
        self._length = 0

    def push(self, item):
        self._top = NodeType(item, self._top)
        self._length += 1

    def pop(self):
        if self._top is None:
            raise EmptyStackError("pop from empty stack")
        item = self._top.info
        self._top = self._top.next
        self._length -= 1
        return item

    def top(self):
        if self._top is None:
            raise EmptyStackError("top of empty stack")
        return self._top.info

    def is_empty(self):
        return self._top is None

    def length(self):
        return self._length

    def make_empty(self):
        self._top = None
        self._length = 0

    def to_list(self):
        out = []
        p = self._top
        while p is not None:
            out.append(p.info)
            p = p.next
        return out


class LinkedQueue:
    def __init__(self):
        self._front = None
        self._rear = None
        self._length = 0

    def enqueue(self, item):
        new_node = NodeType(item)
        if self._rear is None:
            self._front = new_node
        else:
            self._rear.next = new_node
        self._rear = new_node
        self._length += 1

    def dequeue(self):
        if self._front is None:
            raise EmptyQueueError("dequeue from empty queue")
        item = self._front.info
        self._front = self._front.next
        if self._front is None:
            self._rear = None
        self._length -= 1
        return item

    def peek_front(self):
        if self._front is None:
            raise EmptyQueueError("peek at empty queue")
        return self._front.info

    def is_empty(self):
        return self._front is None

    def length(self):
        return self._length

    def make_empty(self):
        self._front = None
        self._rear = None
        self._length = 0

    def to_list(self):
        out = []
        p = self._front
        while p is not None:
            out.append(p.info)
            p = p.next
        return out


q = LinkedQueue()
q.enqueue("report.pdf"); q.enqueue("lab5.py")
print(q.to_list())
`,
      forbidden: [
        { pattern: "collections", message: "Build the queue from NodeType yourself instead of using `collections.deque`." },
        { pattern: "[None] *", message: "This lab is linked: no fixed array as backing storage." },
        { pattern: ".insert(", message: "No `list.insert`: push and enqueue by rewiring node references." },
        { pattern: "self._items", message: "Store items in linked nodes, not in a Python list attribute." },
      ],
    },
    {
      id: "ds-05-lab2",
      filename: "circular_list.py",
      title: "Circular Linked List + Round-Robin CPU Scheduler",
      scenario: `An operating-systems simulator needs a **round-robin scheduler**. Each job runs for at most one time **quantum**, then moves to the back of the line until it finishes.

A **circular linked list** with one external pointer to the **last** node is ideal. The front is \`last.next\`, and "move the front job to the back" is a single pointer move: \`last = last.next\`.`,
      tasks: [
        "`CircularList` keeps only `self._last` (and `self._length`). Implement `is_empty()`, `length()`, `first()` (raise `IndexError` if empty).",
        "`insert_front(item)` and `insert_end(item)`, both O(1). A single node must point to itself.",
        "`delete_first()`: remove and return the first item. Handle the single-node case. Raise `IndexError` if empty.",
        "`delete(item)`: remove the first node equal to `item`, return True/False. Handle deleting the last node (move `_last` back to its predecessor) and the only node.",
        "`rotate()`: move the first item to the end in O(1), with no node creation.",
        "`to_list()`: items from first to last. It must stop after one lap!",
        "`round_robin(jobs, quantum)`: `jobs` is a list of `(name, burst)` pairs. Return a list of `(name, finish_time)` in completion order, starting at time 0.",
      ],
      starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class CircularList:
    def __init__(self):
        self._last = None      # external pointer to the LAST node
        self._length = 0

    def is_empty(self):
        pass

    def length(self):
        pass

    def first(self):
        pass

    def insert_front(self, item):
        pass

    def insert_end(self, item):
        pass

    def delete_first(self):
        pass

    def delete(self, item):
        pass

    def rotate(self):
        pass

    def to_list(self):
        # careful: stop after one full lap
        pass


def round_robin(jobs, quantum):
    # store mutable [name, remaining] items in a CircularList
    pass


print(round_robin([("A", 5), ("B", 2), ("C", 4)], 2))
`,
      tests: `c = CircularList()
check("new list empty", lambda: c.is_empty() and c.length() == 0 and c.to_list() == [])
check_raises("first on empty raises", lambda: c.first(), IndexError)
check_raises("delete_first on empty raises", lambda: c.delete_first(), IndexError)
c.insert_end("P1")
check("single node points to itself", lambda: c._last.next is c._last)
c.insert_end("P2"); c.insert_front("P0")
check("insert_front / insert_end order", lambda: c.to_list(), ["P0", "P1", "P2"])
check("last.next is the first node", lambda: c._last.next.info, "P0")
c.rotate()
check("rotate moves first to end", lambda: c.to_list(), ["P1", "P2", "P0"])
check("delete missing returns False", lambda: c.delete("P9"), False)
check("delete last node returns True", lambda: c.delete("P0"), True)
check("last pointer moved back after deleting last", lambda: (c._last.info, c.to_list()), ("P2", ["P1", "P2"]))
check("still circular after delete", lambda: c._last.next.info, "P1")
check("delete_first returns first", lambda: c.delete_first(), "P1")
check("delete only node empties list", lambda: c.delete("P2") and c._last is None and c.length() == 0)
c.insert_front("X")
check("insert_front into empty", lambda: (c.to_list(), c._last.next is c._last), (["X"], True))
check("round robin example", lambda: round_robin([("A", 5), ("B", 2), ("C", 4)], 2), [("B", 4), ("C", 10), ("A", 11)])
check("round robin quantum larger than bursts", lambda: round_robin([("A", 3), ("B", 1)], 10), [("A", 3), ("B", 4)])
check("round robin empty", lambda: round_robin([], 3), [])
check("round robin single job", lambda: round_robin([("solo", 7)], 3), [("solo", 7)])
`,
      solutionCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class CircularList:
    def __init__(self):
        self._last = None
        self._length = 0

    def is_empty(self):
        return self._last is None

    def length(self):
        return self._length

    def first(self):
        if self._last is None:
            raise IndexError("first() on empty list")
        return self._last.next.info

    def insert_front(self, item):
        node = NodeType(item)
        if self._last is None:
            node.next = node
            self._last = node
        else:
            node.next = self._last.next
            self._last.next = node
        self._length += 1

    def insert_end(self, item):
        self.insert_front(item)       # new node becomes first...
        self._last = self._last.next  # ...then make it last

    def delete_first(self):
        if self._last is None:
            raise IndexError("delete_first() on empty list")
        first = self._last.next
        if first is self._last:
            self._last = None
        else:
            self._last.next = first.next
        self._length -= 1
        return first.info

    def delete(self, item):
        if self._last is None:
            return False
        pred_loc = self._last
        location = self._last.next
        for _ in range(self._length):
            if location.info == item:
                if location is pred_loc:           # only node
                    self._last = None
                else:
                    pred_loc.next = location.next
                    if location is self._last:     # deleting the last node
                        self._last = pred_loc
                self._length -= 1
                return True
            pred_loc = location
            location = location.next
        return False

    def rotate(self):
        if self._last is not None:
            self._last = self._last.next

    def to_list(self):
        out = []
        if self._last is None:
            return out
        p = self._last.next
        for _ in range(self._length):
            out.append(p.info)
            p = p.next
        return out


def round_robin(jobs, quantum):
    ready = CircularList()
    for name, burst in jobs:
        ready.insert_end([name, burst])
    time = 0
    finished = []
    while not ready.is_empty():
        job = ready.first()
        run = min(quantum, job[1])
        time += run
        job[1] -= run
        if job[1] == 0:
            ready.delete_first()
            finished.append((job[0], time))
        else:
            ready.rotate()
    return finished


print(round_robin([("A", 5), ("B", 2), ("C", 4)], 2))
`,
      forbidden: [
        { pattern: "collections", message: "Build the ready queue from a circular chain of NodeType, not `collections.deque`." },
        { pattern: "[None] *", message: "This lab is linked: no fixed array as backing storage." },
        { pattern: ".pop(", message: "Remove jobs by rewiring nodes (`delete_first`), not with `list.pop`." },
        { pattern: ".insert(", message: "Insert by rewiring node references, not with `list.insert`." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "In a linked stack where `top` refers to the first node, which code correctly pushes `item`?",
      code: `# (A)
self._top.next = NodeType(item)
# (B)
new_node = NodeType(item)
self._top = new_node
new_node.next = self._top
# (C)
self._top = NodeType(item, self._top)
# (D)
new_node = NodeType(item, None)
self._top = new_node`,
      options: ["(A)", "(B)", "(C)", "(D)"],
      answer: 2,
      explanation:
        "(C) builds the new node pointing at the **old** top before `top` moves. (B) moves `top` first, so the node points to itself and the old chain is lost. (A) adds after the top, not on it. (D) discards the rest of the stack.",
    },
    {
      kind: "mcq",
      prompt: "A linked queue currently holds exactly **one** node. Which statement about `dequeue()` is correct?",
      options: [
        "Only `front` needs to change; `rear` is ignored by dequeue.",
        "`front` becomes `None`, and `rear` must also be set to `None`.",
        "`rear` should move to `rear.next` so both pointers advance together.",
        "Dequeue is impossible: a queue needs at least two nodes.",
      ],
      answer: 1,
      explanation:
        "After `front = front.next`, front is `None`, but `rear` still references the removed node. If it isn't reset, the next enqueue links onto a dead node and `front` stays `None`.",
    },
    {
      kind: "mcq",
      prompt: "A singly linked list keeps both `head` and `tail` references. Which operation is still **O(n)**?",
      options: ["Insert at the front", "Insert at the end", "Delete the first node", "Delete the last node"],
      answer: 3,
      explanation:
        "Deleting the last node means updating its **predecessor's** `next` and moving `tail` there. A singly linked node can't step backwards, so you must walk from the head: O(n). A doubly linked list fixes this.",
    },
    {
      kind: "mcq",
      prompt: "Why does Dale's circular linked list keep its external pointer on the **last** node instead of the first?",
      options: [
        "It uses less memory than pointing at the first node.",
        "Both the last and the first node are reachable in O(1).",
        "Circular lists cannot have a first node.",
        "It allows binary search on the list.",
      ],
      answer: 1,
      explanation:
        "With a pointer to the last node, inserting at either end is O(1). A pointer to the first node would need an O(n) walk to reach the last node for insert-at-end.",
    },
    {
      kind: "tf",
      prompt: "A header (dummy) node stores the first real data item of the list, so it removes the need for a `head` reference.",
      answer: false,
      explanation:
        "A header node holds **no real data**. It sits *before* the first item so every real node has a predecessor, which removes the front-of-list special case. You still keep a reference to the header itself.",
    },
    {
      kind: "short",
      prompt:
        "The department's print server must buffer jobs whose number is unpredictable: sometimes 2, sometimes 2,000 during exam week. Compare an **array-based circular queue** and a **linked queue** for this job. Which would you choose and why?",
      modelAnswer: `Both give **O(1)** enqueue and dequeue, so speed is not the deciding factor. The trade-off is **memory and capacity**.

- **Array circular queue:** capacity is fixed at construction. Choose it too small and exam-week jobs are rejected with a *Full* error. Choose it large (2,000+ slots) and most of the memory is wasted most of the time. Its advantages are no per-item pointer overhead and good cache locality.
- **Linked queue:** grows and shrinks one node per job, so it is never full until memory runs out. The cost is one extra \`next\` reference per job and scattered memory.

Because the load is **unpredictable and bursty**, the **linked queue** is the better choice. Pick the array queue only if an upper bound is known and small, or dynamic allocation is not allowed.`,
      rubric: [
        "States both are O(1) per enqueue/dequeue",
        "Array: fixed capacity → risk of Full or wasted slots",
        "Linked: grows dynamically, extra reference per node",
        "Chooses linked for unpredictable size (or justifies array with a known bound)",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It pops a linked stack into a linked queue.",
      code: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

top = None
for x in [4, 8, 15]:
    top = NodeType(x, top)

front = rear = None
while top is not None:
    node = NodeType(top.info * 2)
    if rear is None:
        front = node
    else:
        rear.next = node
    rear = node
    top = top.next

p = front
while p is not None:
    print(p.info, end=" ")
    p = p.next
print()
print(front.info, rear.info)`,
      answer: `30 16 8
30 8`,
      explanation:
        "Pushing 4, 8, 15 gives the stack 15 → 8 → 4. Popping in that order and enqueuing doubles gives the queue 30 → 16 → 8, with front = 30 and rear = 8.",
    },
    {
      kind: "bugfix",
      prompt:
        "After a test that dequeues **every** job and then enqueues `\"new.pdf\"`, the queue reports `is_empty() == True` and `new.pdf` is lost. What is the bug?",
      buggyCode: `class LinkedQueue:
    def __init__(self):
        self._front = None
        self._rear = None

    def is_empty(self):
        return self._front is None

    def enqueue(self, item):
        new_node = NodeType(item)
        if self._rear is None:
            self._front = new_node
        else:
            self._rear.next = new_node
        self._rear = new_node

    def dequeue(self):
        if self._front is None:
            raise EmptyQueueError("empty")
        item = self._front.info
        self._front = self._front.next
        return item`,
      fixedCode: `class LinkedQueue:
    def __init__(self):
        self._front = None
        self._rear = None

    def is_empty(self):
        return self._front is None

    def enqueue(self, item):
        new_node = NodeType(item)
        if self._rear is None:
            self._front = new_node
        else:
            self._rear.next = new_node
        self._rear = new_node

    def dequeue(self):
        if self._front is None:
            raise EmptyQueueError("empty")
        item = self._front.info
        self._front = self._front.next
        if self._front is None:      # queue became empty
            self._rear = None
        return item`,
      options: [
        "`enqueue` should attach new nodes at `front`, not `rear`.",
        "`dequeue` never resets `_rear` to `None` when the queue empties.",
        "`is_empty` should test `self._rear is None` instead of `_front`.",
        "`dequeue` must free the old node with `del` before returning.",
      ],
      answer: 1,
      explanation:
        "When the last node is dequeued, `_front` becomes `None` but `_rear` still points at the old node. `enqueue` then sees `_rear is not None` and links `new.pdf` onto that unreachable node without setting `_front`. Fix: when `_front` becomes `None`, also set `_rear = None`.",
    },
  ],
  leetcode: [206, 21, 141, 203, 234, 237],
};

export default lesson;
