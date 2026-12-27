import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-06",
  number: 6,
  title: "Unsorted & Sorted Array-Based Lists (List ADT)",
  subtitle: "Dale's UnsortedType and SortedType on a fixed array: explicit shifting, binary search and the iterator",
  chapter: "Ch. 6",
  weeks: "Week 8",
  clos: { official: ["CSLO2", "CSLO3"], practiced: ["CSLO1", "CSLO4"] },
  objectives: [
    "Specify the **List ADT** (put_item, get_item, delete_item, iterator, …) with its operation categories and pre/postconditions.",
    "Implement **UnsortedType** on a fixed array, where delete fills the hole with the last item.",
    "Implement **SortedType** with **explicit right/left shifting** and count the shifts.",
    "Use **binary search** in `get_item` for a sorted array and count its comparisons.",
    "Choose between unsorted and sorted lists from the mix of operations an application performs.",
  ],
  concepts: [
    {
      title: "The List ADT (Dale, Ch. 3/6)",
      body: `A **list** is a homogeneous collection with a **linear** relationship: every item except the first has a unique predecessor, and every item except the last has a unique successor.

- **Unsorted list:** no ordering of items by key. The order is whatever insertion produced.
- **Sorted list:** items are kept in order by **key** (e.g. student ID).
- **Key:** the attribute used to identify and order items.

Both share the same interface. Only the internal rules differ.`,
    },
    {
      title: "List ADT operations by category",
      body: `| Category | Operation | Pre / postcondition |
| --- | --- | --- |
| Constructor | \`UnsortedType(max_items)\` | post: empty list |
| Transformer | \`make_empty()\` | post: length = 0 |
| Transformer | \`put_item(item)\` | pre: not full, key not present · post: item in list |
| Transformer | \`delete_item(item)\` | pre: item's key present · post: removed |
| Observer | \`is_full()\`, \`get_length()\` | none · state unchanged |
| Observer | \`get_item(item)\` | post: returns \`(stored_item, found)\` |
| Iterator | \`reset_list()\`, \`get_next_item()\` | post: current position moves forward |

\`get_item\` returns a **pair**, like Dale's reference parameter \`bool& found\`.`,
    },
    {
      title: "UnsortedType: fixed array + _length",
      body: `Order does not matter, so:
- **put_item** writes at index \`_length\`: O(1)
- **get_item** is a sequential search: O(n)
- **delete_item** searches, then moves the **last** item into the hole: O(n) search + O(1) fill, with no shifting`,
      code: `class UnsortedType:
    def __init__(self, max_items=10):
        self._info = [None] * max_items
        self._length = 0
        self._current_pos = -1

    def put_item(self, item):
        self._info[self._length] = item
        self._length += 1

    def delete_item(self, item):
        location = 0
        while self._info[location] != item:   # pre: item is present
            location += 1
        self._info[location] = self._info[self._length - 1]
        self._info[self._length - 1] = None
        self._length -= 1`,
      lang: "python",
    },
    {
      title: "SortedType.put_item: find, shift right, insert",
      body: `To keep the array sorted, inserting is a three-step job:
1. **Find** the first index \`loc\` whose item is larger than the new one.
2. **Shift right** every item from the end back to \`loc\`. Go **from the end backwards**, or you overwrite data.
3. **Write** the new item at \`loc\` and increase \`_length\`.

Inserting at the front of n items shifts **all n** of them, so put_item is O(n).`,
      code: `def put_item(self, item):
    loc = 0
    while loc < self._length and self._info[loc] <= item:
        loc += 1
    for i in range(self._length, loc, -1):   # right-to-left!
        self._info[i] = self._info[i - 1]
    self._info[loc] = item
    self._length += 1`,
      lang: "python",
      callout: { tone: "warn", text: "Shifting **left-to-right** while moving items right copies `info[loc]` into every slot. Always start at the end." },
    },
    {
      title: "SortedType.delete_item: find, shift left",
      body: `Deleting from a sorted array must **preserve the order**, so we can't move the last item into the hole. Instead:
1. Find the item's index \`loc\`.
2. **Shift left** every item after it, going **left-to-right**: \`info[i] = info[i + 1]\`.
3. Clear the old last slot and decrease \`_length\`.

Deleting the first of n items shifts n − 1 items: O(n).`,
      code: `def delete_item(self, item):
    loc = 0
    while self._info[loc] != item:
        loc += 1
    for i in range(loc, self._length - 1):   # left-to-right
        self._info[i] = self._info[i + 1]
    self._info[self._length - 1] = None
    self._length -= 1`,
      lang: "python",
    },
    {
      title: "Binary search in get_item",
      body: `A sorted array allows **random access** to the middle, so \`get_item\` can halve the search range each step:

- compare with \`info[mid]\`
- smaller → search \`first .. mid-1\`; larger → search \`mid+1 .. last\`; equal → found

| n | worst-case comparisons ≈ ⌊log₂ n⌋ + 1 |
| --- | --- |
| 7 | 3 |
| 1,000 | 10 |
| 1,000,000 | 20 |`,
      code: `def get_item(self, item):
    first, last = 0, self._length - 1
    while first <= last:
        mid = (first + last) // 2
        if item < self._info[mid]:
            last = mid - 1
        elif item > self._info[mid]:
            first = mid + 1
        else:
            return self._info[mid], True
    return item, False`,
      lang: "python",
    },
    {
      title: "The iterator: reset_list / get_next_item",
      body: `Dale's lists expose a simple iterator so clients can visit every item **without** touching the array:

- \`reset_list()\`: set \`_current_pos = -1\`
- \`get_next_item()\`: advance \`_current_pos\` and return that item

The client loop looks like this:`,
      code: `roster.reset_list()
for _ in range(roster.get_length()):
    student = roster.get_next_item()
    print(student)`,
      lang: "python",
      callout: { tone: "info", text: "Don't modify the list (put/delete) in the middle of an iteration. The current position becomes meaningless." },
    },
    {
      title: "Unsorted vs. sorted array list: costs",
      body: `| Operation | UnsortedType | SortedType |
| --- | --- | --- |
| put_item | **O(1)** (write at end) | O(n) (find + shift right) |
| get_item | O(n) sequential | **O(log n)** binary search |
| delete_item | O(n) search + O(1) fill | O(log n) find + O(n) shift left |
| print in key order | O(n log n) (must sort a copy) | **O(n)** |

**Rule of thumb:** many inserts and few lookups → unsorted. Many lookups or ordered reports → sorted.`,
    },
    {
      title: "Common array-list mistakes",
      body: `- Shifting in the **wrong direction** (right shifts must run right-to-left).
- Forgetting to update \`_length\`, or using \`len(self._info)\` (the capacity!) as the length.
- Not checking \`is_full()\` before \`put_item\`, which raises an IndexError on the fixed array.
- Leaving a stale copy in the old last slot instead of clearing it to \`None\`.
- Using \`list.insert\`, \`list.sort\` or \`list.remove\`. That is the **Python** list doing the work, not your ADT.`,
      callout: { tone: "tip", text: "Trace on paper with a 5-slot array: insert at the front, the middle and the end, then delete from all three." },
    },
  ],
  visualizer: "sorted-array-list",
  visualizerIntro:
    "Insert and delete in a sorted fixed-capacity array. Watch elements shift right (insert) or left (delete) one at a time while the shift counter climbs. Try inserting at the front versus the end.",
  demo: {
    title: "SortedType with a shift counter",
    intro: "This sorted array list counts every element it moves. Run it and compare inserting small values with inserting large values.",
    starterCode: `class SortedType:
    def __init__(self, max_items=8):
        self._info = [None] * max_items
        self._length = 0
        self.shifts = 0

    def put_item(self, item):
        loc = 0
        while loc < self._length and self._info[loc] <= item:
            loc += 1
        for i in range(self._length, loc, -1):     # shift right, from the end
            self._info[i] = self._info[i - 1]
            self.shifts += 1
        self._info[loc] = item
        self._length += 1

    def get_item(self, item):
        first, last = 0, self._length - 1
        comparisons = 0
        while first <= last:
            mid = (first + last) // 2
            comparisons += 1
            if item < self._info[mid]:
                last = mid - 1
            elif item > self._info[mid]:
                first = mid + 1
            else:
                return True, comparisons
        return False, comparisons


grades = SortedType()
for g in [72, 95, 60, 88, 55]:
    before = grades.shifts
    grades.put_item(g)
    print(f"put {g:3d}: {grades._info}  (+{grades.shifts - before} shifts)")

print("total shifts:", grades.shifts)
print("find 88 ->", grades.get_item(88))
print("find 70 ->", grades.get_item(70))
`,
    activity: [
      "Run the code. Which insertion caused the most shifts, and why?",
      "Change the input to `[55, 60, 72, 88, 95]` (already sorted). How many shifts now? What about `[95, 88, 72, 60, 55]`?",
      "Add `delete_item(item)` that shifts **left** and counts shifts. Delete 55, then 95. Which one is free?",
      "Pair discussion: you store 1,000 sorted student IDs. Roughly how many comparisons does `get_item` need in the worst case? How many shifts does inserting the smallest ID cost?",
    ],
  },
  check: {
    question: "A sorted array list holds `[10, 20, 30, 40, None]` (length 4). How many elements must shift to insert `15`?",
    options: ["0", "1", "3", "4"],
    answer: 2,
    explanation: "15 belongs at index 1, so 40, 30 and 20 each move one slot right (3 shifts, from the end backwards), and then 15 is written at index 1.",
  },
  labs: [
    {
      id: "ds-06-lab1",
      filename: "sorted_array_list.py",
      title: "SortedType with Explicit Shifting + Binary Search",
      scenario: `The registrar keeps the **graduation candidate list** sorted by student ID in a fixed-capacity array, so reports print in order and lookups are fast.

Implement Dale's **SortedType** from scratch. Every element moved during insert or delete adds 1 to \`self.shift_count\`. \`get_item\` uses **binary search** and records the number of loop iterations in \`self.last_comparisons\`.`,
      tasks: [
        "`__init__(max_items)`: `_info = [None] * max_items`, `_length = 0`, `_current_pos = -1`, `shift_count = 0`, `last_comparisons = 0`.",
        "`put_item(item)`: raise `FullListError` if full. Insert **after** any equal items, shifting right from the end. Count every move.",
        "`delete_item(item)`: delete the first occurrence by shifting left, clear the old last slot, count every move. Return True/False.",
        "`get_item(item)`: binary search → `(stored_item, True)` or `(item, False)`. Set `last_comparisons` to the number of iterations.",
        "Observers `is_full()`, `get_length()`. Transformer `make_empty()`.",
        "Iterator `reset_list()` / `get_next_item()`: raise `IndexError` past the end.",
        "`to_list()` returns the items in order (for testing).",
      ],
      starterCode: `class FullListError(Exception):
    pass


class SortedType:
    def __init__(self, max_items=10):
        self._info = [None] * max_items
        self._length = 0
        self._current_pos = -1
        self.shift_count = 0
        self.last_comparisons = 0

    def is_full(self):
        pass

    def get_length(self):
        pass

    def make_empty(self):
        pass

    def put_item(self, item):
        # 1) find loc  2) shift right from the END  3) write item
        pass

    def delete_item(self, item):
        # find, shift left, clear old last slot
        pass

    def get_item(self, item):
        # binary search; return (stored, True) or (item, False)
        pass

    def reset_list(self):
        pass

    def get_next_item(self):
        pass

    def to_list(self):
        pass


ids = SortedType(8)
for sid in [50, 20, 40, 10, 30]:
    ids.put_item(sid)
print(ids.to_list(), "shifts:", ids.shift_count)
`,
      tests: `s = SortedType(8)
check("new list empty", lambda: s.get_length() == 0 and s.to_list() == [])
for x in [50, 20, 40, 10, 30]:
    s.put_item(x)
check("items kept sorted", lambda: s.to_list(), [10, 20, 30, 40, 50])
check("shift count after 5 inserts", lambda: s.shift_count, 7)
check("get_length", lambda: s.get_length(), 5)
check("get_item found", lambda: s.get_item(40), (40, True))
check("get_item missing", lambda: s.get_item(35), (35, False))
check("delete first returns True", lambda: s.delete_item(10), True)
check("order kept after delete", lambda: s.to_list(), [20, 30, 40, 50])
check("delete shifted 4 elements left", lambda: s.shift_count, 11)
check("old last slot cleared", lambda: s._info[4] is None)
s.delete_item(50)
check("deleting last element shifts nothing", lambda: (s.to_list(), s.shift_count), ([20, 30, 40], 11))
check("delete missing returns False", lambda: s.delete_item(99), False)

t = SortedType(3)
for x in [1, 2, 3]:
    t.put_item(x)
check("appending in order needs 0 shifts", lambda: t.shift_count, 0)
check("is_full at capacity", lambda: t.is_full())
check_raises("put_item when full raises", lambda: t.put_item(4), FullListError)

b = SortedType(7)
for x in [7, 1, 6, 2, 5, 3, 4]:
    b.put_item(x)
worst = 0
for x in range(0, 9):
    b.get_item(x)
    worst = max(worst, b.last_comparisons)
check("binary search on 7 items needs <= 3 comparisons", lambda: worst <= 3)

d = SortedType(5)
d.put_item(5); d.put_item(5); d.put_item(2)
check("duplicates allowed and ordered", lambda: d.to_list(), [2, 5, 5])
d.reset_list()
check("iterator visits in order", lambda: [d.get_next_item() for _ in range(3)], [2, 5, 5])
check_raises("iterator past end raises", lambda: d.get_next_item(), IndexError)
d.make_empty()
check("make_empty", lambda: d.get_length() == 0 and d.to_list() == [])
`,
      solutionCode: `class FullListError(Exception):
    pass


class SortedType:
    def __init__(self, max_items=10):
        self._info = [None] * max_items
        self._length = 0
        self._current_pos = -1
        self.shift_count = 0
        self.last_comparisons = 0

    def is_full(self):
        return self._length == len(self._info)

    def get_length(self):
        return self._length

    def make_empty(self):
        for i in range(self._length):
            self._info[i] = None
        self._length = 0
        self._current_pos = -1

    def put_item(self, item):
        if self.is_full():
            raise FullListError("list is full")
        loc = 0
        while loc < self._length and self._info[loc] <= item:
            loc += 1
        for i in range(self._length, loc, -1):
            self._info[i] = self._info[i - 1]
            self.shift_count += 1
        self._info[loc] = item
        self._length += 1

    def delete_item(self, item):
        loc = 0
        while loc < self._length and self._info[loc] != item:
            loc += 1
        if loc == self._length:
            return False
        for i in range(loc, self._length - 1):
            self._info[i] = self._info[i + 1]
            self.shift_count += 1
        self._info[self._length - 1] = None
        self._length -= 1
        return True

    def get_item(self, item):
        first, last = 0, self._length - 1
        self.last_comparisons = 0
        while first <= last:
            mid = (first + last) // 2
            self.last_comparisons += 1
            if item < self._info[mid]:
                last = mid - 1
            elif item > self._info[mid]:
                first = mid + 1
            else:
                return self._info[mid], True
        return item, False

    def reset_list(self):
        self._current_pos = -1

    def get_next_item(self):
        if self._current_pos + 1 >= self._length:
            raise IndexError("no more items")
        self._current_pos += 1
        return self._info[self._current_pos]

    def to_list(self):
        return [self._info[i] for i in range(self._length)]


ids = SortedType(8)
for sid in [50, 20, 40, 10, 30]:
    ids.put_item(sid)
print(ids.to_list(), "shifts:", ids.shift_count)
`,
      forbidden: [
        { pattern: ".insert(", message: "Shift the elements right yourself instead of `list.insert`: that is the whole point of the lab." },
        { pattern: ".append(", message: "The array is fixed: write into `self._info[...]` instead of appending." },
        { pattern: ".pop(", message: "Shift left yourself and clear the slot to `None` instead of `list.pop`." },
        { pattern: ".sort(", message: "Keep the list sorted on every insert. Never 'append then sort'." },
        { pattern: "sorted(", message: "Keep the list sorted on every insert. Never call `sorted`." },
        { pattern: ".index(", message: "Write the search loop yourself instead of `list.index`." },
        { pattern: ".remove(", message: "Write the find-and-shift-left logic yourself instead of `list.remove`." },
        { pattern: "bisect", message: "Write the binary search yourself instead of using the `bisect` module." },
      ],
    },
    {
      id: "ds-06-lab2",
      filename: "unsorted_array_list.py",
      title: "Course Registration Roster (UnsortedType) + Merging Sorted Arrays",
      scenario: `The CS240 section roster has a fixed number of seats. Students enroll and drop in any order, so the roster is an **unsorted** array list. Dropping a student moves the **last** student into the empty seat (O(1) fill, no shifting).

At the end of registration, two sections' **sorted** ID lists are merged into one sorted list for the final-exam seating plan, with no sorting allowed.`,
      tasks: [
        "`Student(sid, name)`: `__eq__` compares **only** `sid`, so `Student(1001, \"\")` matches the stored record.",
        "`UnsortedType(max_items)`: `put_item` (raise `FullListError`), `get_item(item) -> (stored, found)`, `delete_item(item) -> bool` (move the last item into the hole, clear the old slot), `is_full`, `get_length`, `make_empty`, `reset_list`, `get_next_item`, `to_list`.",
        "`enroll(roster, student)`: return `\"DUPLICATE\"` if the ID is already enrolled, `\"FULL\"` if no seat is left, else put the student and return `\"ENROLLED\"`.",
        "`drop(roster, sid)`: remove the student with that ID; return True/False.",
        "`roster_names(roster)`: return the names in roster order using **only** `reset_list` / `get_next_item`.",
        "`merge_sorted_arrays(a, b)`: merge two sorted Python lists into a new sorted list using two indices and a preallocated `[None] * (len(a) + len(b))` result. Don't modify the inputs.",
      ],
      starterCode: `class FullListError(Exception):
    pass


class Student:
    def __init__(self, sid, name):
        self.sid = sid
        self.name = name

    def __eq__(self, other):
        pass


class UnsortedType:
    def __init__(self, max_items=30):
        self._info = [None] * max_items
        self._length = 0
        self._current_pos = -1

    def is_full(self):
        pass

    def get_length(self):
        pass

    def make_empty(self):
        pass

    def put_item(self, item):
        pass

    def get_item(self, item):
        pass

    def delete_item(self, item):
        # move LAST item into the hole, clear the old last slot
        pass

    def reset_list(self):
        pass

    def get_next_item(self):
        pass

    def to_list(self):
        pass


def enroll(roster, student):
    pass


def drop(roster, sid):
    pass


def roster_names(roster):
    pass


def merge_sorted_arrays(a, b):
    pass


r = UnsortedType(3)
print(enroll(r, Student(1001, "Lina")), enroll(r, Student(1001, "Lina again")))
print(merge_sorted_arrays([1, 4, 9], [2, 3, 10]))
`,
      tests: `r = UnsortedType(3)
check("enroll first student", lambda: enroll(r, Student(1001, "Lina")), "ENROLLED")
check("enroll second student", lambda: enroll(r, Student(1002, "Omar")), "ENROLLED")
check("duplicate ID rejected", lambda: enroll(r, Student(1001, "Someone")), "DUPLICATE")
check("third student fills roster", lambda: enroll(r, Student(1003, "Sara")), "ENROLLED")
check("roster full", lambda: enroll(r, Student(1004, "Yousef")), "FULL")
check("is_full", lambda: r.is_full())
check_raises("put_item when full raises", lambda: r.put_item(Student(2000, "X")), FullListError)
check("names in roster order", lambda: roster_names(r), ["Lina", "Omar", "Sara"])
check("get_item by key returns stored record", lambda: (r.get_item(Student(1002, ""))[0].name, r.get_item(Student(1002, ""))[1]), ("Omar", True))
check("get_item missing", lambda: r.get_item(Student(9999, ""))[1], False)
check("drop first student", lambda: drop(r, 1001), True)
check("last student moved into the hole", lambda: roster_names(r), ["Sara", "Omar"])
check("old last slot cleared", lambda: r._info[2] is None and r.get_length() == 2)
check("drop missing returns False", lambda: drop(r, 4242), False)
check("seat freed: enroll works again", lambda: enroll(r, Student(1004, "Yousef")), "ENROLLED")
r.reset_list()
r.get_next_item(); r.get_next_item(); r.get_next_item()
check_raises("iterator past end raises", lambda: r.get_next_item(), IndexError)
r.make_empty()
check("make_empty", lambda: r.get_length() == 0 and roster_names(r) == [])

a, b = [1, 4, 9], [2, 3, 10, 12]
check("merge interleaved", lambda: merge_sorted_arrays(a, b), [1, 2, 3, 4, 9, 10, 12])
check("merge leaves inputs unchanged", lambda: (a, b), ([1, 4, 9], [2, 3, 10, 12]))
check("merge with empty list", lambda: merge_sorted_arrays([], [5, 6]), [5, 6])
check("merge both empty", lambda: merge_sorted_arrays([], []), [])
check("merge keeps duplicates", lambda: merge_sorted_arrays([1, 3], [1, 3]), [1, 1, 3, 3])
`,
      solutionCode: `class FullListError(Exception):
    pass


class Student:
    def __init__(self, sid, name):
        self.sid = sid
        self.name = name

    def __eq__(self, other):
        return self.sid == other.sid


class UnsortedType:
    def __init__(self, max_items=30):
        self._info = [None] * max_items
        self._length = 0
        self._current_pos = -1

    def is_full(self):
        return self._length == len(self._info)

    def get_length(self):
        return self._length

    def make_empty(self):
        for i in range(self._length):
            self._info[i] = None
        self._length = 0
        self._current_pos = -1

    def put_item(self, item):
        if self.is_full():
            raise FullListError("roster is full")
        self._info[self._length] = item
        self._length += 1

    def get_item(self, item):
        for i in range(self._length):
            if self._info[i] == item:
                return self._info[i], True
        return item, False

    def delete_item(self, item):
        for i in range(self._length):
            if self._info[i] == item:
                last = self._length - 1
                self._info[i] = self._info[last]
                self._info[last] = None
                self._length -= 1
                return True
        return False

    def reset_list(self):
        self._current_pos = -1

    def get_next_item(self):
        if self._current_pos + 1 >= self._length:
            raise IndexError("no more items")
        self._current_pos += 1
        return self._info[self._current_pos]

    def to_list(self):
        return [self._info[i] for i in range(self._length)]


def enroll(roster, student):
    _, found = roster.get_item(student)
    if found:
        return "DUPLICATE"
    if roster.is_full():
        return "FULL"
    roster.put_item(student)
    return "ENROLLED"


def drop(roster, sid):
    return roster.delete_item(Student(sid, ""))


def roster_names(roster):
    n = roster.get_length()
    names = [None] * n
    roster.reset_list()
    for i in range(n):
        names[i] = roster.get_next_item().name
    return names


def merge_sorted_arrays(a, b):
    result = [None] * (len(a) + len(b))
    i = j = k = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result[k] = a[i]
            i += 1
        else:
            result[k] = b[j]
            j += 1
        k += 1
    while i < len(a):
        result[k] = a[i]
        i += 1
        k += 1
    while j < len(b):
        result[k] = b[j]
        j += 1
        k += 1
    return result


r = UnsortedType(3)
print(enroll(r, Student(1001, "Lina")), enroll(r, Student(1001, "Lina again")))
print(merge_sorted_arrays([1, 4, 9], [2, 3, 10]))
`,
      forbidden: [
        { pattern: ".append(", message: "The roster is a fixed array: write into `self._info[self._length]` instead of appending." },
        { pattern: ".insert(", message: "An unsorted list never needs `insert`: put new items at index `_length`." },
        { pattern: ".pop(", message: "Fill the hole with the last item and clear the slot instead of `list.pop`." },
        { pattern: ".remove(", message: "Write the search-and-fill-hole logic yourself instead of `list.remove`." },
        { pattern: ".index(", message: "Write the sequential search yourself instead of `list.index`." },
        { pattern: ".sort(", message: "Merge with two indices. Sorting the combined list is not allowed." },
        { pattern: "sorted(", message: "Merge with two indices. Sorting the combined list is not allowed." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "An **UnsortedType** holds `[A, B, C, D, E]` (length 5). After `delete_item(C)`, what are the first four slots?",
      options: ["[A, B, D, E]", "[A, B, E, D]", "[E, A, B, D]", "[A, B, None, D]"],
      answer: 1,
      explanation:
        "An unsorted list fills the hole with the **last** item: E moves into C's slot, the old last slot is cleared and the length becomes 4. No shifting is needed because order doesn't matter.",
    },
    {
      kind: "mcq",
      prompt: "Which loop correctly opens a gap at index `loc` in a sorted array before inserting?",
      code: `# (A)
for i in range(loc, self._length):
    self._info[i + 1] = self._info[i]
# (B)
for i in range(self._length, loc, -1):
    self._info[i] = self._info[i - 1]
# (C)
for i in range(self._length, loc, -1):
    self._info[i - 1] = self._info[i]
# (D)
for i in range(loc, self._length - 1):
    self._info[i] = self._info[i + 1]`,
      options: ["(A)", "(B)", "(C)", "(D)"],
      answer: 1,
      explanation:
        "(B) moves items right starting from the end, so nothing is overwritten. (A) moves right but goes left-to-right, copying `info[loc]` everywhere. (C) copies in the wrong direction. (D) is the *delete* (shift-left) loop.",
    },
    {
      kind: "mcq",
      prompt: "What is the worst-case number of comparisons for binary search in a sorted array list of 1,000 items?",
      options: ["About 10", "About 100", "About 500", "1,000"],
      answer: 0,
      explanation: "Each comparison halves the range: ⌊log₂ 1000⌋ + 1 = 10. A sequential search could need all 1,000.",
    },
    {
      kind: "mcq",
      prompt:
        "A campus event app adds hundreds of RSVPs per minute and only prints the attendee list once, alphabetically, at the end. Which array list fits best?",
      options: [
        "SortedType, because the final list must be alphabetical",
        "UnsortedType with O(1) put_item, then sort a copy once at the end",
        "SortedType with binary-search insertion, because binary search makes insertion O(log n)",
        "Neither: arrays cannot hold names",
      ],
      answer: 1,
      explanation:
        "The workload is insert-heavy with one ordered report. UnsortedType gives O(1) inserts, and one O(n log n) sort at the end beats paying O(n) shifting on every insert. Binary search finds the position quickly, but the shifting is still O(n).",
    },
    {
      kind: "tf",
      prompt: "UnsortedType's `put_item` is faster than SortedType's `put_item`, even though both use the same kind of array.",
      answer: true,
      explanation:
        "UnsortedType writes at index `_length` in O(1). SortedType must find the position and shift items right, which is O(n). Being sorted pays off in `get_item` (O(log n)), not in insertion.",
    },
    {
      kind: "short",
      prompt:
        "UnsortedType's `delete_item` moves the last item into the hole, but SortedType's `delete_item` shifts every later item one slot left. Explain **why** each list uses its strategy, and compare their costs.",
      modelAnswer: `**UnsortedType:** the ADT promises no order, so any arrangement of the remaining items is valid. Moving the last item into the hole closes the gap with **one move (O(1))** after the O(n) sequential search.

**SortedType:** the ADT's invariant is "items are in key order". Moving the last (largest) item into the middle would break the ordering, and binary search would stop working. So it must **shift every later item left** to preserve the order. That is up to n − 1 moves (**O(n)**), even though finding the item takes only O(log n) with binary search.

In both cases the delete strategy follows from the **invariant** each ADT must keep.`,
      rubric: [
        "Unsorted: no order invariant → fill hole with last item, O(1) move",
        "Sorted: order invariant must be preserved",
        "Sorted: shift left, O(n) moves",
        "Notes search costs: O(n) sequential vs O(log n) binary",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It inserts into a sorted fixed array and counts shifts.",
      code: `info = [None] * 6
length = 0
shifts = 0
for item in [30, 10, 20, 5]:
    loc = 0
    while loc < length and info[loc] < item:
        loc += 1
    for i in range(length, loc, -1):
        info[i] = info[i - 1]
        shifts += 1
    info[loc] = item
    length += 1
print(info)
print(length, shifts)`,
      answer: `[5, 10, 20, 30, None, None]
4 5`,
      explanation:
        "30 goes to an empty list (0 shifts). 10 goes to the front (shift 30: 1). 20 goes to index 1 (shift 30: 1). 5 goes to the front (shift 30, 20, 10: 3). Total 0 + 1 + 1 + 3 = 5 shifts.",
    },
    {
      kind: "bugfix",
      prompt:
        "This `put_item` should keep the array sorted. After inserting 40, 20, 10 into an empty list, `to_list()` returns `[10, 20, 20]`. What is the bug?",
      buggyCode: `def put_item(self, item):
    loc = 0
    while loc < self._length and self._info[loc] < item:
        loc += 1
    for i in range(loc, self._length):          # open a gap
        self._info[i + 1] = self._info[i]
    self._info[loc] = item
    self._length += 1`,
      fixedCode: `def put_item(self, item):
    loc = 0
    while loc < self._length and self._info[loc] < item:
        loc += 1
    for i in range(self._length, loc, -1):      # shift right, from the END
        self._info[i] = self._info[i - 1]
    self._info[loc] = item
    self._length += 1`,
      options: [
        "The search loop should use `<=` instead of `<`.",
        "The shift loop runs left to right and overwrites data.",
        "`self._length += 1` must come before the shift loop.",
        "The item should be written at `loc + 1`.",
      ],
      answer: 1,
      explanation:
        "Going left-to-right, `info[loc+1] = info[loc]`, then `info[loc+2] = info[loc+1]` (which already holds the copy), and so on. One value smears across the array. Shifting right must start at the end: `for i in range(length, loc, -1): info[i] = info[i-1]`.",
    },
  ],
  leetcode: [707, 125],
};

export default lesson;
