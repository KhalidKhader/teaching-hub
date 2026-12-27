import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-03",
  number: 3,
  title: "Queues (Circular Array & Linked Queues)",
  subtitle: "The FIFO ADT, wrap-around indexing with (rear + 1) % capacity, and front/rear linked queues",
  chapter: "Ch. 3",
  weeks: "Week 3",
  clos: { official: ["CSLO1"], practiced: ["CSLO2", "CSLO3", "CSLO4"] },
  objectives: [
    "Describe the **Queue ADT** (FIFO) and specify `enqueue`, `dequeue` and `front` with pre/postconditions.",
    "Explain why naive array queues waste time (shifting) or space (drifting front), and how a **circular array** fixes both.",
    "Implement a circular `QueType` with `_front`, `_rear` and `_count`, advancing indexes with `(i + 1) % capacity`.",
    "Implement a **linked queue** with `_front` and `_rear` references, handling the empty ↔ one-item edge cases.",
    "Choose between stacks and queues, and between array and linked queues, for real scheduling problems.",
  ],
  concepts: [
    {
      title: "The Queue ADT: First In, First Out",
      body: `A **queue** is a linear collection where items join at the **rear** and leave from the **front**.

- The first item enqueued is the first item dequeued: **FIFO**.
- Picture the registration office line: new students join the back, and the clerk serves the front.
- Only the front item can be inspected. There is no access by index.

Compare with a stack: a stack changes at **one** end (top), while a queue changes at **two** ends (rear in, front out).`,
      callout: { tone: "tip", text: "Whenever a problem says *in the order they arrived* (jobs, requests, customers, BFS levels), think **queue**." },
    },
    {
      title: "Operation specification",
      body: `| Operation | Category | Precondition | Postcondition |
| --- | --- | --- | --- |
| \`QueType(max_items)\` | Constructor | none | an empty queue exists |
| \`enqueue(item)\` | Transformer | queue not full | item added at the rear; else \`FullQueueError\` |
| \`dequeue()\` | Transformer | queue not empty | front item removed and returned; else \`EmptyQueueError\` |
| \`front()\` | Observer | queue not empty | returns the front item; queue unchanged |
| \`is_empty()\` / \`is_full()\` / \`length()\` | Observer | none | queue unchanged |
| \`make_empty()\` | Transformer | none | queue is empty |`,
    },
    {
      title: "Why not a plain array?",
      body: `**Attempt 1: fixed front.** The front is always index 0, so dequeue must **shift every item left**, which costs O(n). Python's \`lst.pop(0)\` does exactly this behind your back.

**Attempt 2: floating front.** Let \`front\` move right on dequeue. Now dequeue is O(1), but the used region drifts to the right, and soon the queue reports *full* while the left slots sit empty.

**Fix: circular array.** Treat the array as a ring. When an index runs off the end, it **wraps back to 0**:

\`index = (index + 1) % capacity\`

Both enqueue and dequeue become O(1) with no wasted slots.`,
    },
    {
      title: "Our circular convention",
      body: `This course uses the **count convention**:

- \`_front\` = index of the **first** item
- \`_rear\` = index of the **last** item
- \`_count\` = number of items

Start with \`_front = 0\`, \`_rear = capacity - 1\` and \`_count = 0\`, so the first enqueue wraps \`_rear\` to index 0.

| Event | Update |
| --- | --- |
| enqueue | \`_rear = (_rear + 1) % cap\`, store the item, \`_count += 1\` |
| dequeue | read \`_items[_front]\`, clear it, \`_front = (_front + 1) % cap\`, \`_count -= 1\` |
| empty? | \`_count == 0\` |
| full? | \`_count == cap\` |`,
      callout: {
        tone: "info",
        text: "Dale's textbook instead lets `front` point to the slot *before* the first item and reserves one empty slot, so full is `(rear + 1) % cap == front`. Both conventions are correct. Never mix them.",
      },
    },
    {
      title: "Why _count? Full vs. empty look identical",
      body: `Without a counter, \`_front\` and \`_rear\` are in **the same relative position** when the queue is empty and when it is full:

- **Empty** (after dequeuing everything): \`_rear\` is one slot *behind* \`_front\`.
- **Full** (after filling every slot): \`_rear\` is again one slot *behind* \`_front\`.

The indexes alone cannot tell the two states apart. The fixes:
1. Keep a \`_count\` (our choice), **or**
2. Reserve one empty slot (Dale), **or**
3. Keep a boolean \`_full\` flag.`,
    },
    {
      title: "Circular QueType in Python",
      body: `Every index update uses modulo, so \`_rear\` and \`_front\` chase each other around the ring.`,
      code: `class FullQueueError(Exception): pass
class EmptyQueueError(Exception): pass

class QueType:
    def __init__(self, max_items=5):
        self._items = [None] * max_items
        self._max = max_items
        self._front = 0
        self._rear = max_items - 1
        self._count = 0

    def enqueue(self, item):
        if self._count == self._max:
            raise FullQueueError("queue is full")
        self._rear = (self._rear + 1) % self._max
        self._items[self._rear] = item
        self._count += 1

    def dequeue(self):
        if self._count == 0:
            raise EmptyQueueError("queue is empty")
        item = self._items[self._front]
        self._items[self._front] = None
        self._front = (self._front + 1) % self._max
        self._count -= 1
        return item`,
      lang: "python",
    },
    {
      title: "Linked queue: _front and _rear references",
      body: `Nodes run from **front → rear**. Keeping a \`_rear\` reference makes enqueue O(1) with no walking.

**Two edge cases are the whole difficulty:**
- **enqueue into an empty queue:** both \`_front\` and \`_rear\` must point at the new node.
- **dequeue the last node:** after \`_front = _front.next\` becomes \`None\`, you must **also** set \`_rear = None\`. Otherwise \`_rear\` dangles on a removed node.`,
      code: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

class LinkedQueType:
    def __init__(self):
        self._front = None
        self._rear = None

    def enqueue(self, item):
        node = NodeType(item)
        if self._rear is None:          # empty queue
            self._front = node
        else:
            self._rear.next = node      # link after old rear
        self._rear = node

    def dequeue(self):
        if self._front is None:
            raise EmptyQueueError("queue is empty")
        item = self._front.info
        self._front = self._front.next
        if self._front is None:         # removed the last node
            self._rear = None
        return item`,
      lang: "python",
    },
    {
      title: "Cost comparison",
      body: `| Operation | Fixed-front array | Circular array | Linked (front + rear) | Python \`list\` as queue |
| --- | --- | --- | --- | --- |
| enqueue | O(1) | O(1) | O(1) | O(1) amortised \`append\` |
| dequeue | **O(n)** shift | O(1) | O(1) | **O(n)** \`pop(0)\` |
| front | O(1) | O(1) | O(1) | O(1) |
| capacity | fixed | fixed | unbounded | grows |

The circular array is the classic **ring buffer** used in keyboards, network cards and audio drivers. The linked queue suits unbounded waitlists.`,
      callout: { tone: "warn", text: "`lst.pop(0)` looks like one step but shifts every element. It is forbidden in the queue labs." },
    },
    {
      title: "Applications",
      body: `- **Print spooler / job scheduler:** jobs run in submission order.
- **OS CPU scheduling:** round-robin dequeues a process, runs it for one time slice, then enqueues it again.
- **Registration waitlists:** the first student to join gets the next free seat.
- **Breadth-first search** of graphs and trees (Lesson 12 level-order traversal).
- **Keyboard and network buffers:** fixed-size circular queues between a fast producer and a slow consumer.
- **Simulation:** bank tellers and help-desk tickets (*queueing theory*).`,
    },
  ],
  visualizer: "circular-queue",
  visualizerIntro:
    "Enqueue and dequeue on a ring of slots. Watch `rear` wrap from the last index back to 0 via `(rear + 1) % capacity`, and see how `count` tells a full ring from an empty one.",
  demo: {
    title: "Watch a circular queue wrap around",
    intro: "This QueType prints its slots with F (front) and R (rear) markers after each operation. Pay attention to the moment `_rear` jumps from 4 back to 0.",
    starterCode: `class FullQueueError(Exception):
    pass


class EmptyQueueError(Exception):
    pass


class QueType:
    def __init__(self, max_items=5):
        self._items = [None] * max_items
        self._max = max_items
        self._front = 0
        self._rear = max_items - 1
        self._count = 0

    def enqueue(self, item):
        if self._count == self._max:
            raise FullQueueError("queue is full")
        self._rear = (self._rear + 1) % self._max
        self._items[self._rear] = item
        self._count += 1

    def dequeue(self):
        if self._count == 0:
            raise EmptyQueueError("queue is empty")
        item = self._items[self._front]
        self._items[self._front] = None
        self._front = (self._front + 1) % self._max
        self._count -= 1
        return item

    def show(self, label):
        cells = []
        for i in range(self._max):
            mark = ""
            if self._count and i == self._front:
                mark += "F"
            if self._count and i == self._rear:
                mark += "R"
            value = "." if self._items[i] is None else self._items[i]
            cells.append(f"{value}{'(' + mark + ')' if mark else ''}")
        print(f"{label:<16} front={self._front} rear={self._rear} count={self._count} | " + "  ".join(cells))


q = QueType(5)
q.show("new")
for job in ["J1", "J2", "J3", "J4"]:
    q.enqueue(job)
q.show("4 jobs queued")
print("printing", q.dequeue(), "and", q.dequeue())
q.show("after 2 dequeues")
q.enqueue("J5")
q.show("enqueue J5")
q.enqueue("J6")
q.show("enqueue J6 (wrap!)")
q.enqueue("J7")
q.show("enqueue J7 (full)")
`,
    activity: [
      "Run it. Which operation makes `rear` wrap from 4 back to 0? Write the arithmetic `(4 + 1) % 5` on the board.",
      "After `enqueue J7`, `front` and `rear` sit next to each other. Draw the same picture for an **empty** queue. How does `count` save us?",
      "Add `q.enqueue('J8')` at the end. What happens, and which precondition was violated?",
      "Replace the modulo in `enqueue` with `self._rear = self._rear + 1`. Run it again and explain the error message.",
      "Pair discussion: a round-robin CPU scheduler dequeues a process and enqueues it again after its time slice. Why is a circular array a good fit?",
    ],
  },
  check: {
    question: "A circular queue has capacity 6 and `_rear = 5`. At which index will the next enqueued item be stored?",
    options: ["6", "0", "5", "It raises an IndexError"],
    answer: 1,
    explanation: "`(5 + 1) % 6 = 0`. The rear wraps around to the first slot, provided the queue isn't full (`_count < 6`).",
  },
  labs: [
    {
      id: "ds-03-lab1",
      filename: "circular_queue.py",
      title: "Circular Ring-Buffer Queue",
      scenario: `The campus network lab captures packets into a **fixed-size ring buffer** so memory never grows. Implement \`QueType\` on a circular array using the course convention: \`_front\` = index of the first item, \`_rear\` = index of the last item, and \`_count\` = number of items.

The tests inspect \`_front\` and \`_rear\` directly after the indexes wrap around, so the index arithmetic must be exact.`,
      tasks: [
        "`__init__(max_items)`: `[None] * max_items`, `_front = 0`, `_rear = max_items - 1`, `_count = 0`.",
        "`enqueue(item)`: advance `_rear` with `% max_items`, store the item, update `_count`. Raise `FullQueueError` when full.",
        "`dequeue()`: return the front item, clear its slot to `None`, and advance `_front` with modulo. Raise `EmptyQueueError` when empty.",
        "`front()`: observer, raises `EmptyQueueError` when empty. Also `is_empty()`, `is_full()`, `length()`.",
        "`make_empty()`: clear all slots and reset the indexes and count to their initial values.",
        "`to_list()`: items from front to rear as a new Python list, built by walking the ring with modulo (for testing only).",
      ],
      starterCode: `class FullQueueError(Exception):
    pass


class EmptyQueueError(Exception):
    pass


class QueType:
    def __init__(self, max_items=5):
        # TODO: fixed array, _max, _front = 0, _rear = max_items - 1, _count = 0
        pass

    def is_empty(self):
        pass

    def is_full(self):
        pass

    def length(self):
        pass

    def enqueue(self, item):
        # rear = (rear + 1) % max
        pass

    def dequeue(self):
        # read front, clear slot, front = (front + 1) % max
        pass

    def front(self):
        pass

    def make_empty(self):
        pass

    def to_list(self):
        # walk _count steps from _front using modulo
        pass


q = QueType(4)
for x in [10, 20, 30]:
    q.enqueue(x)
print(q.dequeue(), q.to_list())
`,
      tests: `q = QueType(4)
check("new queue is empty", lambda: q.is_empty() and q.length() == 0)
check("initial _front is 0", lambda: q._front, 0)
check("initial _rear is max_items - 1", lambda: q._rear, 3)
check_raises("dequeue empty raises EmptyQueueError", lambda: q.dequeue(), EmptyQueueError)
check_raises("front empty raises EmptyQueueError", lambda: q.front(), EmptyQueueError)
for x in [10, 20, 30, 40]:
    q.enqueue(x)
check("full after 4 enqueues", lambda: q.is_full() and q.length() == 4)
check("_rear at last index", lambda: q._rear, 3)
check_raises("enqueue full raises FullQueueError", lambda: q.enqueue(50), FullQueueError)
check("front is first enqueued", lambda: q.front(), 10)
check("dequeue is FIFO", lambda: [q.dequeue(), q.dequeue()], [10, 20])
check("_front advanced to 2", lambda: q._front, 2)
check("dequeued slots cleared", lambda: q._items[0] is None and q._items[1] is None)
q.enqueue(50)
check("rear wraps to index 0", lambda: q._rear, 0)
check("value stored at index 0", lambda: q._items[0], 50)
q.enqueue(60)
check("rear advances to index 1", lambda: q._rear, 1)
check("to_list follows the ring", lambda: q.to_list(), [30, 40, 50, 60])
check("full again after wrap", lambda: q.is_full())
check("drain in FIFO order", lambda: [q.dequeue() for _ in range(4)], [30, 40, 50, 60])
check("front wrapped to index 2", lambda: q._front, 2)
check("empty after draining", lambda: q.is_empty() and q.to_list() == [])
for x in "abc":
    q.enqueue(x)
q.make_empty()
check("make_empty resets state", lambda: (q._front, q._rear, q._count), (0, 3, 0))
check("make_empty clears slots", lambda: q._items, [None, None, None, None])
check("capacity stays fixed", lambda: len(q._items), 4)
`,
      solutionCode: `class FullQueueError(Exception):
    pass


class EmptyQueueError(Exception):
    pass


class QueType:
    def __init__(self, max_items=5):
        self._items = [None] * max_items
        self._max = max_items
        self._front = 0
        self._rear = max_items - 1
        self._count = 0

    def is_empty(self):
        return self._count == 0

    def is_full(self):
        return self._count == self._max

    def length(self):
        return self._count

    def enqueue(self, item):
        if self.is_full():
            raise FullQueueError("queue is full")
        self._rear = (self._rear + 1) % self._max
        self._items[self._rear] = item
        self._count += 1

    def dequeue(self):
        if self.is_empty():
            raise EmptyQueueError("queue is empty")
        item = self._items[self._front]
        self._items[self._front] = None
        self._front = (self._front + 1) % self._max
        self._count -= 1
        return item

    def front(self):
        if self.is_empty():
            raise EmptyQueueError("queue is empty")
        return self._items[self._front]

    def make_empty(self):
        for i in range(self._max):
            self._items[i] = None
        self._front = 0
        self._rear = self._max - 1
        self._count = 0

    def to_list(self):
        out = [None] * self._count
        index = self._front
        for k in range(self._count):
            out[k] = self._items[index]
            index = (index + 1) % self._max
        return out


q = QueType(4)
for x in [10, 20, 30]:
    q.enqueue(x)
print(q.dequeue(), q.to_list())
`,
      forbidden: [
        { pattern: ".append(", message: "The ring is fixed-size: store at `self._items[self._rear]` instead of appending." },
        { pattern: ".pop(", message: "`pop(0)` shifts every element (O(n)). Advance `_front` with modulo instead." },
        { pattern: ".insert(", message: "No `insert`: a queue only changes at its two ends." },
        { pattern: "deque(", message: "Implement the ring buffer yourself instead of using `collections.deque`." },
        { pattern: "collections", message: "No `collections` module: this lab is about building the queue yourself." },
      ],
    },
    {
      id: "ds-03-lab2",
      filename: "registration_waitlist.py",
      title: "Course Registration Waitlist (Linked Queue)",
      scenario: `During add/drop week, popular sections fill up instantly. Build the registrar's **waitlist**: a linked queue of student IDs. When an enrolled student drops, the student at the **front** of the waitlist is promoted automatically.

The waitlist has no fixed size, so implement \`LinkedQueType\` with \`_front\`/\`_rear\` node references. Then build \`CourseSection\` on top of it. The enrolled roster may be an ordinary Python list.`,
      tasks: [
        "`LinkedQueType`: `enqueue`, `dequeue` (raises `EmptyQueueError`), `front`, `is_empty`, `length`, `to_list` (front → rear). Set `_rear = None` when the last node leaves.",
        "`CourseSection(name, capacity)` keeps `enrolled` (a list) and `waitlist` (your `LinkedQueType`).",
        "`register(student_id)` returns `\"ENROLLED\"` if a seat is free, `\"WAITLISTED\"` otherwise, and `\"DUPLICATE\"` if the student is already enrolled or waitlisted.",
        "`position(student_id)`: 1-based position in the waitlist, or 0 if absent.",
        "`drop(student_id)`: if enrolled, remove the student and promote the waitlist front (return the promoted ID, or `None`). If waitlisted, remove them from the queue by **rotating**: dequeue each item once and re-enqueue all except the dropped one. Return `None`. Raise `ValueError` if the student is not found.",
      ],
      starterCode: `class EmptyQueueError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class LinkedQueType:
    def __init__(self):
        # TODO: _front, _rear, _length
        pass

    def is_empty(self):
        pass

    def length(self):
        pass

    def enqueue(self, item):
        pass

    def dequeue(self):
        # remember: removing the last node must also reset _rear
        pass

    def front(self):
        pass

    def to_list(self):
        pass


class CourseSection:
    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.enrolled = []
        self.waitlist = LinkedQueType()

    def register(self, student_id):
        pass

    def position(self, student_id):
        pass

    def drop(self, student_id):
        pass


cs = CourseSection("DS-240112030 S1", 2)
for sid in ["S1", "S2", "S3", "S4"]:
    print(sid, cs.register(sid))
print("promoted:", cs.drop("S1"))
`,
      tests: `q = LinkedQueType()
check("new queue empty", lambda: q.is_empty() and q.length() == 0)
check_raises("dequeue empty raises", lambda: q.dequeue(), EmptyQueueError)
q.enqueue("A")
check("single item: front and rear are the same node", lambda: q._front is q._rear)
check("dequeue single item", lambda: q.dequeue(), "A")
check("rear reset to None after last dequeue", lambda: q._rear is None and q._front is None)
q.enqueue("B"); q.enqueue("C"); q.enqueue("D")
check("FIFO to_list", lambda: q.to_list(), ["B", "C", "D"])
check("rear node holds last item", lambda: q._rear.info, "D")
check("front observer", lambda: q.front(), "B")

cs = CourseSection("DS", 2)
check("first student enrolled", lambda: cs.register("S1"), "ENROLLED")
check("second student enrolled", lambda: cs.register("S2"), "ENROLLED")
check("third student waitlisted", lambda: cs.register("S3"), "WAITLISTED")
cs.register("S4"); cs.register("S5")
check("duplicate enrolled", lambda: cs.register("S1"), "DUPLICATE")
check("duplicate waitlisted", lambda: cs.register("S4"), "DUPLICATE")
check("waitlist position", lambda: cs.position("S4"), 2)
check("position of absent student", lambda: cs.position("S9"), 0)
check("drop enrolled promotes waitlist front", lambda: cs.drop("S1"), "S3")
check("roster after promotion", lambda: cs.enrolled, ["S2", "S3"])
check("waitlist after promotion", lambda: cs.waitlist.to_list(), ["S4", "S5"])
check("drop from waitlist returns None", lambda: cs.drop("S5"), None)
check("waitlist keeps order after rotation", lambda: cs.waitlist.to_list(), ["S4"])
check("rear updated after removing last waitlisted", lambda: cs.waitlist._rear.info, "S4")
check_raises("drop unknown raises ValueError", lambda: cs.drop("S9"), ValueError)
cs.drop("S4")
check("drop enrolled with empty waitlist returns None", lambda: cs.drop("S2"), None)
check("roster after drop", lambda: cs.enrolled, ["S3"])
`,
      solutionCode: `class EmptyQueueError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class LinkedQueType:
    def __init__(self):
        self._front = None
        self._rear = None
        self._length = 0

    def is_empty(self):
        return self._front is None

    def length(self):
        return self._length

    def enqueue(self, item):
        node = NodeType(item)
        if self._rear is None:
            self._front = node
        else:
            self._rear.next = node
        self._rear = node
        self._length += 1

    def dequeue(self):
        if self.is_empty():
            raise EmptyQueueError("queue is empty")
        item = self._front.info
        self._front = self._front.next
        if self._front is None:
            self._rear = None
        self._length -= 1
        return item

    def front(self):
        if self.is_empty():
            raise EmptyQueueError("queue is empty")
        return self._front.info

    def to_list(self):
        out = []
        node = self._front
        while node is not None:
            out.append(node.info)
            node = node.next
        return out


class CourseSection:
    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.enrolled = []
        self.waitlist = LinkedQueType()

    def register(self, student_id):
        if student_id in self.enrolled or self.position(student_id) > 0:
            return "DUPLICATE"
        if len(self.enrolled) < self.capacity:
            self.enrolled.append(student_id)
            return "ENROLLED"
        self.waitlist.enqueue(student_id)
        return "WAITLISTED"

    def position(self, student_id):
        pos = 1
        node = self.waitlist._front
        while node is not None:
            if node.info == student_id:
                return pos
            pos += 1
            node = node.next
        return 0

    def drop(self, student_id):
        if student_id in self.enrolled:
            self.enrolled.remove(student_id)
            if not self.waitlist.is_empty():
                promoted = self.waitlist.dequeue()
                self.enrolled.append(promoted)
                return promoted
            return None
        if self.position(student_id) > 0:
            for _ in range(self.waitlist.length()):
                sid = self.waitlist.dequeue()
                if sid != student_id:
                    self.waitlist.enqueue(sid)
            return None
        raise ValueError(f"{student_id} is not registered in {self.name}")


cs = CourseSection("DS-240112030 S1", 2)
for sid in ["S1", "S2", "S3", "S4"]:
    print(sid, cs.register(sid))
print("promoted:", cs.drop("S1"))
`,
      forbidden: [
        { pattern: "deque(", message: "Build the waitlist on your own `LinkedQueType`, not `collections.deque`." },
        { pattern: "collections", message: "No `collections` module: use your linked queue." },
        { pattern: ".pop(0", message: "`pop(0)` is an O(n) shift: dequeue from your linked queue instead." },
        { pattern: ".insert(0", message: "`insert(0, x)` is an O(n) shift: enqueue at the rear instead." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "A circular queue (count convention) has capacity 5, `_front = 3`, `_rear = 4`, `_count = 2`. After one `enqueue('X')`, what are `_rear` and `_count`?",
      options: ["`_rear = 5`, `_count = 3`", "`_rear = 0`, `_count = 3`", "`_rear = 4`, `_count = 3`", "FullQueueError is raised"],
      answer: 1,
      explanation: "`(4 + 1) % 5 = 0`, so the rear wraps to index 0. Index 5 does not exist. The queue has 3 of 5 slots used, so it is not full.",
    },
    {
      kind: "mcq",
      prompt: "Why does our circular `QueType` keep a separate `_count` field?",
      options: [
        "To make `dequeue` O(1) instead of O(n)",
        "`_front` and `_rear` alone cannot tell full from empty",
        "Because Python lists don't know their own length",
        "To allow the queue to grow beyond `max_items`",
      ],
      answer: 1,
      explanation:
        "In both the full and the empty state, `_rear` sits one slot behind `_front`, so the indexes alone are ambiguous. `_count` (or Dale's reserved empty slot) settles it.",
    },
    {
      kind: "mcq",
      prompt: "A linked queue holds exactly one node. `dequeue()` runs `item = self._front.info` and `self._front = self._front.next`. What else **must** happen?",
      options: [
        "`self._front.next = None`",
        "`self._rear = None`",
        "`self._rear = self._rear.next`",
        "Nothing; the queue is now correctly empty",
      ],
      answer: 1,
      explanation:
        "`_rear` still references the removed node. The next `enqueue` would see `_rear is not None` and link the new node after the dead one, leaving `_front` as `None`. Always reset `_rear` when the queue becomes empty.",
    },
    {
      kind: "mcq",
      prompt: "A student implements a queue with a Python list using `append(x)` for enqueue and `pop(0)` for dequeue. What is the cost of dequeue on a queue of n items?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      answer: 2,
      explanation:
        "`pop(0)` removes index 0 and shifts the remaining n-1 references left, which is O(n). This is exactly the fixed-front array problem that the circular array solves.",
    },
    {
      kind: "tf",
      prompt: "In a linked queue that keeps both `_front` and `_rear` references, `enqueue` and `dequeue` are both O(1).",
      answer: true,
      explanation:
        "`enqueue` links the new node after `_rear`, and `dequeue` moves `_front` to the next node. Neither walks the list. A queue **without** a rear reference would need an O(n) walk to enqueue.",
    },
    {
      kind: "short",
      prompt:
        "A university wants (a) a **keyboard input buffer** inside a lab microcontroller with 64 bytes of RAM reserved, and (b) the **add/drop waitlist** for every course section. Recommend a queue implementation for each and justify it.",
      modelAnswer: `**(a) Keyboard buffer → circular array queue.** The maximum size is known and small. Memory must be allocated once and must never grow, and every operation is O(1) with no per-item reference overhead. When the ring is full, the device simply rejects or drops keystrokes (\`FullQueueError\`).

**(b) Waitlist → linked queue.** The number of waiting students is unpredictable and can spike during add/drop. A linked queue grows and shrinks one node at a time, never reports a false *full*, and still gives O(1) enqueue/dequeue through its \`_front\`/\`_rear\` references. The extra \`next\` reference per student is a negligible cost on a server.`,
      rubric: [
        "Circular array for the fixed-memory buffer",
        "Justifies with fixed/known capacity and no growth or allocation",
        "Linked queue for the waitlist",
        "Justifies with unknown/variable size and O(1) ops via front/rear",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It uses a circular queue with capacity 3.",
      code: `cap = 3
items = [None] * cap
front, rear, count = 0, cap - 1, 0

def enqueue(x):
    global rear, count
    rear = (rear + 1) % cap
    items[rear] = x
    count += 1

def dequeue():
    global front, count
    x = items[front]
    items[front] = None
    front = (front + 1) % cap
    count -= 1
    return x

enqueue("A"); enqueue("B"); enqueue("C")
print(dequeue(), dequeue())
enqueue("D"); enqueue("E")
print(items, front, rear, count)
print(dequeue())`,
      answer: `A B
['D', 'E', 'C'] 2 1 3
C`,
      explanation:
        "A, B and C fill indexes 0–2. Two dequeues return A and B, and front moves to 2. D wraps to index 0 and E goes to index 1, so the array is ['D','E','C'] with front=2, rear=1 and count=3. The next dequeue serves C from index 2.",
    },
    {
      kind: "bugfix",
      prompt:
        "This queue starts with `_rear = -1`. It accepts the first `max_items` enqueues, but after a few dequeues the next `enqueue` crashes with `IndexError: list assignment index out of range`, even though `_count < max_items`. What is the bug?",
      buggyCode: `class QueType:
    def __init__(self, max_items=4):
        self._items = [None] * max_items
        self._max = max_items
        self._front = 0
        self._rear = -1
        self._count = 0

    def enqueue(self, item):
        if self._count == self._max:
            raise OverflowError("queue is full")
        self._rear = self._rear + 1
        self._items[self._rear] = item
        self._count += 1

    def dequeue(self):
        item = self._items[self._front]
        self._items[self._front] = None
        self._front = (self._front + 1) % self._max
        self._count -= 1
        return item`,
      fixedCode: `class QueType:
    def __init__(self, max_items=4):
        self._items = [None] * max_items
        self._max = max_items
        self._front = 0
        self._rear = -1
        self._count = 0

    def enqueue(self, item):
        if self._count == self._max:
            raise OverflowError("queue is full")
        self._rear = (self._rear + 1) % self._max   # wrap around the ring
        self._items[self._rear] = item
        self._count += 1

    def dequeue(self):
        item = self._items[self._front]
        self._items[self._front] = None
        self._front = (self._front + 1) % self._max
        self._count -= 1
        return item`,
      options: [
        "`_count` should be compared with `self._max - 1` in `enqueue`.",
        "`_rear` advances with `+ 1` but never wraps around with `% self._max`.",
        "`dequeue` must also decrement `_rear`.",
        "`_rear` must be initialised to `max_items - 1`; `-1` is invalid.",
      ],
      answer: 1,
      explanation:
        "After 4 enqueues `_rear` is 3. Two dequeues free slots 0 and 1, but the next enqueue sets `_rear = 4` and indexes past the end. With modulo, `(3 + 1) % 4 = 0` reuses the freed slot. Starting at -1 is fine because `(-1 + 1) % max = 0`.",
    },
  ],
  leetcode: [232, 225, 622],
};

export default lesson;
