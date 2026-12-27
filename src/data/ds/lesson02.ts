import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-02",
  number: 2,
  title: "Stacks (Array-Based & Linked Stacks)",
  subtitle: "The LIFO ADT, two implementations behind one interface, and classic stack applications",
  chapter: "Ch. 2",
  weeks: "Week 2",
  clos: { official: ["CSLO1"], practiced: ["CSLO2", "CSLO3", "CSLO4"] },
  objectives: [
    "Describe the **Stack ADT** (LIFO) and classify its operations as constructors, transformers and observers.",
    "State the **preconditions and postconditions** of `push`, `pop` and `top`, including the Full/Empty error cases.",
    "Implement a stack on a **fixed-capacity array** (`_items`, `_top = -1`) and on **linked nodes** (`_top → NodeType`).",
    "Compare both implementations by memory use, full condition and Big-O cost.",
    "Apply a stack to real problems: bracket matching, postfix evaluation, undo and the call stack.",
  ],
  concepts: [
    {
      title: "The Stack ADT: Last In, First Out",
      body: `A **stack** is a linear collection where items are added and removed at **one end only**, called the **top**.

- The last item pushed is the first item popped: **LIFO**.
- You can only see the top item. There is no access by index.
- Everyday picture: a pile of trays in the cafeteria, or the *Back* button of a browser.

At the logical level we care only about *what* push/pop/top promise. Whether the items live in an array or in nodes is an implementation detail.`,
      callout: { tone: "tip", text: "Whenever a problem says *most recent first* (undo, back, nested brackets, function calls), think **stack**." },
    },
    {
      title: "Operation specification (Dale style)",
      body: `| Operation | Category | Precondition | Postcondition |
| --- | --- | --- | --- |
| \`StackType(max_items)\` | Constructor | none | an empty stack exists |
| \`push(item)\` | Transformer | stack is not full | item is the new top; else raises \`FullStackError\` |
| \`pop()\` | Transformer | stack is not empty | top item removed and returned; else raises \`EmptyStackError\` |
| \`top()\` | Observer | stack is not empty | returns a copy of the top item; stack unchanged |
| \`is_empty()\` / \`is_full()\` | Observer | none | True/False, stack unchanged |
| \`make_empty()\` | Transformer | none | stack is empty |

Our Python \`pop()\` **removes and returns** the top. Dale's C++ \`Pop()\` is \`void\` and you call \`Top()\` first. The ADT is the same either way.`,
    },
    {
      title: "Array-based stack: _items + _top",
      body: `- Allocate once: \`self._items = [None] * max_items\`.
- \`_top\` is the **index of the top item**. It starts at **-1**, which means empty.
- **push:** increment \`_top\`, then store the item there.
- **pop:** read \`_items[_top]\`, clear the slot to \`None\`, then decrement \`_top\`.
- **Full** when \`_top == max_items - 1\`. **Empty** when \`_top == -1\`.`,
      code: `class FullStackError(Exception): pass
class EmptyStackError(Exception): pass

class StackType:
    def __init__(self, max_items=5):
        self._items = [None] * max_items
        self._max_items = max_items
        self._top = -1

    def is_empty(self):
        return self._top == -1

    def is_full(self):
        return self._top == self._max_items - 1

    def push(self, item):
        if self.is_full():
            raise FullStackError("stack is full")
        self._top += 1
        self._items[self._top] = item

    def pop(self):
        if self.is_empty():
            raise EmptyStackError("stack is empty")
        item = self._items[self._top]
        self._items[self._top] = None   # clear the slot
        self._top -= 1
        return item`,
      lang: "python",
    },
    {
      title: "Linked stack: _top → NodeType(info, next)",
      body: `A linked stack stores each item in a **node**. \`_top\` refers to the first node, and each node points to the one **below** it.

- **push:** create the node with \`next = self._top\`, *then* move \`_top\` to it. **Order matters.**
- **pop:** save \`_top.info\`, then move \`_top = _top.next\`. The old node becomes garbage and is reclaimed.
- There is no fixed capacity: the stack is "full" only when memory runs out, so \`is_full()\` returns False.`,
      code: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

class LinkedStackType:
    def __init__(self):
        self._top = None

    def push(self, item):
        self._top = NodeType(item, self._top)   # new node points at old top

    def pop(self):
        if self._top is None:
            raise EmptyStackError("stack is empty")
        item = self._top.info
        self._top = self._top.next
        return item`,
      lang: "python",
    },
    {
      title: "Cost comparison",
      body: `| Operation | Array stack | Linked stack |
| --- | --- | --- |
| push | O(1) | O(1) |
| pop | O(1) | O(1) |
| top / is_empty | O(1) | O(1) |
| make_empty | O(1) † | O(1) † |
| Memory | fixed block of max_items slots | one node (item + reference) per item |
| Full? | when \`_top == max_items - 1\` | only when memory is exhausted |

† Clearing slots to \`None\` (array) or dropping the head reference (linked). Python's garbage collector reclaims the nodes, while C++ must \`delete\` each node, which is O(n).`,
    },
    {
      title: "Common mistakes",
      body: `1. **Off-by-one full test:** \`_top == max_items\` is never true before an \`IndexError\`. Full is \`_top == max_items - 1\`.
2. **Popping an empty stack:** always check \`is_empty()\` first and raise \`EmptyStackError\`.
3. **Wrong order in a linked push:** \`self._top = NodeType(item)\` followed by \`self._top.next = self._top\` creates a self-loop and loses the whole stack.
4. **Using Python's list as the ADT:** \`lst.append\` / \`lst.pop()\` hide the \`_top\` bookkeeping you are here to learn.
5. **Forgetting to clear the slot:** a popped object stays referenced and cannot be garbage-collected.`,
      callout: { tone: "warn", text: "In the labs, `.append(` on the stack's storage is flagged: write into `self._items[self._top]` yourself." },
    },
    {
      title: "Applications you already use",
      body: `- **Function call stack:** each call pushes an *activation record*, and \`return\` pops it. This is how recursion works (Lesson 9).
- **Undo / redo** in editors and IDEs: two stacks.
- **Browser Back button:** push each visited page.
- **Bracket matching** in compilers: push openers, pop when a closer arrives.
- **Expression evaluation:** postfix (Reverse Polish Notation) evaluation, and infix-to-postfix conversion.
- **Depth-first search** and backtracking (mazes, sudoku).`,
    },
    {
      title: "Algorithm: balanced brackets",
      body: `Scan left to right:
1. Opener \`( [ {\` → **push** it.
2. Closer \`) ] }\` → if the stack is empty, or the popped opener doesn't match, it is **unbalanced**.
3. At the end, the expression is balanced **only if the stack is empty**.

Each character is pushed or popped at most once, so the algorithm is O(n).`,
      code: `def is_balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = LinkedStackType()
    for ch in text:
        if ch in "([{":
            stack.push(ch)
        elif ch in ")]}":
            if stack.is_empty() or stack.pop() != pairs[ch]:
                return False
    return stack.is_empty()`,
      lang: "python",
    },
    {
      title: "Algorithm: postfix (RPN) evaluation",
      body: `In **postfix**, operators come after their operands: \`5 3 - 4 *\` means \`(5 - 3) * 4\`. No parentheses are needed.

1. Operand → **push** it.
2. Operator → **pop b**, then **pop a**, and push \`a op b\`. **The order matters** for \`-\` and \`/\`.
3. At the end, exactly **one** value must remain on the stack. Anything else means the expression is malformed.

| Token | Action | Stack (bottom → top) |
| --- | --- | --- |
| 5 | push | 5 |
| 3 | push | 5 3 |
| - | 5 - 3 | 2 |
| 4 | push | 2 4 |
| * | 2 * 4 | 8 |`,
    },
  ],
  visualizer: "stack",
  visualizerIntro:
    "Push and pop values and watch the `_top` index move. Try popping an empty stack and pushing a full one to see the precondition errors, then trace a function-call sequence to see LIFO behaviour.",
  demo: {
    title: "Array stack with a visible _top",
    intro: "This StackType prints its internal array after every operation, so you can see `_top` move and popped slots clear to `None`.",
    starterCode: `class FullStackError(Exception):
    pass


class EmptyStackError(Exception):
    pass


class StackType:
    def __init__(self, max_items=4):
        self._items = [None] * max_items
        self._max_items = max_items
        self._top = -1

    def is_empty(self):
        return self._top == -1

    def is_full(self):
        return self._top == self._max_items - 1

    def push(self, item):
        if self.is_full():
            raise FullStackError("stack is full")
        self._top += 1
        self._items[self._top] = item

    def pop(self):
        if self.is_empty():
            raise EmptyStackError("stack is empty")
        item = self._items[self._top]
        self._items[self._top] = None
        self._top -= 1
        return item

    def top(self):
        if self.is_empty():
            raise EmptyStackError("stack is empty")
        return self._items[self._top]

    def show(self, label):
        print(f"{label:<14} _top={self._top:>2}  {self._items}")


s = StackType(4)
s.show("new stack")
for page in ["home", "courses", "ds"]:
    s.push(page)
    s.show(f"push {page}")
print("Back ->", s.pop())
s.show("after pop")
s.push("grades")
s.push("exam")
s.show("push x2")
try:
    s.push("one-too-many")
except FullStackError as e:
    print("FullStackError:", e)
`,
    activity: [
      "Run the code. Before each `show` line appears, predict the value of `_top` and the array contents.",
      "Why does the popped slot become `None` instead of keeping `'ds'`? What would happen to memory if we left it there?",
      "Change `max_items` to 3 and re-run. Which push now raises `FullStackError`?",
      "Add a `size()` observer that returns the number of items **without a loop**. (Hint: it's a formula using `_top`.)",
      "Pair discussion: the Back button of a browser is a stack. Which data structure would you add to support *Forward*?",
    ],
  },
  check: {
    question: "A stack holds (bottom → top) 4, 8, 15. You call `pop()` and then `push(16)`. What does `top()` return?",
    options: ["4", "8", "15", "16"],
    answer: 3,
    explanation: "`pop()` removes 15, so the top becomes 8. `push(16)` places 16 on top. A stack always exposes the most recently pushed item.",
  },
  labs: [
    {
      id: "ds-02-lab1",
      filename: "array_and_linked_stack.py",
      title: "One ADT, Two Implementations",
      scenario: `The department's code-judge server needs a stack, but the team hasn't decided between a **fixed-capacity array** (predictable memory) and a **linked** version (no size limit).

Implement **both** with exactly the same interface, so client code can swap one for the other without changes. The same test suite runs against both classes.`,
      tasks: [
        "`StackType(max_items)`: array of `[None] * max_items`, `_top = -1`. `push` raises `FullStackError` when full.",
        "`LinkedStackType()`: `_top` references a `NodeType(info, next)` or is `None`. `is_full()` always returns False.",
        "Both: `push(item)`, `pop()` (removes **and returns** the top), `top()` (observer), `is_empty()`, `is_full()`, `length()`.",
        "Both: `pop()` and `top()` raise `EmptyStackError` on an empty stack.",
        "Both: `make_empty()`. The array version clears every used slot back to `None`.",
        "Both: `to_list()` returns the items **bottom → top** as a new Python list (for testing only).",
      ],
      starterCode: `class FullStackError(Exception):
    pass


class EmptyStackError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class StackType:
    """Array-based stack."""

    def __init__(self, max_items=5):
        # TODO: fixed array, max_items, _top = -1
        pass

    def is_empty(self):
        pass

    def is_full(self):
        pass

    def length(self):
        pass

    def push(self, item):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def make_empty(self):
        pass

    def to_list(self):
        # bottom -> top
        pass


class LinkedStackType:
    """Linked stack: _top -> NodeType -> NodeType -> None."""

    def __init__(self):
        # TODO: _top = None and a length counter
        pass

    def is_empty(self):
        pass

    def is_full(self):
        pass

    def length(self):
        pass

    def push(self, item):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def make_empty(self):
        pass

    def to_list(self):
        # bottom -> top (hint: walk from _top, then reverse by filling a [None] * n array from the back)
        pass


for s in (StackType(3), LinkedStackType()):
    s.push("a"); s.push("b")
    print(type(s).__name__, s.to_list(), s.top())
`,
      tests: `for make, name in ((lambda: StackType(3), "array"), (lambda: LinkedStackType(), "linked")):
    s = make()
    check(f"{name}: new stack is empty", lambda: s.is_empty() and s.length() == 0)
    check_raises(f"{name}: pop on empty raises", lambda: s.pop(), EmptyStackError)
    check_raises(f"{name}: top on empty raises", lambda: s.top(), EmptyStackError)
    s.push(10); s.push(20); s.push(30)
    check(f"{name}: to_list is bottom -> top", lambda: s.to_list(), [10, 20, 30])
    check(f"{name}: top is last pushed", lambda: s.top(), 30)
    check(f"{name}: top does not remove", lambda: s.length(), 3)
    check(f"{name}: pop returns LIFO order", lambda: [s.pop(), s.pop()], [30, 20])
    check(f"{name}: length after pops", lambda: s.length(), 1)
    s.push(40)
    check(f"{name}: push after pop", lambda: s.to_list(), [10, 40])
    s.make_empty()
    check(f"{name}: make_empty empties", lambda: s.is_empty() and s.to_list() == [])

a = StackType(3)
a.push(1); a.push(2); a.push(3)
check("array: is_full at capacity", lambda: a.is_full())
check("array: _top is index of top item", lambda: a._top, 2)
check_raises("array: push when full raises FullStackError", lambda: a.push(4), FullStackError)
a.pop()
check("array: popped slot cleared to None", lambda: a._items[2] is None)
check("array: capacity stays fixed", lambda: len(a._items), 3)
a.make_empty()
check("array: make_empty clears slots", lambda: a._items, [None, None, None])
check("array: make_empty resets _top", lambda: a._top, -1)

l = LinkedStackType()
for i in range(100):
    l.push(i)
check("linked: never full", lambda: not l.is_full() and l.length() == 100)
check("linked: _top node holds last item", lambda: l._top.info, 99)
check("linked: second node is previous item", lambda: l._top.next.info, 98)
`,
      solutionCode: `class FullStackError(Exception):
    pass


class EmptyStackError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class StackType:
    """Array-based stack."""

    def __init__(self, max_items=5):
        self._items = [None] * max_items
        self._max_items = max_items
        self._top = -1

    def is_empty(self):
        return self._top == -1

    def is_full(self):
        return self._top == self._max_items - 1

    def length(self):
        return self._top + 1

    def push(self, item):
        if self.is_full():
            raise FullStackError("stack is full")
        self._top += 1
        self._items[self._top] = item

    def pop(self):
        if self.is_empty():
            raise EmptyStackError("stack is empty")
        item = self._items[self._top]
        self._items[self._top] = None
        self._top -= 1
        return item

    def top(self):
        if self.is_empty():
            raise EmptyStackError("stack is empty")
        return self._items[self._top]

    def make_empty(self):
        for i in range(self._top + 1):
            self._items[i] = None
        self._top = -1

    def to_list(self):
        return [self._items[i] for i in range(self._top + 1)]


class LinkedStackType:
    """Linked stack: _top -> NodeType -> NodeType -> None."""

    def __init__(self):
        self._top = None
        self._length = 0

    def is_empty(self):
        return self._top is None

    def is_full(self):
        return False

    def length(self):
        return self._length

    def push(self, item):
        self._top = NodeType(item, self._top)
        self._length += 1

    def pop(self):
        if self.is_empty():
            raise EmptyStackError("stack is empty")
        item = self._top.info
        self._top = self._top.next
        self._length -= 1
        return item

    def top(self):
        if self.is_empty():
            raise EmptyStackError("stack is empty")
        return self._top.info

    def make_empty(self):
        self._top = None
        self._length = 0

    def to_list(self):
        out = [None] * self._length
        i = self._length - 1
        node = self._top
        while node is not None:
            out[i] = node.info
            i -= 1
            node = node.next
        return out


for s in (StackType(3), LinkedStackType()):
    s.push("a"); s.push("b")
    print(type(s).__name__, s.to_list(), s.top())
`,
      forbidden: [
        { pattern: ".append(", message: "The array is fixed: store at `self._items[self._top]` instead of appending." },
        { pattern: "_items.pop(", message: "Clear the slot with `None` and move `_top` yourself instead of `list.pop`." },
        { pattern: ".insert(", message: "No `insert`: a stack only changes at the top." },
        { pattern: "deque(", message: "Implement the stack yourself instead of using `collections.deque`." },
        { pattern: "reversed(", message: "Fill the output array from the back yourself so you practice the index arithmetic." },
      ],
    },
    {
      id: "ds-02-lab2",
      filename: "stack_applications.py",
      title: "Bracket Checker & Postfix Calculator",
      scenario: `You are building two tools for the *Programming Fundamentals* auto-grader:

1. A **bracket checker** that rejects submissions with unbalanced \`()\`, \`[]\`, \`{}\`.
2. A **postfix calculator** that grades Reverse-Polish homework answers.

Both must use the provided \`LinkedStackType\`, not a Python list used as a stack.`,
      tasks: [
        "`is_balanced(text)`: return True if every bracket closes in the right order. Non-bracket characters are ignored.",
        "`evaluate_postfix(expr)`: tokens are separated by spaces. Operands are integers (possibly negative, e.g. `-4`). Operators are `+ - * /`.",
        "Pop **b first, then a**, and push `a op b`. `/` is integer division that **truncates toward zero** like C++ (`int(a / b)`).",
        "Raise `ValueError` for a malformed expression: too few operands, leftover operands, an empty string or an unknown token.",
        "Let division by zero raise `ZeroDivisionError`.",
        "Do not use `eval()` and do not use a Python list as your stack.",
      ],
      starterCode: `class EmptyStackError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class LinkedStackType:
    """Provided: a complete linked stack. Use it in both functions."""

    def __init__(self):
        self._top = None
        self._length = 0

    def is_empty(self):
        return self._top is None

    def length(self):
        return self._length

    def push(self, item):
        self._top = NodeType(item, self._top)
        self._length += 1

    def pop(self):
        if self._top is None:
            raise EmptyStackError("stack is empty")
        item = self._top.info
        self._top = self._top.next
        self._length -= 1
        return item

    def top(self):
        if self._top is None:
            raise EmptyStackError("stack is empty")
        return self._top.info


def is_balanced(text):
    # TODO: push openers, match closers, stack must end empty
    pass


def evaluate_postfix(expr):
    # TODO: operands -> push; operator -> pop b, pop a, push a op b
    # raise ValueError for malformed input
    pass


print(is_balanced("def f(a[0]): { return (a) }"))
print(evaluate_postfix("5 3 - 4 *"))
`,
      tests: `check("balanced simple", lambda: is_balanced("()[]{}"))
check("balanced nested", lambda: is_balanced("{[()()]}"))
check("balanced with code text", lambda: is_balanced("if (a[i] > 0) { x = f(b[j]); }"))
check("empty string is balanced", lambda: is_balanced(""))
check("wrong order rejected", lambda: not is_balanced("([)]"))
check("unclosed opener rejected", lambda: not is_balanced("((x)"))
check("closer with empty stack rejected", lambda: not is_balanced("x)("))
check("postfix 5 3 - 4 *", lambda: evaluate_postfix("5 3 - 4 *"), 8)
check("postfix operand order for -", lambda: evaluate_postfix("10 4 -"), 6)
check("postfix operand order for /", lambda: evaluate_postfix("20 5 /"), 4)
check("postfix truncates toward zero", lambda: evaluate_postfix("-7 2 /"), -3)
check("postfix single operand", lambda: evaluate_postfix("42"), 42)
check("postfix negative operand", lambda: evaluate_postfix("-4 6 +"), 2)
check("postfix longer expression", lambda: evaluate_postfix("2 3 4 * + 5 -"), 9)
check_raises("too few operands", lambda: evaluate_postfix("4 +"), ValueError)
check_raises("leftover operands", lambda: evaluate_postfix("1 2 3 +"), ValueError)
check_raises("empty expression", lambda: evaluate_postfix(""), ValueError)
check_raises("unknown token", lambda: evaluate_postfix("2 3 ^"), ValueError)
check_raises("division by zero", lambda: evaluate_postfix("5 0 /"), ZeroDivisionError)
`,
      solutionCode: `class EmptyStackError(Exception):
    pass


class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class LinkedStackType:
    """Provided: a complete linked stack. Use it in both functions."""

    def __init__(self):
        self._top = None
        self._length = 0

    def is_empty(self):
        return self._top is None

    def length(self):
        return self._length

    def push(self, item):
        self._top = NodeType(item, self._top)
        self._length += 1

    def pop(self):
        if self._top is None:
            raise EmptyStackError("stack is empty")
        item = self._top.info
        self._top = self._top.next
        self._length -= 1
        return item

    def top(self):
        if self._top is None:
            raise EmptyStackError("stack is empty")
        return self._top.info


def is_balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = LinkedStackType()
    for ch in text:
        if ch in "([{":
            stack.push(ch)
        elif ch in ")]}":
            if stack.is_empty() or stack.pop() != pairs[ch]:
                return False
    return stack.is_empty()


def _is_int(token):
    if token.startswith("-") and len(token) > 1:
        token = token[1:]
    return token.isdigit()


def evaluate_postfix(expr):
    stack = LinkedStackType()
    for token in expr.split():
        if _is_int(token):
            stack.push(int(token))
        elif token in ("+", "-", "*", "/"):
            if stack.length() < 2:
                raise ValueError(f"not enough operands for '{token}'")
            b = stack.pop()
            a = stack.pop()
            if token == "+":
                stack.push(a + b)
            elif token == "-":
                stack.push(a - b)
            elif token == "*":
                stack.push(a * b)
            else:
                if b == 0:
                    raise ZeroDivisionError("division by zero")
                stack.push(int(a / b))
        else:
            raise ValueError(f"unknown token '{token}'")
    if stack.length() != 1:
        raise ValueError("malformed expression")
    return stack.pop()


print(is_balanced("def f(a[0]): { return (a) }"))
print(evaluate_postfix("5 3 - 4 *"))
`,
      forbidden: [
        { pattern: "eval(", message: "Evaluate with your stack, not Python's `eval`." },
        { pattern: ".append(", message: "Use `LinkedStackType.push`, not a Python list as a stack." },
        { pattern: "deque(", message: "Use the provided `LinkedStackType`." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Starting from an empty stack, you run: `push(1)`, `push(2)`, `pop()`, `push(3)`, `push(4)`, `pop()`. What does `top()` return now?",
      options: ["1", "2", "3", "4"],
      answer: 2,
      explanation: "The states are [1] → [1,2] → [1] → [1,3] → [1,3,4] → [1,3]. The top is 3.",
    },
    {
      kind: "mcq",
      prompt: "In the array implementation where `_top` starts at -1, which condition correctly means **the stack is full**?",
      options: [
        "`self._top == self._max_items`",
        "`self._top == self._max_items - 1`",
        "`self._top > self._max_items`",
        "`self._items[self._top] is not None`",
      ],
      answer: 1,
      explanation:
        "`_top` is the index of the top item. The last valid index is `max_items - 1`. Testing against `max_items` lets one more push run and crash with an `IndexError`.",
    },
    {
      kind: "mcq",
      prompt: "In a linked stack, which statement order correctly pushes `new_node` onto the stack?",
      options: [
        "`self._top = new_node` then `new_node.next = self._top`",
        "`new_node.next = self._top` then `self._top = new_node`",
        "`new_node.next = None` then `self._top = new_node`",
        "`self._top.next = new_node` then `self._top = new_node`",
      ],
      answer: 1,
      explanation:
        "Link the new node to the current top **before** moving `_top`. Reversing the order makes the node point to itself and loses every item below it. Option C drops the rest of the stack, and option D attaches the node *below* the top.",
    },
    {
      kind: "mcq",
      prompt: "Which feature is the **best** fit for a stack?",
      options: [
        "Serving printer jobs in the order they were submitted",
        "The Undo command in a code editor",
        "Looking up a student record by ID",
        "Keeping a hospital waitlist sorted by arrival time",
      ],
      answer: 1,
      explanation:
        "Undo reverses the **most recent** action first: LIFO. Printer jobs and arrival-ordered waitlists are FIFO (queues), and lookup by ID calls for a search structure or hash table.",
    },
    {
      kind: "tf",
      prompt: "`pop()` on a linked stack is O(n) because you must walk to the last node of the list.",
      answer: false,
      explanation:
        "The top of a linked stack is the **first** node, which `_top` references directly. Popping just moves `_top = _top.next`, which is O(1). No traversal is needed.",
    },
    {
      kind: "short",
      prompt:
        "Compare the **array-based** and **linked** stack implementations. Cover memory use, when each is \"full\", and the Big-O of push/pop. When would you choose each?",
      modelAnswer: `Both give **O(1)** \`push\`, \`pop\` and \`top\`.

- **Array stack:** allocates one fixed block of \`max_items\` slots up front. That is memory-efficient per item (no references) and cache-friendly, but slots are wasted when the stack is mostly empty, and \`push\` fails with \`FullStackError\` when \`_top == max_items - 1\`.
- **Linked stack:** allocates one node per item, which costs an extra \`next\` reference each time. It grows and shrinks with the data and is only full when memory runs out.

Choose the **array** when the maximum size is known and small, such as an embedded device or a fixed undo depth. Choose the **linked** stack when the size is unpredictable, such as parsing arbitrarily nested input.`,
      rubric: [
        "Both implementations have O(1) push/pop/top",
        "Array: fixed capacity, full when _top == max_items - 1, may waste slots",
        "Linked: extra reference per node, grows dynamically, full only when memory runs out",
        "A sensible scenario for each choice",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? It evaluates a postfix expression on an array stack.",
      code: `class StackType:
    def __init__(self, max_items=4):
        self._items = [None] * max_items
        self._top = -1

    def push(self, x):
        self._top += 1
        self._items[self._top] = x

    def pop(self):
        x = self._items[self._top]
        self._items[self._top] = None
        self._top -= 1
        return x


s = StackType()
for token in "5 3 - 4 *".split():
    if token.isdigit():
        s.push(int(token))
    else:
        b = s.pop()
        a = s.pop()
        s.push(a - b if token == "-" else a * b)
    print(token, s._top, s._items)
print("result:", s.pop())`,
      answer: `5 0 [5, None, None, None]
3 1 [5, 3, None, None]
- 0 [2, None, None, None]
4 1 [2, 4, None, None]
* 0 [8, None, None, None]
result: 8`,
      explanation:
        "Operands are pushed. For `-`, the code pops b=3 then a=5 and pushes 5-3=2 at index 0, and both popped slots become None. For `*`, it pops b=4 and a=2 and pushes 8. The final pop returns 8.",
    },
    {
      kind: "bugfix",
      prompt: "Pushing the 4th item onto `StackType(3)` should raise `FullStackError`. Instead it crashes with `IndexError: list assignment index out of range`. What is the bug?",
      buggyCode: `class FullStackError(Exception):
    pass

class StackType:
    def __init__(self, max_items=3):
        self._items = [None] * max_items
        self._top = -1

    def is_full(self):
        return self._top == len(self._items)

    def push(self, item):
        if self.is_full():
            raise FullStackError("stack is full")
        self._top += 1
        self._items[self._top] = item`,
      fixedCode: `class FullStackError(Exception):
    pass

class StackType:
    def __init__(self, max_items=3):
        self._items = [None] * max_items
        self._top = -1

    def is_full(self):
        return self._top == len(self._items) - 1   # last valid index

    def push(self, item):
        if self.is_full():
            raise FullStackError("stack is full")
        self._top += 1
        self._items[self._top] = item`,
      options: [
        "`push` must decrement `_top` before storing the item.",
        "`is_full` compares the index `_top` with the capacity instead of capacity - 1.",
        "`_top` should start at 0, not -1.",
        "`[None] * max_items` creates a list that cannot be assigned to.",
      ],
      answer: 1,
      explanation:
        "With 3 items, `_top` is 2, so `2 == 3` is False and push runs: `_top` becomes 3 and `_items[3]` is out of range. Full means `_top` holds the last valid index, `max_items - 1`.",
    },
  ],
  leetcode: [20, 155, 150],
};

export default lesson;
