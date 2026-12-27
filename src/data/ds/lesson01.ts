import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-01",
  number: 1,
  title: "Data Design, Abstraction & ADTs",
  subtitle: "Three views of data, Dale's operation categories, and the Python bridge for Java/C++ programmers",
  chapter: "Ch. 2",
  weeks: "Week 1",
  clos: { official: ["CSLO1"], practiced: ["CSLO2"] },
  objectives: [
    "Describe data at the **application**, **logical (ADT)** and **implementation** levels.",
    "Classify ADT operations as **constructors, transformers, observers** and **iterators**.",
    "Translate a Java/C++ class into Python using `__init__`, `self`, `None` and underscore naming.",
    "Simulate a fixed-capacity array with `[None] * capacity` and explain why built-in `list` shortcuts hide costs.",
    "Use generalization (templates / duck typing) to write one algorithm that works for many item types.",
  ],
  concepts: [
    {
      title: "Why data design?",
      body: `A program is **data + operations on that data**. Data design means deciding *what* the data is and *which* operations it needs before deciding *how* to store it.

- **Abstraction:** model only the details that matter to the problem.
- **Information hiding:** keep implementation details private behind an interface.
- **Encapsulation:** bundle the data and its operations into one unit (a class).

When the interface stays the same, you can change the implementation without breaking client code.`,
      callout: { tone: "tip", text: "Ask: *what* does the user of this structure need to do? Leave *how* for later." },
    },
    {
      title: "Three views of data (Dale)",
      body: `| Level | Question it answers | Example: a Stack |
| --- | --- | --- |
| Application (user) | How do I use it to solve my problem? | Undo history in an editor |
| Logical (abstract / ADT) | What operations exist and what do they promise? | push, pop, top, is_empty, is_full |
| Implementation | How is it stored, and how do the operations work? | Array + top index, or linked nodes |

The **ADT** sits at the logical level. It is a promise about behaviour, not code.`,
    },
    {
      title: "Types: primitive → composite → abstract",
      body: `- **Primitive / atomic:** a single indivisible value, e.g. \`int\`, \`float\`, \`bool\`.
- **Composite:** many values grouped together.
  - *Unstructured:* a record/class with named fields, e.g. \`DateType(month, day, year)\`.
  - *Structured:* elements related by position, e.g. arrays and lists.
- **Abstract Data Type (ADT):** a data type whose properties (domain and operations) are specified **independently of any implementation**.

**Data structure** = the concrete organization (array, linked nodes) used to *implement* an ADT.`,
    },
    {
      title: "Dale's four operation categories",
      body: `| Category | What it does | Stack example |
| --- | --- | --- |
| **Constructor** | Creates a new instance | \`StackType(capacity)\` |
| **Transformer** (mutator) | Changes the state | \`push\`, \`pop\`, \`make_empty\` |
| **Observer** | Reads state without changing it | \`top\`, \`is_empty\`, \`is_full\`, \`length\` |
| **Iterator** | Visits the items one at a time | \`reset_list\`, \`get_next_item\` |

Labelling every method by category makes an ADT specification easy to read and test.`,
    },
    {
      title: "Python for Java/C++ programmers (day-1 bridge)",
      body: `- \`null\` → \`None\` (test with \`is None\`)
- \`this.x\` → \`self.x\`, and \`self\` is the **explicit** first parameter
- constructor → \`def __init__(self, ...):\`
- \`private\` → \`_name\` by convention; \`__Node\` triggers name mangling
- \`throw\` → \`raise\`; custom errors subclass \`Exception\`
- \`{ }\` → a colon plus 4-space indentation

See the **Python Bridge** cheat sheet tab for the full mapping.`,
      code: `class StackType:
    def __init__(self, capacity=5):     # constructor
        self._items = [None] * capacity  # fixed array
        self._top = -1                   # like 'int top = -1;'

    def is_empty(self):                  # observer
        return self._top == -1`,
      lang: "python",
    },
    {
      title: "Simulating fixed arrays: [None] * capacity",
      body: `C++ and Java arrays have a **fixed size**. Python's \`list\` grows on demand, which hides the cost of moving data.

In this course, array-based ADTs:
1. Allocate once: \`self._items = [None] * capacity\`
2. Track the logical size yourself: \`self._length\`
3. Raise a *Full* error instead of growing
4. Shift elements **explicitly** with index loops`,
      code: `items = [None] * 5      # [None, None, None, None, None]
length = 0
items[length] = "A"; length += 1
items[length] = "B"; length += 1
print(items, length)    # ['A', 'B', None, None, None] 2`,
      lang: "python",
    },
    {
      title: "⚠ Complexity guardrail",
      body: `Python's convenient built-ins **hide the work** you are here to learn:

| Looks like one step | Real cost | Why |
| --- | --- | --- |
| \`lst.insert(0, x)\` | O(n) | shifts every element right |
| \`lst.pop(0)\` | O(n) | shifts every element left |
| \`x in lst\`, \`lst.index(x)\` | O(n) | hidden sequential search |
| \`lst.sort()\` | O(n log n) | Timsort |
| \`d[key]\` | O(1) avg, O(n) worst | hashing + probing |

**Lab rule:** when you implement an ADT from scratch, these shortcuts are **forbidden**. Write the shifting loops and pointer rewiring yourself. The lab checker flags them.`,
      callout: { tone: "warn", text: "Using `.insert(0, x)` inside your Stack/Queue/List lab means you didn't implement the ADT. You used Python's." },
    },
    {
      title: "Generalization: templates → duck typing",
      body: `C++ uses \`template<class ItemType>\` so one class works for many types. Python gets the same effect from **duck typing**: if the object supports the operations you call, it works.

To make your own class work with generic algorithms, define the comparison methods:
- \`__eq__\` for \`==\`
- \`__lt__\` for \`<\` (also used by \`max\`/\`min\` and by our sorted lists later)`,
      code: `def find_largest(items):
    """Works for ints, strings, or any class with __lt__."""
    largest = items[0]
    for x in items[1:]:
        if largest < x:
            largest = x
    return largest

print(find_largest([3, 9, 4]))            # 9
print(find_largest(["pear", "apple"]))    # pear`,
      lang: "python",
    },
    {
      title: "Big-O refresher",
      body: `We measure how work grows with the input size *n*:

| Big-O | Name | Example in this course |
| --- | --- | --- |
| O(1) | constant | push/pop on an array stack |
| O(log n) | logarithmic | binary search, balanced BST search |
| O(n) | linear | sequential search, shifting an array |
| O(n log n) | linearithmic | efficient sorting |
| O(n²) | quadratic | nested loop over all pairs |

Count the **dominant operation** (comparisons, shifts, pointer moves) and drop constants.`,
    },
  ],
  visualizer: "adt-toggle",
  visualizerIntro:
    "Flip between the logical view (what the ADT promises) and two implementations of the same Stack. Then switch the side-by-side snippets between Java, C++ and Python.",
  demo: {
    title: "A DateType ADT in Python",
    intro: "This is the Ch. 2 DateType example, translated to Python. Run it, then follow the activity steps.",
    starterCode: `class DateType:
    """ADT for a calendar date (Dale, Ch. 2)."""

    def __init__(self, month, day, year):      # constructor
        self._month = month
        self._day = day
        self._year = year

    # ---- observers ----
    def month(self):
        return self._month

    def day(self):
        return self._day

    def year(self):
        return self._year

    def __str__(self):
        return f"{self._month:02d}/{self._day:02d}/{self._year}"

    # ---- comparison (lets generic code compare dates) ----
    def __eq__(self, other):
        return (self._year, self._month, self._day) == (other._year, other._month, other._day)

    def __lt__(self, other):
        if self._year != other._year:
            return self._year < other._year
        if self._month != other._month:
            return self._month < other._month
        return self._day < other._day


start = DateType(9, 14, 2026)
midterm = DateType(11, 2, 2026)
print("Semester starts:", start)
print("Midterm:", midterm)
print("start < midterm ?", start < midterm)
print("Earliest:", min([midterm, start]))
`,
    activity: [
      "Run the code. Which methods are **observers**? Which one is the **constructor**?",
      "Comment out `__lt__` and run again. Which line fails, and why? (Hint: `min` needs `<`.)",
      "Add an observer `is_leap_year()` that returns True for years divisible by 4, except century years not divisible by 400.",
      "Pair discussion: the date is stored as three ints. Could you store it as one int (days since 1900) without changing any client code? Which level of abstraction protects the client?",
    ],
  },
  check: {
    question: "Which Python statement correctly simulates a fixed-capacity C++ array of 5 slots?",
    options: ["items = []", "items = list(5)", "items = [None] * 5", "items = [5]"],
    answer: 2,
    explanation:
      "`[None] * 5` allocates 5 empty slots up front, like `new ItemType[5]`. `[]` is an empty growable list, `list(5)` raises a TypeError, and `[5]` is a one-element list.",
  },
  labs: [
    {
      id: "ds-01-lab1",
      filename: "fixed_bag.py",
      title: "Fixed-Capacity Bag ADT",
      scenario: `A **Bag** is an unordered collection that allows duplicates. Implement it on a fixed-capacity array, the way a C++ class would with \`new ItemType[capacity]\`.

The array is created once with \`[None] * capacity\`. You track the logical size in \`self._size\`. Removing an item fills the hole with the **last** item, so removal is O(1) after the search.`,
      tasks: [
        "`__init__(capacity)`: allocate `[None] * capacity`; size starts at 0.",
        "`size()`, `is_empty()`, `is_full()`: observers.",
        "`add(item)`: place at index `size`; raise `FullBagError` when full.",
        "`contains(item)` and `count_of(item)`: write the search loop yourself.",
        "`remove(item)`: remove **one** occurrence by moving the last item into the hole and clearing the old last slot to `None`; return True/False.",
        "`to_list()`: return a new Python list of the items in index order (for testing only).",
      ],
      starterCode: `class FullBagError(Exception):
    pass


class FixedBag:
    def __init__(self, capacity=5):
        # TODO: allocate the fixed array and the size counter
        pass

    def size(self):
        pass

    def is_empty(self):
        pass

    def is_full(self):
        pass

    def add(self, item):
        # raise FullBagError("bag is full") when there is no room
        pass

    def contains(self, item):
        pass

    def count_of(self, item):
        pass

    def remove(self, item):
        # move the LAST item into the hole, clear the old last slot, return True
        # return False if item is not present
        pass

    def to_list(self):
        pass


bag = FixedBag(4)
bag.add("pen"); bag.add("book"); bag.add("pen")
print(bag.to_list(), bag.count_of("pen"))
`,
      tests: `b = FixedBag(3)
check("new bag is empty", lambda: b.is_empty() and b.size() == 0)
b.add(5); b.add(7); b.add(5)
check("size after 3 adds", lambda: b.size(), 3)
check("is_full at capacity", lambda: b.is_full())
check_raises("add when full raises FullBagError", lambda: b.add(9), FullBagError)
check("contains present item", lambda: b.contains(7))
check("contains missing item", lambda: not b.contains(42))
check("count_of duplicates", lambda: b.count_of(5), 2)
check("remove missing returns False", lambda: b.remove(42), False)
check("remove present returns True", lambda: b.remove(5), True)
check("last item moved into the hole", lambda: b.to_list(), [5, 7])
check("old last slot cleared to None", lambda: b._items[2] is None)
check("size after remove", lambda: b.size(), 2)
b.remove(5); b.remove(7)
check("empty after removing all", lambda: b.is_empty() and b.to_list() == [])
check("internal array keeps fixed capacity", lambda: len(b._items), 3)
`,
      solutionCode: `class FullBagError(Exception):
    pass


class FixedBag:
    def __init__(self, capacity=5):
        self._items = [None] * capacity
        self._size = 0

    def size(self):
        return self._size

    def is_empty(self):
        return self._size == 0

    def is_full(self):
        return self._size == len(self._items)

    def add(self, item):
        if self.is_full():
            raise FullBagError("bag is full")
        self._items[self._size] = item
        self._size += 1

    def contains(self, item):
        for i in range(self._size):
            if self._items[i] == item:
                return True
        return False

    def count_of(self, item):
        count = 0
        for i in range(self._size):
            if self._items[i] == item:
                count += 1
        return count

    def remove(self, item):
        for i in range(self._size):
            if self._items[i] == item:
                last = self._size - 1
                self._items[i] = self._items[last]   # fill the hole
                self._items[last] = None             # clear old slot
                self._size -= 1
                return True
        return False

    def to_list(self):
        return [self._items[i] for i in range(self._size)]


bag = FixedBag(4)
bag.add("pen"); bag.add("book"); bag.add("pen")
print(bag.to_list(), bag.count_of("pen"))
`,
      forbidden: [
        { pattern: ".append(", message: "The array is fixed: write into `self._items[self._size]` instead of appending." },
        { pattern: ".remove(", message: "Write the search-and-fill-hole logic yourself instead of `list.remove`." },
        { pattern: ".index(", message: "Write the search loop yourself instead of `list.index`." },
        { pattern: ".count(", message: "Count matches with your own loop instead of `list.count`." },
        { pattern: ".insert(", message: "No `insert`: a bag has no order to maintain." },
        { pattern: ".pop(", message: "No `pop`: clear slots by assigning `None`." },
      ],
    },
    {
      id: "ds-01-lab2",
      filename: "date_adt.py",
      title: "DateType ADT + Generic find_latest",
      scenario: `Complete Dale's **DateType** ADT with validation, observers and comparisons. Then write one **generic** function, \`find_latest(items)\`, that works unchanged on ints, strings and dates. That is Python's version of a C++ template.`,
      tasks: [
        "`__init__(month, day, year)`: raise `ValueError` for an invalid month (not 1–12) or an invalid day for that month (use `days_in_month`).",
        "`is_leap_year()`: divisible by 4, except century years unless divisible by 400.",
        "`days_in_month()`: 31/30/28 (29 in a leap year) for the stored month.",
        "`__eq__` and `__lt__`: compare by year, then month, then day.",
        "`next_day()`: return a **new** DateType for the following day (roll over month and year).",
        "`__str__`: format as `MM/DD/YYYY` with zero padding.",
        "`find_latest(items)`: return the largest item using only `<` in a loop (no `max`). Raise `ValueError` on an empty list.",
      ],
      starterCode: `class DateType:
    def __init__(self, month, day, year):
        self._month = month
        self._day = day
        self._year = year
        # TODO: validate month and day, raise ValueError if invalid

    def is_leap_year(self):
        pass

    def days_in_month(self):
        pass

    def __eq__(self, other):
        pass

    def __lt__(self, other):
        pass

    def next_day(self):
        pass

    def __str__(self):
        pass


def find_latest(items):
    # generic: use only '<' in a loop, no max()
    pass


print(DateType(2, 28, 2028).next_day())
print(find_latest([3, 11, 7]))
`,
      tests: `check("str zero-pads", lambda: str(DateType(3, 7, 2027)), "03/07/2027")
check("leap year 2028", lambda: DateType(1, 1, 2028).is_leap_year())
check("1900 is not leap", lambda: not DateType(1, 1, 1900).is_leap_year())
check("2000 is leap", lambda: DateType(1, 1, 2000).is_leap_year())
check("Feb 2027 has 28 days", lambda: DateType(2, 1, 2027).days_in_month(), 28)
check("Feb 2028 has 29 days", lambda: DateType(2, 1, 2028).days_in_month(), 29)
check("April has 30 days", lambda: DateType(4, 1, 2027).days_in_month(), 30)
check_raises("month 13 rejected", lambda: DateType(13, 1, 2027), ValueError)
check_raises("Feb 30 rejected", lambda: DateType(2, 30, 2028), ValueError)
check_raises("Feb 29 rejected in non-leap year", lambda: DateType(2, 29, 2027), ValueError)
check("next_day simple", lambda: str(DateType(5, 9, 2027).next_day()), "05/10/2027")
check("next_day leap Feb 28", lambda: str(DateType(2, 28, 2028).next_day()), "02/29/2028")
check("next_day month rollover", lambda: str(DateType(4, 30, 2027).next_day()), "05/01/2027")
check("next_day year rollover", lambda: str(DateType(12, 31, 2026).next_day()), "01/01/2027")
d = DateType(6, 1, 2027)
d.next_day()
check("next_day does not modify original", lambda: str(d), "06/01/2027")
check("__eq__ equal dates", lambda: DateType(1, 2, 2027) == DateType(1, 2, 2027))
check("__lt__ by year", lambda: DateType(12, 31, 2026) < DateType(1, 1, 2027))
check("__lt__ by month", lambda: DateType(3, 31, 2027) < DateType(4, 1, 2027))
check("__lt__ by day", lambda: not (DateType(4, 2, 2027) < DateType(4, 1, 2027)))
check("find_latest ints", lambda: find_latest([3, 11, 7]), 11)
check("find_latest strings", lambda: find_latest(["kiwi", "apple", "mango"]), "mango")
check("find_latest dates", lambda: str(find_latest([DateType(5, 1, 2027), DateType(1, 9, 2028), DateType(12, 1, 2027)])), "01/09/2028")
check_raises("find_latest empty raises", lambda: find_latest([]), ValueError)
`,
      solutionCode: `class DateType:
    _DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

    def __init__(self, month, day, year):
        self._month = month
        self._day = day
        self._year = year
        if not 1 <= month <= 12:
            raise ValueError(f"invalid month {month}")
        if not 1 <= day <= self.days_in_month():
            raise ValueError(f"invalid day {day} for month {month}")

    def is_leap_year(self):
        y = self._year
        return (y % 4 == 0 and y % 100 != 0) or y % 400 == 0

    def days_in_month(self):
        if self._month == 2 and self.is_leap_year():
            return 29
        return DateType._DAYS[self._month - 1]

    def __eq__(self, other):
        return (self._year, self._month, self._day) == (other._year, other._month, other._day)

    def __lt__(self, other):
        if self._year != other._year:
            return self._year < other._year
        if self._month != other._month:
            return self._month < other._month
        return self._day < other._day

    def next_day(self):
        m, d, y = self._month, self._day + 1, self._year
        if d > self.days_in_month():
            d = 1
            m += 1
            if m > 12:
                m = 1
                y += 1
        return DateType(m, d, y)

    def __str__(self):
        return f"{self._month:02d}/{self._day:02d}/{self._year}"


def find_latest(items):
    if len(items) == 0:
        raise ValueError("find_latest() of an empty list")
    latest = items[0]
    for i in range(1, len(items)):
        if latest < items[i]:
            latest = items[i]
    return latest


print(DateType(2, 28, 2028).next_day())
print(find_latest([3, 11, 7]))
`,
      forbidden: [
        { pattern: "max(", message: "Write the comparison loop yourself: the point is a generic algorithm that only uses `<`." },
        { pattern: "import datetime", message: "Implement the calendar rules yourself instead of using `datetime`." },
        { pattern: "from datetime", message: "Implement the calendar rules yourself instead of using `datetime`." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt:
        "A student writes an expression evaluator that calls `push` and `pop` without knowing whether the stack uses an array or linked nodes. At which level is the student working?",
      options: ["Implementation level", "Application (user) level", "Logical level", "Hardware level"],
      answer: 1,
      explanation:
        "The student *uses* the stack to solve a problem: that is the application level. The logical level specifies the operations, and the implementation level decides array vs. linked nodes.",
    },
    {
      kind: "mcq",
      prompt: "In Dale's operation categories, `is_full()` on a stack is a(n):",
      options: ["Constructor", "Transformer", "Observer", "Iterator"],
      answer: 2,
      explanation: "`is_full()` reads the state without changing it, which makes it an observer. `push`/`pop` are transformers.",
    },
    {
      kind: "mcq",
      prompt: "What is the time complexity of `lst.insert(0, x)` on a Python list of n elements?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      answer: 2,
      explanation:
        "CPython lists are contiguous arrays: inserting at the front shifts all n elements one slot right. That is why ADT labs make you write the shift loop and count it.",
    },
    {
      kind: "mcq",
      prompt: "Which Python translation of the Java constructor `public Counter() { this.count = 0; }` is correct?",
      code: `# (A)
class Counter:
    def Counter(self):
        self.count = 0
# (B)
class Counter:
    def __init__():
        count = 0
# (C)
class Counter:
    def __init__(self):
        self.count = 0
# (D)
class Counter:
    count = 0
    def __init__(self):
        count = 0`,
      options: ["(A)", "(B)", "(C)", "(D)"],
      answer: 2,
      explanation:
        "The constructor is `__init__`, takes `self` explicitly, and creates the field by assigning `self.count`. (A) is an ordinary method, (B) lacks `self`, and (D) only sets a local variable inside `__init__`.",
    },
    {
      kind: "tf",
      prompt: "In Python, naming an attribute `_items` makes it private exactly like Java's `private`: outside code cannot read it.",
      answer: false,
      explanation:
        "A single underscore is only a convention meaning 'internal'. Outside code can still read `obj._items`. A double underscore (`__items`) triggers name mangling, which makes access harder but still not impossible.",
    },
    {
      kind: "short",
      prompt:
        "Explain the difference between an **ADT** and a **data structure**, using a Stack as your example. Name two different data structures that could implement the same Stack ADT.",
      modelAnswer: `An **ADT** is a logical specification: a domain of values plus operations (push, pop, top, is_empty, is_full) with their behaviour (LIFO), stated **without** saying how they are stored. A **data structure** is a concrete way of organizing memory that *implements* the ADT.

The same Stack ADT can be implemented with **(1) a fixed-capacity array plus a \`top\` index** or **(2) a singly linked list whose head is the top**. Client code that only calls the ADT operations works with either implementation unchanged. That is information hiding.`,
      rubric: [
        "ADT = what (operations + behaviour), independent of implementation",
        "Data structure = how (concrete storage organization)",
        "Names an array-based stack (array + top index)",
        "Names a linked stack (nodes, head is top)",
        "Mentions that clients don't change when the implementation changes",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It shifts elements in a fixed-capacity array.",
      code: `cap = 4
items = [None] * cap
size = 0
for x in [7, 3, 9]:
    items[size] = x
    size += 1

# insert 5 at index 0 by shifting right
for i in range(size, 0, -1):
    items[i] = items[i - 1]
items[0] = 5
size += 1

print(items)
print(size, items[size - 1])`,
      answer: `[5, 7, 3, 9]
4 9`,
      explanation:
        "After the first loop: `[7, 3, 9, None]`, size 3. The shift runs i = 3, 2, 1: items[3]=9, items[2]=3, items[1]=7. Then items[0]=5, and size becomes 4.",
    },
    {
      kind: "bugfix",
      prompt: "This Python class was translated from Java. Calling `c = Counter(); c.increment()` crashes. What is the bug?",
      buggyCode: `class Counter:
    def __init__(self):
        count = 0

    def increment(self):
        self.count += 1

    def value(self):
        return self.count`,
      fixedCode: `class Counter:
    def __init__(self):
        self.count = 0      # create the attribute on the object

    def increment(self):
        self.count += 1

    def value(self):
        return self.count`,
      options: [
        "`increment` must return `self.count`.",
        "`count = 0` only creates a local variable, so `self.count` never exists.",
        "Python has no `+=` operator; it must be `self.count = self.count + 1`.",
        "The class needs a `count = 0` declaration at the top like Java.",
      ],
      answer: 1,
      explanation:
        "Unlike Java, there is no implicit `this`. A bare `count = 0` is a local variable that disappears when `__init__` returns. Always assign through `self`.",
    },
  ],
  leetcode: [],
};

export default lesson;
