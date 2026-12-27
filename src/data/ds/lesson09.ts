import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-09",
  number: 9,
  title: "Recursion: Problem Solving",
  subtitle: "Base and general cases, the call stack, Dale's Three-Question Method, and recursion on lists and nested folders",
  chapter: "Ch. 5",
  weeks: "Week 10",
  clos: { official: ["CSLO4"], practiced: ["CSLO1", "CSLO2", "CSLO3"] },
  objectives: [
    "Identify the **base case** and **general (recursive) case** of a recursive definition.",
    "Trace recursive calls on the **run-time call stack**: pushing activation records and unwinding returns.",
    "Verify a recursive function with **Dale's Three-Question Method** (Base-Case, Smaller-Caller, General-Case).",
    "Write recursive observers on linked lists and recursive searches on nested (tree-shaped) data.",
    "Decide when recursion is appropriate and when iteration is better (e.g. naive Fibonacci recomputation).",
  ],
  concepts: [
    {
      title: "What is recursion?",
      body: `A **recursive** function solves a problem by calling itself on a **smaller instance** of the same problem.

Every correct recursive definition has:
- **Base case:** a version of the problem small enough to answer directly (no recursive call).
- **General case:** expresses the answer in terms of a smaller version of the same problem.

Factorial: \`n! = 1\` if \`n == 0\` (base), else \`n * (n-1)!\` (general).`,
      code: `def factorial(n):
    if n == 0:                       # base case
        return 1
    return n * factorial(n - 1)      # general case: smaller caller`,
      lang: "python",
    },
    {
      title: "Dale's Three-Question Verification Method",
      body: `Answer **yes** to all three questions and the recursive function is correct:

| # | Question | Factorial check |
| --- | --- | --- |
| 1 | **Base-Case Question:** Is there a non-recursive way out, and does it work correctly for that case? | \`n == 0\` returns 1 = 0! ✓ |
| 2 | **Smaller-Caller Question:** Does each recursive call work on a smaller case that eventually reaches the base case? | \`n - 1\` shrinks by 1 and reaches 0 ✓ |
| 3 | **General-Case Question:** Assuming the recursive call(s) work, does the whole function work? | if \`(n-1)!\` is right, \`n * (n-1)!\` = n! ✓ |

Question 3 is an **inductive leap of faith**: trust the smaller call and check only the combining step.`,
      callout: { tone: "tip", text: "Use the three questions on every recursive lab function before you press Run." },
    },
    {
      title: "The run-time call stack",
      body: `Each call pushes an **activation record** (stack frame) holding its parameters, local variables and return address.

- **Winding:** calls push frames until a base case is reached.
- **Unwinding:** each frame returns its value to the caller and is popped.

\`factorial(3)\` → \`factorial(2)\` → \`factorial(1)\` → \`factorial(0)\` returns 1, then 1·1 = 1, then 2·1 = 2, then 3·2 = **6**.

Depth *n* means *n* frames in memory at once, so recursion costs O(depth) extra space. Python raises \`RecursionError\` beyond roughly 1000 frames.`,
    },
    {
      title: "Recursion on linked lists",
      body: `A linked list is recursive by nature: a list is either **empty** (\`None\`) or **a node followed by a smaller list**.

- Base case: \`node is None\`
- General case: handle \`node.info\`, then recurse on \`node.next\`

Dale's **RevPrint** prints a list backwards without a back pointer: recurse first, print after the call returns.`,
      code: `def length_rec(node):
    if node is None:
        return 0
    return 1 + length_rec(node.next)

def rev_print(node):
    if node is not None:
        rev_print(node.next)     # print the rest first...
        print(node.info)         # ...then this node, on the way back`,
      lang: "python",
    },
    {
      title: "Recursion on nested structures",
      body: `Recursion shines when data is **nested**: folders inside folders, expressions inside expressions, trees (Lesson 12).

For a folder tree stored as nested dictionaries:
- **Base case:** a file, or an empty folder
- **General case:** for each entry, recurse into sub-folders and combine the results

The recursive version mirrors the shape of the data, while a loop-only version needs an explicit stack.`,
      code: `def count_files(folder):
    total = 0
    for name, value in folder.items():
        if isinstance(value, dict):          # sub-folder: recurse
            total += count_files(value)
        else:                                # file: base case
            total += 1
    return total`,
      lang: "python",
    },
    {
      title: "Recursion vs. iteration: naive Fibonacci",
      body: `\`fib(n) = fib(n-1) + fib(n-2)\` written directly recomputes the same values over and over.

| n | fib(n) | calls made by naive recursion |
| --- | --- | --- |
| 10 | 55 | 177 |
| 20 | 6,765 | 21,891 |
| 30 | 832,040 | 2,692,537 |

The number of calls is \`2·fib(n+1) − 1\`, which grows **exponentially**. A simple loop needs only *n* steps and O(1) space.`,
      code: `def fib_iter(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
      lang: "python",
      callout: { tone: "warn", text: "A clear recursive definition is not automatically an efficient algorithm. Count the calls." },
    },
    {
      title: "When to use recursion (Dale's guidelines)",
      body: `Prefer recursion when:
- the **data or problem is recursive** (trees, nested folders, divide and conquer)
- the recursive solution is **much clearer** than the iterative one
- the **depth is small**, e.g. O(log n) for binary search, or the height of a balanced tree

Prefer iteration when:
- recursion is a simple **tail call**, e.g. summing a list front to back
- subproblems **overlap** (naive Fibonacci)
- depth can be **large** (a 100,000-node linked list would exceed the recursion limit)`,
    },
    {
      title: "Three classic recursion bugs",
      body: `1. **Missing or unreachable base case** → infinite recursion → \`RecursionError\`.
2. **The call does not get smaller**, e.g. \`f(n)\` calls \`f(n)\` or \`f(n + 1)\`. This fails Smaller-Caller.
3. **Forgetting \`return\`** on the recursive call. The value is computed and then thrown away, so the function returns \`None\`.

Each bug maps to one of Dale's three questions. That is why the method works as a checklist.`,
      code: `def total(nums):
    if not nums:
        return 0
    return nums[0] + total(nums[1:])   # 'return' is essential`,
      lang: "python",
    },
  ],
  visualizer: "recursion",
  visualizerIntro:
    "Step through recursive calls and watch frames push onto the call stack and unwind with their return values. Use the Three-Question checklist to verify each function before running it.",
  demo: {
    title: "Watching the call stack wind and unwind",
    intro: "This program prints every call indented by its depth, then compares naive and iterative Fibonacci by counting calls.",
    starterCode: `def factorial(n, depth=0):
    pad = "    " * depth
    print(f"{pad}factorial({n}) called")
    if n == 0:
        print(f"{pad}base case -> 1")
        return 1
    result = n * factorial(n - 1, depth + 1)
    print(f"{pad}factorial({n}) returns {result}")
    return result


print("Result:", factorial(4))
print()

calls = 0

def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


def fib_iter(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a


for n in [5, 10, 15, 20]:
    calls = 0
    value = fib(n)
    print(f"fib({n}) = {value:>5}   naive calls = {calls:>6}   iterative steps = {n}")
print("Iterative check:", fib_iter(20))
`,
    activity: [
      "Run the program. How many frames are on the stack at the moment `base case -> 1` prints?",
      "Apply Dale's three questions to `factorial` out loud. Which question fails if you change `n - 1` to `n + 1`?",
      "Look at the Fibonacci call counts. Predict the count for `fib(25)`, then check it with the formula `2·fib(n+1) − 1`.",
      "Write a recursive `sum_digits(n)` (e.g. 1234 → 10) and verify it with the three questions before running it.",
    ],
  },
  check: {
    question: "Which of Dale's three questions asks whether every recursive call works on a smaller problem that eventually reaches the base case?",
    options: ["Base-Case Question", "Smaller-Caller Question", "General-Case Question", "Termination-Proof Question"],
    answer: 1,
    explanation:
      "The **Smaller-Caller** question checks progress toward the base case. The Base-Case question checks the non-recursive exit, and the General-Case question checks the combining step, assuming the recursive call works.",
  },
  labs: [
    {
      id: "ds-09-lab1",
      filename: "recursive_ll_observers.py",
      title: "Recursive Observers on a Linked List",
      scenario: `A lab-grade system stores scores in a singly linked list. Your team lead wants the observer operations written **recursively**, as practice for tree code in Lesson 12.

Each public method calls a **private recursive helper** that takes a node. Base case: \`node is None\`. General case: handle \`node.info\` and recurse on \`node.next\`. **No loops** are allowed in this file, not even in the list builder.`,
      tasks: [
        "`_build(items, i)`: recursively create nodes for `items[i:]` and return the first node (`None` when `i == len(items)`). The constructor uses it.",
        "`count_item(target)` → `_count_rec(node, target)`: how many nodes hold `target`.",
        "`find_max()` → `_max_rec(node)`: the largest item; raise `ValueError` if the list is empty. Compare with `>` only, without built-in `max`.",
        "`length()` → `_length_rec(node)`.",
        "`to_list()` → `_to_list_rec(node)`: return a Python list of the items in order (for testing).",
        "Verify each helper with Dale's three questions before running the tests.",
      ],
      starterCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class ObserverRecursiveLinkedList:
    def __init__(self, items=()):
        self.list_data = self._build(list(items), 0)

    def _build(self, items, i):
        # TODO: base case i == len(items) -> None
        #       general case: NodeType(items[i], <rest built recursively>)
        pass

    def count_item(self, target):
        return self._count_rec(self.list_data, target)

    def _count_rec(self, node, target):
        pass

    def find_max(self):
        # TODO: raise ValueError on an empty list
        pass

    def _max_rec(self, node):
        pass

    def length(self):
        return self._length_rec(self.list_data)

    def _length_rec(self, node):
        pass

    def to_list(self):
        return self._to_list_rec(self.list_data)

    def _to_list_rec(self, node):
        pass


scores = ObserverRecursiveLinkedList([72, 95, 64, 95, 88])
print(scores.to_list(), scores.count_item(95), scores.find_max())
`,
      tests: `empty = ObserverRecursiveLinkedList([])
check("empty list has no nodes", lambda: empty.list_data is None)
check("empty length is 0", lambda: empty.length(), 0)
check("count on empty list is 0", lambda: empty.count_item(5), 0)
check_raises("find_max on empty raises ValueError", lambda: empty.find_max(), ValueError)

lst = ObserverRecursiveLinkedList([3, 9, 2, 9, 1])
check("builder keeps order", lambda: lst.to_list(), [3, 9, 2, 9, 1])
check("length counts nodes", lambda: lst.length(), 5)
check("count duplicates", lambda: lst.count_item(9), 2)
check("count single", lambda: lst.count_item(3), 1)
check("count absent", lambda: lst.count_item(42), 0)
check("find_max with duplicates", lambda: lst.find_max(), 9)
check("max at head", lambda: ObserverRecursiveLinkedList([50, 4, 7]).find_max(), 50)
check("max at tail", lambda: ObserverRecursiveLinkedList([4, 7, 50]).find_max(), 50)
check("single element max", lambda: ObserverRecursiveLinkedList([-3]).find_max(), -3)
check("all negative", lambda: ObserverRecursiveLinkedList([-5, -2, -9]).find_max(), -2)
check("works on strings (generic)", lambda: ObserverRecursiveLinkedList(["pear", "apple", "zoo"]).find_max(), "zoo")
big = ObserverRecursiveLinkedList(list(range(200)))
check("200-node list length", lambda: big.length(), 200)
check("200-node list max", lambda: big.find_max(), 199)
check("list_data is a real node chain", lambda: lst.list_data.next.next.info, 2)
`,
      solutionCode: `class NodeType:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next


class ObserverRecursiveLinkedList:
    def __init__(self, items=()):
        self.list_data = self._build(list(items), 0)

    def _build(self, items, i):
        if i == len(items):                              # base case
            return None
        return NodeType(items[i], self._build(items, i + 1))

    def count_item(self, target):
        return self._count_rec(self.list_data, target)

    def _count_rec(self, node, target):
        if node is None:                                 # base case
            return 0
        here = 1 if node.info == target else 0
        return here + self._count_rec(node.next, target)

    def find_max(self):
        if self.list_data is None:
            raise ValueError("find_max() on an empty list")
        return self._max_rec(self.list_data)

    def _max_rec(self, node):
        if node.next is None:                            # base case: one node left
            return node.info
        rest_max = self._max_rec(node.next)
        return node.info if node.info > rest_max else rest_max

    def length(self):
        return self._length_rec(self.list_data)

    def _length_rec(self, node):
        if node is None:
            return 0
        return 1 + self._length_rec(node.next)

    def to_list(self):
        return self._to_list_rec(self.list_data)

    def _to_list_rec(self, node):
        if node is None:
            return []
        return [node.info] + self._to_list_rec(node.next)


scores = ObserverRecursiveLinkedList([72, 95, 64, 95, 88])
print(scores.to_list(), scores.count_item(95), scores.find_max())
`,
      forbidden: [
        { pattern: "while ", message: "No loops: solve it with a recursive helper (base case + smaller caller)." },
        { pattern: "for ", message: "No loops: recurse on `node.next` instead of iterating." },
        { pattern: " max(", message: "Compare `node.info` with the recursive result yourself, without built-in `max`." },
        { pattern: ".count(", message: "Count matches recursively instead of using `list.count`." },
      ],
    },
    {
      id: "ds-09-lab2",
      filename: "nested_folder_search.py",
      title: "Recursive Search in a Nested Folder Tree",
      scenario: `A course-project repository is stored as **nested dictionaries**: a key that maps to a \`dict\` is a **folder**, and a key that maps to an \`int\` is a **file** (the int is its size in bytes).

The repository holds five files:
- \`README.md\`
- \`src/main.py\`
- \`src/utils/stack.py\`
- \`src/utils/queue.py\`
- \`tests/test_queue.py\`

Write recursive functions that search and measure the tree, the way an IDE's "Go to file" does. Visit entries in **insertion order, depth-first**.`,
      tasks: [
        "`find_file_path(folder, target_filename, prefix=\"\")`: return the path of the first file named `target_filename`, joined with `/` (e.g. `\"src/utils/queue.py\"`), or `None`. A folder whose name matches is **not** a file.",
        "`count_files(folder)`: total number of files at every depth.",
        "`total_size(folder)`: sum of all file sizes.",
        "`max_depth(folder)`: a folder with no sub-folders has depth 1. Otherwise its depth is 1 + the deepest sub-folder.",
        "Each function needs a clear base case (a file, or a folder with nothing left to explore). Do not use `os`/`pathlib`: the tree is in memory.",
      ],
      starterCode: `project = {
    "README.md": 1200,
    "src": {
        "main.py": 3400,
        "utils": {
            "stack.py": 2100,
            "queue.py": 2300,
        },
    },
    "tests": {
        "test_queue.py": 1800,
    },
}


def find_file_path(folder, target_filename, prefix=""):
    # TODO: for each (name, value): if file and name matches -> return prefix + name
    #       if folder -> recurse with prefix + name + "/" and return a hit
    pass


def count_files(folder):
    pass


def total_size(folder):
    pass


def max_depth(folder):
    pass


print(find_file_path(project, "queue.py"))
print(count_files(project), total_size(project), max_depth(project))
`,
      tests: `check("root-level file", lambda: find_file_path(project, "README.md"), "README.md")
check("nested two levels", lambda: find_file_path(project, "queue.py"), "src/utils/queue.py")
check("nested one level", lambda: find_file_path(project, "main.py"), "src/main.py")
check("other branch", lambda: find_file_path(project, "test_queue.py"), "tests/test_queue.py")
check("missing file returns None", lambda: find_file_path(project, "heap.py"), None)
check("folder name is not a file", lambda: find_file_path(project, "utils"), None)
check("empty folder returns None", lambda: find_file_path({}, "a.py"), None)
dup = {"a": {"queue.py": 1}, "queue.py": 2}
check("first match in depth-first insertion order", lambda: find_file_path(dup, "queue.py"), "a/queue.py")
check("count_files", lambda: count_files(project), 5)
check("count_files empty", lambda: count_files({}), 0)
check("total_size", lambda: total_size(project), 1200 + 3400 + 2100 + 2300 + 1800)
check("max_depth of project", lambda: max_depth(project), 3)
check("max_depth of flat folder", lambda: max_depth({"a.txt": 5}), 1)
check("max_depth of empty folder", lambda: max_depth({}), 1)
deep = {"l1": {"l2": {"l3": {"l4": {"x.py": 1}}}}}
check("deep path", lambda: find_file_path(deep, "x.py"), "l1/l2/l3/l4/x.py")
check("deep max_depth", lambda: max_depth(deep), 5)
check("project tree not modified", lambda: list(project["src"]["utils"].keys()), ["stack.py", "queue.py"])
`,
      solutionCode: `project = {
    "README.md": 1200,
    "src": {
        "main.py": 3400,
        "utils": {
            "stack.py": 2100,
            "queue.py": 2300,
        },
    },
    "tests": {
        "test_queue.py": 1800,
    },
}


def find_file_path(folder, target_filename, prefix=""):
    for name, value in folder.items():
        if isinstance(value, dict):
            found = find_file_path(value, target_filename, prefix + name + "/")
            if found is not None:
                return found
        elif name == target_filename:          # base case: matching file
            return prefix + name
    return None                                # base case: nothing left here


def count_files(folder):
    total = 0
    for value in folder.values():
        if isinstance(value, dict):
            total += count_files(value)
        else:
            total += 1
    return total


def total_size(folder):
    size = 0
    for value in folder.values():
        if isinstance(value, dict):
            size += total_size(value)
        else:
            size += value
    return size


def max_depth(folder):
    deepest = 0
    for value in folder.values():
        if isinstance(value, dict):
            d = max_depth(value)
            if d > deepest:
                deepest = d
    return 1 + deepest


print(find_file_path(project, "queue.py"))
print(count_files(project), total_size(project), max_depth(project))
`,
      forbidden: [
        { pattern: "import os", message: "The tree lives in memory as dictionaries: recurse over them instead of using `os`." },
        { pattern: "pathlib", message: "Build the path string yourself while recursing (`prefix + name + \"/\"`)." },
        { pattern: "os.walk", message: "Write the recursive walk yourself instead of using `os.walk`." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "A recursive function has no reachable base case. What happens when it runs in Python?",
      options: [
        "It returns `None` immediately.",
        "It loops forever without using any memory.",
        "Python raises `RecursionError`.",
        "Python automatically converts it into a loop.",
      ],
      answer: 2,
      explanation:
        "Each call pushes a new activation record. With no way out, the stack grows until the recursion limit (about 1000 frames) and Python raises `RecursionError`. Python does not do tail-call elimination.",
    },
    {
      kind: "mcq",
      prompt: "\"Assuming the recursive call returns the correct answer for the smaller problem, does the function compute the correct answer overall?\" This is Dale's:",
      options: ["Base-Case Question", "Smaller-Caller Question", "General-Case Question", "Loop-Invariant Question"],
      answer: 2,
      explanation:
        "The General-Case Question is the inductive step: trust the recursive call and check that the combining logic is right.",
    },
    {
      kind: "mcq",
      prompt: "How many calls (including the first) does the naive recursive `fib(5)` make, where `fib(n) = n` for `n < 2`?",
      code: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
      options: ["5", "9", "15", "32"],
      answer: 2,
      explanation:
        "calls(n) = 1 + calls(n−1) + calls(n−2), with calls(0) = calls(1) = 1. That gives 1, 1, 3, 5, 9, **15**. Equivalently 2·fib(6) − 1 = 2·8 − 1 = 15. Most of those calls recompute values already found.",
    },
    {
      kind: "mcq",
      prompt: "In which situation is an **iterative** solution clearly preferable to recursion?",
      options: [
        "Printing every file in a deeply nested folder tree.",
        "Traversing a binary search tree in order.",
        "Summing a 100,000-node linked list from front to back.",
        "Binary search on a sorted array of 1,000 items.",
      ],
      answer: 2,
      explanation:
        "Summing a list is a simple tail-style traversal. Recursion adds nothing in clarity, and 100,000 frames would exceed Python's recursion limit. The tree and folder cases are naturally recursive, and binary search only recurses about log₂ n deep.",
    },
    {
      kind: "tf",
      prompt: "Every recursive algorithm can be rewritten iteratively, if necessary by managing an explicit stack.",
      answer: true,
      explanation:
        "Recursion is implemented with the run-time call stack. Any recursive algorithm can be simulated by pushing and popping your own stack of 'frames' in a loop. That is exactly what the compiler-generated code does.",
    },
    {
      kind: "short",
      prompt: "Apply **Dale's Three-Question Method** to verify the function below. Answer each question explicitly.",
      code: `def sum_list(node):
    """Sum of the info fields in a singly linked list."""
    if node is None:
        return 0
    return node.info + sum_list(node.next)`,
      modelAnswer: `1. **Base-Case Question:** yes. When \`node is None\` (the empty list), the function returns 0 without recursing, and 0 is the correct sum of an empty list.
2. **Smaller-Caller Question:** yes. Each call passes \`node.next\`, a list one node shorter. After *n* calls it reaches \`None\`, the base case.
3. **General-Case Question:** yes. Assuming \`sum_list(node.next)\` correctly returns the sum of the rest of the list, adding \`node.info\` gives the sum of the whole list starting at \`node\`.

All three answers are yes, so the function is correct. It runs in O(n) time and uses O(n) stack space.`,
      rubric: [
        "Base case: None → 0, correct for an empty list",
        "Smaller caller: node.next is one shorter and reaches None",
        "General case: assume the recursive call is correct, add node.info",
        "Concludes the function is correct (all three yes)",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print? Watch the work done before and after the recursive call.",
      code: `def countdown(n):
    if n == 0:
        print("liftoff")
        return
    print("down", n)
    countdown(n - 1)
    print("up", n)

countdown(3)`,
      answer: `down 3
down 2
down 1
liftoff
up 1
up 2
up 3`,
      explanation:
        "The 'down' lines print while frames are pushed (winding). After the base case prints 'liftoff', each frame resumes after its recursive call and prints 'up' while unwinding, innermost first.",
    },
    {
      kind: "bugfix",
      prompt: "`product([2, 3, 4])` should return 24, but it crashes with `TypeError: unsupported operand type(s) for *: 'int' and 'NoneType'`. What is the bug?",
      buggyCode: `def product(nums):
    if len(nums) == 0:
        return 1
    nums[0] * product(nums[1:])`,
      fixedCode: `def product(nums):
    if len(nums) == 0:
        return 1
    return nums[0] * product(nums[1:])`,
      options: [
        "The base case should return 0, not 1.",
        "The general case never returns its result.",
        "`nums[1:]` does not make the list smaller.",
        "The function needs a loop instead of recursion.",
      ],
      answer: 1,
      explanation:
        "Without `return`, the product is computed and discarded, so `product([4])` returns `None`. Its caller then evaluates `3 * None` and raises a TypeError. It fails Dale's General-Case Question: the result is never combined and returned.",
    },
  ],
  leetcode: [509, 70],
};

export default lesson;
