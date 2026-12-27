import type { Lesson } from "../../types/content";

const lesson: Lesson = {
  id: "ds-12",
  number: 12,
  title: "Binary Trees & Binary Search Trees",
  subtitle: "Terminology, the BST property, recursive put/get/delete, four traversals, balance, and bounded validation",
  chapter: "Ch. 10",
  weeks: "Weeks 14–15",
  clos: { official: ["CSLO1", "CSLO3", "CSLO4"], practiced: ["CSLO2"] },
  objectives: [
    "Describe binary trees with the right vocabulary: **root, leaf, level, height, subtree, full, complete**.",
    "State the **BST property** and implement recursive `put` / `get` using the `node.left = self._put_rec(node.left, item)` pattern.",
    "Delete from a BST in all three cases (**0, 1, 2 children**), using the in-order **predecessor** or **successor**.",
    "Produce **preorder, inorder, postorder** and **level-order (BFS)** traversals by hand and in code.",
    "Explain why **skewed** trees degrade to O(n), and validate a BST correctly with `(min_val, max_val)` bounds.",
  ],
  concepts: [
    {
      title: "Binary tree vocabulary",
      body: `A **binary tree** is either empty, or a node holding \`info\` with a **left** and a **right** subtree. Each subtree is itself a binary tree.

| Term | Meaning |
| --- | --- |
| **Root** | the top node (the only one with no parent) |
| **Leaf** | a node with no children |
| **Level** | distance from the root (root = level 0) |
| **Height** | number of levels (empty tree = 0, single node = 1) |
| **Subtree** | a node plus all of its descendants |
| **Full** | every node has 0 or 2 children |
| **Complete** | every level is full except possibly the last, which is filled left to right |

A binary tree of height *h* holds at most **2ʰ − 1** nodes.`,
      callout: { tone: "info", text: "Height conventions vary: some books count edges, so a single node has height 0. In this course height counts **levels**, which matches LeetCode's \"maximum depth\"." },
    },
    {
      title: "The Binary Search Tree property",
      body: `For **every** node:
- all keys in its **left subtree** are **smaller** than \`node.info\`
- all keys in its **right subtree** are **larger** than \`node.info\`

The rule applies to the **whole subtree**, not just the immediate children.

Consequences:
- \`get\` discards one subtree per comparison, which costs **O(h)**.
- An **inorder** traversal visits the keys in **sorted** order.
- The minimum is the leftmost node and the maximum is the rightmost.`,
      code: `class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None     # smaller keys
        self.right = None    # larger keys`,
      lang: "python",
    },
    {
      title: "Recursive put: always assign the return value",
      body: `Dale's recursive insert returns the (possibly new) root of each subtree, and the caller **re-attaches** it:

- Base case: an empty spot → return a new node.
- General case: recurse left or right and **assign the result back** to \`node.left\` / \`node.right\`.`,
      code: `def put(self, item):
    self._root = self._put_rec(self._root, item)

def _put_rec(self, node, item):
    if node is None:
        return TreeNode(item)                          # base case
    if item < node.info:
        node.left = self._put_rec(node.left, item)     # re-attach!
    elif item > node.info:
        node.right = self._put_rec(node.right, item)
    return node                                        # duplicates ignored`,
      lang: "python",
      callout: { tone: "warn", text: "Classic bug: writing `self._put_rec(node.left, item)` without `node.left = ...`. The new node is created and then thrown away, so the tree never grows." },
    },
    {
      title: "Delete: three cases",
      body: `First find the node, then handle it by number of children:

1. **Leaf (0 children):** return \`None\`, so the parent's link becomes empty.
2. **One child:** return that child, which lifts it into the deleted node's place.
3. **Two children:** copy in the **in-order predecessor** (the largest key in the left subtree), then delete the predecessor from the left subtree. The in-order successor (smallest key in the right subtree) works symmetrically.

Example: deleting **50** from the tree built from [50, 30, 70, 20, 40, 60, 80] with the predecessor puts **40** at the root.`,
      code: `def _delete_rec(self, node, item):
    if node is None:
        return None
    if item < node.info:
        node.left = self._delete_rec(node.left, item)
    elif item > node.info:
        node.right = self._delete_rec(node.right, item)
    else:
        if node.left is None:
            return node.right          # 0 or 1 child
        if node.right is None:
            return node.left           # 1 child
        pred = node.left               # 2 children: predecessor
        while pred.right is not None:
            pred = pred.right
        node.info = pred.info
        node.left = self._delete_rec(node.left, pred.info)
    return node`,
      lang: "python",
    },
    {
      title: "Four traversals",
      body: `For the tree built from [50, 30, 70, 20, 40, 60, 80]:

| Traversal | Order | Result |
| --- | --- | --- |
| **Preorder** | node, left, right | 50 30 20 40 70 60 80 |
| **Inorder** | left, node, right | 20 30 40 50 60 70 80 (sorted) |
| **Postorder** | left, right, node | 20 40 30 60 80 70 50 |
| **Level-order** | level by level (BFS) | 50 30 70 20 40 60 80 |

Typical uses: preorder **copies** a tree, inorder gives **sorted output**, and postorder **deletes/frees** a tree (children before parent). Level-order uses a **queue** instead of recursion.`,
      code: `from collections import deque

def level_order(root):
    out, q = [], deque([root] if root else [])
    while q:
        node = q.popleft()          # O(1), unlike list.pop(0)
        out.append(node.info)
        if node.left:
            q.append(node.left)
        if node.right:
            q.append(node.right)
    return out`,
      lang: "python",
    },
    {
      title: "Shape matters: skewed vs. balanced",
      body: `Every operation costs O(**h**), and the height depends on the **insertion order**:

| Insert order | Shape | Height for n = 15 | Search |
| --- | --- | --- | --- |
| 5, 10, 15, …, 75 (sorted) | **skewed**: effectively a linked list | 15 | O(n) |
| middle first, recursively | **balanced** | 4 | O(log n) |

To build a balanced BST from **sorted** data, make the **middle** element the root, then recursively build the left half and the right half.

Self-balancing trees (AVL, red-black) restore balance automatically after each insert. They are beyond this course.`,
      callout: { tone: "warn", text: "A BST is only fast when it is balanced. Inserting sorted data into a plain BST gives O(n) search, no better than a linked list." },
    },
    {
      title: "Validating a BST needs (min_val, max_val) bounds",
      body: `Checking only \`left.info < node.info < right.info\` is **not enough**.

**Counterexample:** root **10**, left child **5**, right child **15**, and **6** as the *left child of 15*.

- 5 < 10 < 15 ✔ and 6 < 15 ✔: every parent–child pair passes.
- But 6 lies in 10's **right** subtree and is smaller than 10, so the tree is **not** a BST. A search for 6 goes left at 10 and fails.

Fix: pass down the **allowed range**. Going left lowers \`max_val\` to \`node.info\`. Going right raises \`min_val\` to \`node.info\`.`,
      code: `def is_valid_bst(node, min_val=None, max_val=None):
    if node is None:
        return True
    if min_val is not None and node.info <= min_val:
        return False
    if max_val is not None and node.info >= max_val:
        return False
    return (is_valid_bst(node.left, min_val, node.info) and
            is_valid_bst(node.right, node.info, max_val))`,
      lang: "python",
    },
    {
      title: "Complexity summary",
      body: `| Operation | Balanced BST | Skewed BST | Sorted array | Hash table |
| --- | --- | --- | --- | --- |
| Search | O(log n) | O(n) | O(log n) | O(1) avg |
| Insert | O(log n) | O(n) | O(n) (shifting) | O(1) avg |
| Delete | O(log n) | O(n) | O(n) (shifting) | O(1) avg |
| Sorted traversal | O(n) | O(n) | O(n) | O(n log n) (needs a sort) |
| Min / max | O(log n) | O(n) | O(1) | O(n) |

**Choose a BST** when you need fast lookup **and** ordered operations: sorted output, k-th smallest, ranges. **Choose a hash table** when you only need lookup by exact key.`,
    },
  ],
  visualizer: "bst",
  visualizerIntro:
    "Build a BST by inserting keys, then search, and delete leaves, one-child nodes and two-child nodes (using the predecessor or successor). Load the sorted-insert demo to see a skewed tree, and animate the Preorder, Inorder, Postorder and Level-Order (BFS) traversals node by node.",
  demo: {
    title: "A recursive BST with four traversals",
    intro: "A compact BST in the Dale style. Run it, then follow the activity steps.",
    starterCode: `from collections import deque


class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None


class BST:
    def __init__(self):
        self._root = None

    def put(self, item):
        self._root = self._put_rec(self._root, item)

    def _put_rec(self, node, item):
        if node is None:
            return TreeNode(item)
        if item < node.info:
            node.left = self._put_rec(node.left, item)
        elif item > node.info:
            node.right = self._put_rec(node.right, item)
        return node

    def height(self):
        return self._height(self._root)

    def _height(self, node):
        if node is None:
            return 0
        return 1 + max(self._height(node.left), self._height(node.right))

    def preorder(self):
        return self._pre(self._root)

    def _pre(self, node):                 # node, left, right
        if node is None:
            return []
        return [node.info] + self._pre(node.left) + self._pre(node.right)

    def inorder(self):
        return self._in(self._root)

    def _in(self, node):                  # left, node, right
        if node is None:
            return []
        return self._in(node.left) + [node.info] + self._in(node.right)

    def postorder(self):
        return self._post(self._root)

    def _post(self, node):                # left, right, node
        if node is None:
            return []
        return self._post(node.left) + self._post(node.right) + [node.info]

    def level_order(self):
        out, q = [], deque([self._root] if self._root else [])
        while q:
            node = q.popleft()
            out.append(node.info)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        return out


tree = BST()
for x in [50, 30, 70, 20, 40, 60, 80]:
    tree.put(x)
print("preorder:   ", tree.preorder())
print("inorder:    ", tree.inorder())
print("postorder:  ", tree.postorder())
print("level-order:", tree.level_order())
print("height:", tree.height())

skewed = BST()
for x in range(5, 80, 5):          # sorted insertions: 5, 10, ..., 75
    skewed.put(x)
print("skewed height for 15 keys:", skewed.height())
`,
    activity: [
      "Run the code. Before looking at the output, predict the preorder sequence on paper.",
      "Why is the inorder output sorted? Explain it using the BST property.",
      "Insert the keys in the order **20, 30, 40, 50, 60, 70, 80** instead. What happens to the height and to the shape?",
      "Add a method `get(item)` that returns True/False with recursion. How many comparisons does it make to find 60 in the balanced tree? In the skewed tree?",
      "Pair discussion: which traversal would you use to print a folder tree with each folder before its contents? Which one would you use to delete every node safely?",
    ],
  },
  check: {
    question: "What is the **preorder** traversal of a tree with root 8, left child 3, and right child 10?",
    options: ["3 8 10", "8 3 10", "3 10 8", "10 8 3"],
    answer: 1,
    explanation: "Preorder visits the node first, then the left subtree, then the right: 8, 3, 10. Inorder would give 3 8 10, and postorder 3 10 8.",
  },
  labs: [
    {
      id: "ds-12-lab1",
      filename: "bst_kth_smallest.py",
      title: "Order-Statistic BST: kth_smallest(k)",
      scenario: `A grading dashboard keeps exam scores in a BST and must answer "what is the k-th lowest score?" quickly.

Augment each node with **size**, the number of nodes in its subtree. Then \`kth_smallest(k)\` can choose left, here or right at each node in **O(h)**, without visiting the whole tree.

Test tree: insert [50, 30, 70, 20, 40, 60, 80].`,
      tasks: [
        "`TreeNode(info)`: fields `info`, `left`, `right`, and `size = 1`.",
        "`put(item)`: recursive with `node.left = self._put_rec(node.left, item)`. **Ignore duplicates.** Recompute `node.size = 1 + size(left) + size(right)` on the way back up.",
        "`size()` returns the total node count. `contains(item)` searches recursively.",
        "`kth_smallest(k)`: with `left_size = size(node.left)`: if k ≤ left_size go left; if k == left_size + 1 return `node.info`; otherwise go right with `k - left_size - 1`.",
        "Raise `ValueError` when `k < 1` or `k > size()` (this includes the empty tree).",
        "`inorder()`: return the keys in sorted order (used to cross-check your answers).",
      ],
      starterCode: `class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None
        self.size = 1          # nodes in this subtree


class OrderStatisticBST:
    def __init__(self):
        self._root = None

    @staticmethod
    def _size(node):
        return 0 if node is None else node.size

    def size(self):
        pass

    def put(self, item):
        self._root = self._put_rec(self._root, item)

    def _put_rec(self, node, item):
        # TODO: base case, recurse with node.left = ... / node.right = ...
        # recompute node.size before returning
        pass

    def contains(self, item):
        pass

    def kth_smallest(self, k):
        # raise ValueError if k < 1 or k > size()
        pass

    def inorder(self):
        pass


t = OrderStatisticBST()
for score in [50, 30, 70, 20, 40, 60, 80]:
    t.put(score)
print(t.kth_smallest(3))
`,
      tests: `t = OrderStatisticBST()
check("empty tree size 0", lambda: t.size(), 0)
check_raises("kth_smallest on empty tree raises", lambda: t.kth_smallest(1), ValueError)
for x in [50, 30, 70, 20, 40, 60, 80]:
    t.put(x)
check("size after 7 puts", lambda: t.size(), 7)
check("root subtree size stored", lambda: t._root.size, 7)
check("left subtree size stored", lambda: t._root.left.size, 3)
check("inorder is sorted", lambda: t.inorder(), [20, 30, 40, 50, 60, 70, 80])
check("k=1 is the minimum", lambda: t.kth_smallest(1), 20)
check("k=3", lambda: t.kth_smallest(3), 40)
check("k=4 is the root", lambda: t.kth_smallest(4), 50)
check("k=5", lambda: t.kth_smallest(5), 60)
check("k=7 is the maximum", lambda: t.kth_smallest(7), 80)
check("every k matches inorder", lambda: [t.kth_smallest(k) for k in range(1, 8)], t.inorder())
check_raises("k = 0 raises ValueError", lambda: t.kth_smallest(0), ValueError)
check_raises("k = 8 raises ValueError", lambda: t.kth_smallest(8), ValueError)
check_raises("negative k raises ValueError", lambda: t.kth_smallest(-2), ValueError)
t.put(40)
check("duplicate ignored: size unchanged", lambda: (t.size(), t._root.size), (7, 7))
check("contains present", lambda: t.contains(60))
check("contains missing", lambda: not t.contains(65))
t.put(65)
check("after put(65): k=6 is 65", lambda: t.kth_smallest(6), 65)
check("sizes updated along the path", lambda: (t._root.size, t._root.right.size, t._root.right.left.size), (8, 4, 2))
`,
      solutionCode: `class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None
        self.size = 1          # nodes in this subtree


class OrderStatisticBST:
    def __init__(self):
        self._root = None

    @staticmethod
    def _size(node):
        return 0 if node is None else node.size

    def size(self):
        return self._size(self._root)

    def put(self, item):
        self._root = self._put_rec(self._root, item)

    def _put_rec(self, node, item):
        if node is None:
            return TreeNode(item)
        if item < node.info:
            node.left = self._put_rec(node.left, item)
        elif item > node.info:
            node.right = self._put_rec(node.right, item)
        # duplicates fall through unchanged; recomputing keeps size correct
        node.size = 1 + self._size(node.left) + self._size(node.right)
        return node

    def contains(self, item):
        return self._contains_rec(self._root, item)

    def _contains_rec(self, node, item):
        if node is None:
            return False
        if item < node.info:
            return self._contains_rec(node.left, item)
        if item > node.info:
            return self._contains_rec(node.right, item)
        return True

    def kth_smallest(self, k):
        if k < 1 or k > self.size():
            raise ValueError(f"k must be between 1 and {self.size()}, got {k}")
        node = self._root
        while node is not None:
            left_size = self._size(node.left)
            if k <= left_size:
                node = node.left
            elif k == left_size + 1:
                return node.info
            else:
                k -= left_size + 1
                node = node.right
        raise ValueError("unreachable: sizes are inconsistent")

    def inorder(self):
        out = []
        self._inorder_rec(self._root, out)
        return out

    def _inorder_rec(self, node, out):
        if node is not None:
            self._inorder_rec(node.left, out)
            out.append(node.info)
            self._inorder_rec(node.right, out)


t = OrderStatisticBST()
for score in [50, 30, 70, 20, 40, 60, 80]:
    t.put(score)
print(t.kth_smallest(3))
`,
      forbidden: [
        { pattern: "sorted(", message: "Use the subtree sizes (or a traversal), not `sorted()`, to find the k-th smallest." },
        { pattern: ".sort(", message: "The BST already keeps order: no sorting allowed." },
      ],
    },
    {
      id: "ds-12-lab2",
      filename: "balanced_bst_builder.py",
      title: "Balanced BST Builder + Height, Inorder & Level-Order",
      scenario: `A search index is rebuilt every night from a **sorted** list of keys. Inserting them in order would create a **skewed** tree of height 15. Instead, build a **balanced** BST by taking the **middle** element as the root and recursing on each half.

Input: \`[5, 10, 15, …, 75]\` (15 values). The result should have height **4**. Then verify the tree with inorder, level-order (BFS with \`collections.deque\`) and a bounded BST validator.`,
      tasks: [
        "`build_balanced_bst(values)`: return the root `TreeNode` (or `None` for an empty list). Use `mid = len // 2` on index ranges. Do not slice inside the recursion.",
        "`tree_height(root)`: the number of levels (empty = 0, single node = 1).",
        "`inorder(root)`: a list of keys in left–node–right order.",
        "`level_order(root)`: a list of levels, e.g. `[[40], [20, 60], ...]`, using `deque.popleft()` (O(1)), never `list.pop(0)`.",
        "`is_valid_bst(root, min_val=None, max_val=None)`: pass the bounds down, so that checking parent–child pairs alone cannot fool it.",
      ],
      starterCode: `from collections import deque


class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None


def build_balanced_bst(values):
    # TODO: helper build(lo, hi) on index ranges
    # mid = (lo + hi + 1) // 2   (same as lo + length // 2)
    pass


def tree_height(root):
    pass


def inorder(root):
    pass


def level_order(root):
    # list of levels using deque
    pass


def is_valid_bst(root, min_val=None, max_val=None):
    pass


root = build_balanced_bst(list(range(5, 80, 5)))
print(tree_height(root))
print(level_order(root))
`,
      tests: `VALUES = list(range(5, 80, 5))
check("input is 15 sorted values", lambda: (len(VALUES), VALUES[0], VALUES[-1]), (15, 5, 75))
root = build_balanced_bst(VALUES)
check("root is the middle value 40", lambda: root.info, 40)
check("height of balanced tree is 4", lambda: tree_height(root), 4)
check("inorder reproduces the sorted input", lambda: inorder(root), VALUES)
check("level order by level", lambda: level_order(root),
      [[40], [20, 60], [10, 30, 50, 70], [5, 15, 25, 35, 45, 55, 65, 75]])
check("balanced tree is a valid BST", lambda: is_valid_bst(root))
check("empty list -> None", lambda: build_balanced_bst([]) is None)
check("height of empty tree is 0", lambda: tree_height(None), 0)
check("inorder of empty tree", lambda: inorder(None), [])
check("level_order of empty tree", lambda: level_order(None), [])
one = build_balanced_bst([7])
check("single value: height 1", lambda: (one.info, tree_height(one)), (7, 1))
even = build_balanced_bst([1, 2, 3, 4])
check("even length: mid = len // 2 gives root 3", lambda: even.info, 3)
check("even length: height 3", lambda: tree_height(even), 3)
bad = TreeNode(10); bad.left = TreeNode(5); bad.right = TreeNode(15); bad.right.left = TreeNode(6)
check("detects deep violation (6 in 10's right subtree)", lambda: not is_valid_bst(bad))
bad2 = TreeNode(10); bad2.left = TreeNode(5); bad2.left.right = TreeNode(12)
check("detects deep violation (12 in 10's left subtree)", lambda: not is_valid_bst(bad2))
dup = TreeNode(10); dup.right = TreeNode(10)
check("duplicates are invalid", lambda: not is_valid_bst(dup))
skew = TreeNode(1); skew.right = TreeNode(2); skew.right.right = TreeNode(3)
check("skewed but valid BST", lambda: is_valid_bst(skew) and tree_height(skew) == 3)
`,
      solutionCode: `from collections import deque


class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None


def build_balanced_bst(values):
    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi + 1) // 2          # matches len // 2 for each range
        node = TreeNode(values[mid])
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node
    return build(0, len(values) - 1)


def tree_height(root):
    if root is None:
        return 0
    return 1 + max(tree_height(root.left), tree_height(root.right))


def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.info] + inorder(root.right)


def level_order(root):
    levels = []
    q = deque([root] if root is not None else [])
    while q:
        level = []
        for _ in range(len(q)):           # exactly the nodes of this level
            node = q.popleft()
            level.append(node.info)
            if node.left is not None:
                q.append(node.left)
            if node.right is not None:
                q.append(node.right)
        levels.append(level)
    return levels


def is_valid_bst(root, min_val=None, max_val=None):
    if root is None:
        return True
    if min_val is not None and root.info <= min_val:
        return False
    if max_val is not None and root.info >= max_val:
        return False
    return (is_valid_bst(root.left, min_val, root.info) and
            is_valid_bst(root.right, root.info, max_val))


root = build_balanced_bst(list(range(5, 80, 5)))
print(tree_height(root))
print(level_order(root))
`,
      forbidden: [
        { pattern: ".pop(0)", message: "`list.pop(0)` is O(n). Use `deque.popleft()` for the BFS queue." },
        { pattern: "sorted(", message: "The input is already sorted. Build from index ranges, no sorting needed." },
        { pattern: ".sort(", message: "The input is already sorted. Build from index ranges, no sorting needed." },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which traversal of a Binary Search Tree visits the keys in ascending sorted order?",
      options: ["Preorder", "Inorder", "Postorder", "Level-order"],
      answer: 1,
      explanation:
        "Inorder visits left subtree → node → right subtree. By the BST property, every key on the left is smaller and every key on the right is larger, so the output comes out sorted.",
    },
    {
      kind: "mcq",
      prompt:
        "A BST is built by inserting [50, 30, 70, 20, 40, 60, 80]. You delete **50** using the **in-order predecessor**. What is the new root?",
      options: ["30", "40", "60", "70"],
      answer: 1,
      explanation:
        "50 has two children. The in-order predecessor is the largest key in the left subtree: start at 30 and go right as far as possible, reaching 40. Copy 40 into the root, then delete the original 40 (a leaf).",
    },
    {
      kind: "mcq",
      prompt: "You insert 10, 20, 30, 40, 50 (in that order) into an empty BST. What is its height, and what is the worst-case search cost?",
      options: ["Height 3, O(log n)", "Height 5, O(n)", "Height 2, O(1)", "Height 5, O(log n)"],
      answer: 1,
      explanation:
        "Each key is larger than the previous one, so every node becomes the right child of the last. The tree is a chain of 5 levels. Search may visit every node, so it costs O(n).",
    },
    {
      kind: "mcq",
      prompt: "Which traversal is normally implemented with a **queue** instead of recursion?",
      options: ["Preorder", "Inorder", "Postorder", "Level-order (BFS)"],
      answer: 3,
      explanation:
        "Level-order visits nodes level by level: dequeue a node, then enqueue its children. Pre-, in- and postorder are depth-first and use recursion, or an explicit stack.",
    },
    {
      kind: "tf",
      prompt: "Searching a Binary Search Tree always takes O(log n) time.",
      answer: false,
      explanation:
        "Search costs O(h), where h is the height. That is O(log n) only when the tree is balanced. Inserting sorted data creates a skewed tree with h = n, so search becomes O(n).",
    },
    {
      kind: "short",
      prompt:
        "A student validates a BST by checking, at every node, that `node.left.info < node.info < node.right.info`. Explain why this is **insufficient**, give a counterexample tree, and describe how passing `(min_val, max_val)` bounds fixes it.",
      modelAnswer: `The BST property concerns **entire subtrees**, not just the direct children. Every key in the left subtree must be smaller than the node, and every key in the right subtree must be larger. A parent–child check cannot see grandchildren.

**Counterexample:** root **10** with left **5** and right **15**, where 15 has a left child **6**. Every parent–child pair passes (5 < 10 < 15 and 6 < 15). But 6 is in 10's **right** subtree and is smaller than 10, so the tree is **not** a BST. Searching for 6 would go left at 10 and never find it.

**Fix:** recurse with an allowed range. Start with \`(None, None)\`. Going **left** keeps \`min_val\` and sets \`max_val = node.info\`. Going **right** sets \`min_val = node.info\` and keeps \`max_val\`. Each node must satisfy \`min_val < node.info < max_val\`. In the counterexample, 6 is checked against the range (10, 15) and fails. This takes O(n) time, because each node is visited once.`,
      rubric: [
        "BST property applies to whole subtrees, not just children",
        "Gives a valid counterexample (deep node violating an ancestor's bound)",
        "Explains that the parent–child check passes on the counterexample",
        "Going left tightens max_val to node.info; going right tightens min_val",
        "Each node must satisfy min_val < info < max_val (O(n) total)",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this program print?",
      code: `from collections import deque

class Node:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None

def put(node, item):
    if node is None:
        return Node(item)
    if item < node.info:
        node.left = put(node.left, item)
    else:
        node.right = put(node.right, item)
    return node

def preorder(node):
    if node is None:
        return []
    return [node.info] + preorder(node.left) + preorder(node.right)

def postorder(node):
    if node is None:
        return []
    return postorder(node.left) + postorder(node.right) + [node.info]

def level_order(root):
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        out.append(node.info)
        if node.left:
            q.append(node.left)
        if node.right:
            q.append(node.right)
    return out

root = None
for x in [45, 25, 70, 10, 30, 60, 80, 27]:
    root = put(root, x)

print("pre:  ", *preorder(root))
print("post: ", *postorder(root))
print("level:", *level_order(root))`,
      answer: `pre:   45 25 10 30 27 70 60 80
post:  10 27 30 25 60 80 70 45
level: 45 25 70 10 30 60 80 27`,
      explanation:
        "The tree has root 45. Its left child is 25 (children 10 and 30, and 27 is the left child of 30). Its right child is 70 (children 60 and 80). Preorder visits node before subtrees, postorder visits subtrees before node, and level-order reads the tree level by level, so 27 (level 3) comes last.",
    },
    {
      kind: "bugfix",
      prompt:
        "After `for x in [50, 30, 70]: tree.put(x)`, the tree still contains **only 50**. Inserting 30 and 70 seemed to do nothing. What is the bug?",
      buggyCode: `class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None


class BST:
    def __init__(self):
        self._root = None

    def put(self, item):
        self._root = self._put_rec(self._root, item)

    def _put_rec(self, node, item):
        if node is None:
            return TreeNode(item)
        if item < node.info:
            self._put_rec(node.left, item)
        else:
            self._put_rec(node.right, item)
        return node`,
      fixedCode: `class TreeNode:
    def __init__(self, info):
        self.info = info
        self.left = None
        self.right = None


class BST:
    def __init__(self):
        self._root = None

    def put(self, item):
        self._root = self._put_rec(self._root, item)

    def _put_rec(self, node, item):
        if node is None:
            return TreeNode(item)
        if item < node.info:
            node.left = self._put_rec(node.left, item)     # re-attach the subtree
        else:
            node.right = self._put_rec(node.right, item)   # re-attach the subtree
        return node`,
      options: [
        "The base case should return `None` instead of a new node.",
        "The recursive calls' return values are never assigned.",
        "`put` should not assign to `self._root`.",
        "The comparison must be `item <= node.info`.",
      ],
      answer: 1,
      explanation:
        "`node.left` is `None` when the recursion reaches the empty spot. The base case returns a new `TreeNode`, but nothing stores it, so the reference is lost. Assigning the return value re-attaches each subtree, which is the core pattern of Dale's recursive BST operations. For validation, remember the related rule: pass `(min_val, max_val)` bounds down the recursion.",
    },
  ],
  leetcode: [94, 144, 145, 102, 104, 226, 700, 701, 450, 98, 230, 108, 235],
};

export default lesson;
