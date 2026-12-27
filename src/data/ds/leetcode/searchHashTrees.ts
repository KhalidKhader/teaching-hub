// LeetCode practice for Lessons 10–12: searching, hashing, binary trees and BSTs.
// Summaries are our own restatements; follow the link for the official text.
import type { LeetCodeProblem } from "../../../types/content";

const problems: LeetCodeProblem[] = [
  /* ------------------------------------------------------------------ */
  /* Lesson 10: Searching                                                */
  /* ------------------------------------------------------------------ */
  {
    id: 704,
    title: "Binary Search",
    slug: "binary-search",
    difficulty: "Easy",
    lessons: [10],
    summary:
      "You get a list of distinct integers sorted in ascending order and a target. Return the index of the target, or -1 if it is missing, in O(log n) time. Example: `nums = [-1, 0, 3, 5, 9, 12]`, `target = 9` → `4`.",
    hints: [
      "Keep a search window `[low, high]` and look at the middle element each round. What does the middle value tell you about which half can be thrown away?",
      "Loop `while low <= high`. If `nums[mid] < target`, move `low = mid + 1`; if greater, move `high = mid - 1`. Using `<` instead of `<=` misses one-element windows.",
    ],
    starterCode: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        """Return the index of target in sorted nums, or -1."""
        pass
`,
    solutionCode: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        low, high = 0, len(nums) - 1
        while low <= high:                 # <= so a 1-element window is still checked
            mid = (low + high) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                low = mid + 1              # target can only be to the right
            else:
                high = mid - 1             # target can only be to the left
        return -1
`,
    tests: `s = Solution()
check("example: found", lambda: s.search([-1, 0, 3, 5, 9, 12], 9), 4)
check("example: missing", lambda: s.search([-1, 0, 3, 5, 9, 12], 2), -1)
check("first element", lambda: s.search([-1, 0, 3, 5, 9, 12], -1), 0)
check("last element", lambda: s.search([-1, 0, 3, 5, 9, 12], 12), 5)
check("single element found", lambda: s.search([5], 5), 0)
check("single element missing", lambda: s.search([5], -5), -1)
check("smaller than all", lambda: s.search([2, 4, 6], 1), -1)
check("larger than all", lambda: s.search([2, 4, 6], 7), -1)
`,
    complexity: {
      time: "O(log n)",
      space: "O(1)",
      explanation: "Each comparison halves the search window, so at most ⌊log₂ n⌋ + 1 iterations run. Only three index variables are stored.",
    },
  },
  {
    id: 35,
    title: "Search Insert Position",
    slug: "search-insert-position",
    difficulty: "Easy",
    lessons: [10],
    summary:
      "Given a sorted list of distinct integers and a target, return the target's index if present. Otherwise return the index where it would go to keep the list sorted. Example: `nums = [1, 3, 5, 6]`, `target = 2` → `1`.",
    hints: [
      "Run an ordinary binary search. When it fails, the loop has still narrowed things down to a precise spot. Which variable points at it?",
      "When `while low <= high` ends without finding the target, `low` is the first index whose value is greater than the target. That is the insert position.",
    ],
    starterCode: `class Solution:
    def searchInsert(self, nums: List[int], target: int) -> int:
        """Return the index of target, or where it should be inserted."""
        pass
`,
    solutionCode: `class Solution:
    def searchInsert(self, nums: List[int], target: int) -> int:
        low, high = 0, len(nums) - 1
        while low <= high:
            mid = (low + high) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        # Loop invariant: everything before low is < target,
        # everything after high is > target. So low is the insert slot.
        return low
`,
    tests: `s = Solution()
check("example: present", lambda: s.searchInsert([1, 3, 5, 6], 5), 2)
check("example: insert in middle", lambda: s.searchInsert([1, 3, 5, 6], 2), 1)
check("example: insert at end", lambda: s.searchInsert([1, 3, 5, 6], 7), 4)
check("insert at front", lambda: s.searchInsert([1, 3, 5, 6], 0), 0)
check("single element present", lambda: s.searchInsert([1], 1), 0)
check("single element, insert after", lambda: s.searchInsert([1], 2), 1)
check("single element, insert before", lambda: s.searchInsert([4], 3), 0)
`,
    complexity: {
      time: "O(log n)",
      space: "O(1)",
      explanation: "A single binary search. When it fails, `low` already holds the answer, so no extra scan is needed.",
    },
  },
  {
    id: 34,
    title: "Find First and Last Position of Element in Sorted Array",
    slug: "find-first-and-last-position-of-element-in-sorted-array",
    difficulty: "Medium",
    lessons: [10],
    summary:
      "The sorted list may contain duplicates. Return `[first, last]`, the first and last index of the target, or `[-1, -1]` if it is absent. The run must be O(log n). Example: `nums = [5, 7, 7, 8, 8, 10]`, `target = 8` → `[3, 4]`.",
    hints: [
      "One binary search can find *an* 8, but scanning left and right from there is O(n) in the worst case (think `[8, 8, 8, …]`). Can binary search keep going after it finds a match?",
      "Write a helper that, on a match, records `mid` and keeps searching: `high = mid - 1` to find the leftmost match, `low = mid + 1` to find the rightmost. Call it twice.",
    ],
    starterCode: `class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        """Return [first_index, last_index] of target, or [-1, -1]."""
        pass
`,
    solutionCode: `class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        def bound(leftmost: bool) -> int:
            low, high = 0, len(nums) - 1
            found = -1
            while low <= high:
                mid = (low + high) // 2
                if nums[mid] < target:
                    low = mid + 1
                elif nums[mid] > target:
                    high = mid - 1
                else:
                    found = mid            # remember the match...
                    if leftmost:
                        high = mid - 1     # ...and keep looking further left
                    else:
                        low = mid + 1      # ...or further right
            return found

        first = bound(True)
        if first == -1:
            return [-1, -1]
        return [first, bound(False)]
`,
    tests: `s = Solution()
check("example: duplicates", lambda: s.searchRange([5, 7, 7, 8, 8, 10], 8), [3, 4])
check("example: missing", lambda: s.searchRange([5, 7, 7, 8, 8, 10], 6), [-1, -1])
check("empty list", lambda: s.searchRange([], 0), [-1, -1])
check("single element match", lambda: s.searchRange([1], 1), [0, 0])
check("all elements equal", lambda: s.searchRange([2, 2, 2, 2], 2), [0, 3])
check("run at the start", lambda: s.searchRange([3, 3, 4, 5], 3), [0, 1])
check("run at the end", lambda: s.searchRange([1, 2, 9, 9, 9], 9), [2, 4])
check("unique occurrence", lambda: s.searchRange([1, 4, 6], 4), [1, 1])
`,
    complexity: {
      time: "O(log n)",
      space: "O(1)",
      explanation: "There are two independent binary searches, each O(log n). Neither one walks along the run of duplicates.",
    },
  },
  {
    id: 33,
    title: "Search in Rotated Sorted Array",
    slug: "search-in-rotated-sorted-array",
    difficulty: "Medium",
    lessons: [10],
    summary:
      "A sorted list of distinct integers was rotated at an unknown pivot, e.g. `[0, 1, 2, 4, 5, 6, 7]` became `[4, 5, 6, 7, 0, 1, 2]`. Return the target's index or -1 in O(log n). Example: `nums = [4, 5, 6, 7, 0, 1, 2]`, `target = 0` → `4`.",
    hints: [
      "Split the window at `mid`. At least one of the two halves, `[low..mid]` or `[mid..high]`, is still perfectly sorted. How can you tell which one?",
      "If `nums[low] <= nums[mid]`, the left half is sorted. Check whether the target lies in `nums[low] <= target < nums[mid]`. If it does, go left; otherwise go right. Mirror this when the right half is sorted.",
    ],
    starterCode: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        """Return the index of target in a rotated sorted list, or -1."""
        pass
`,
    solutionCode: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        low, high = 0, len(nums) - 1
        while low <= high:
            mid = (low + high) // 2
            if nums[mid] == target:
                return mid
            if nums[low] <= nums[mid]:
                # left half [low..mid] is sorted
                if nums[low] <= target < nums[mid]:
                    high = mid - 1
                else:
                    low = mid + 1
            else:
                # right half [mid..high] is sorted
                if nums[mid] < target <= nums[high]:
                    low = mid + 1
                else:
                    high = mid - 1
        return -1
`,
    tests: `s = Solution()
check("example: found after pivot", lambda: s.search([4, 5, 6, 7, 0, 1, 2], 0), 4)
check("example: missing", lambda: s.search([4, 5, 6, 7, 0, 1, 2], 3), -1)
check("single element missing", lambda: s.search([1], 0), -1)
check("single element found", lambda: s.search([1], 1), 0)
check("two elements rotated", lambda: s.search([3, 1], 1), 1)
check("target at index 0", lambda: s.search([5, 1, 3], 5), 0)
check("not rotated at all", lambda: s.search([1, 2, 3, 4, 5], 4), 3)
check("Lesson 10 lab list", lambda: s.search([45, 56, 68, 79, 8, 14, 23, 31], 14), 5)
check("Lesson 10 lab list, before pivot", lambda: s.search([45, 56, 68, 79, 8, 14, 23, 31], 68), 2)
`,
    complexity: {
      time: "O(log n)",
      space: "O(1)",
      explanation: "Each round discards half of the window, as in ordinary binary search. Deciding which half is sorted takes one extra comparison.",
    },
  },

  /* ------------------------------------------------------------------ */
  /* Lesson 11: Hashing                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 217,
    title: "Contains Duplicate",
    slug: "contains-duplicate",
    difficulty: "Easy",
    lessons: [11],
    summary:
      "Return True if any value appears at least twice in the list, and False if every value is distinct. Example: `[1, 2, 3, 1]` → `True`; `[1, 2, 3, 4]` → `False`.",
    hints: [
      "Comparing every pair is O(n²). What structure answers 'have I seen this value before?' in about O(1)?",
      "Walk the list once with a hash set. Before adding a value, check whether it is already in the set. If it is, you found a duplicate.",
    ],
    starterCode: `class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        """Return True if any value occurs more than once."""
        pass
`,
    solutionCode: `class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        seen = set()            # a hash table of keys only
        for x in nums:
            if x in seen:       # average O(1): hash x, then probe one bucket
                return True
            seen.add(x)
        return False
`,
    tests: `s = Solution()
check("example: duplicate", lambda: s.containsDuplicate([1, 2, 3, 1]), True)
check("example: all distinct", lambda: s.containsDuplicate([1, 2, 3, 4]), False)
check("example: many duplicates", lambda: s.containsDuplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]), True)
check("empty list", lambda: s.containsDuplicate([]), False)
check("single element", lambda: s.containsDuplicate([7]), False)
check("negative duplicates", lambda: s.containsDuplicate([-5, 0, 5, -5]), True)
check("large distinct range", lambda: s.containsDuplicate(list(range(10000))), False)
`,
    complexity: {
      time: "O(n) average",
      space: "O(n)",
      explanation:
        "There is one pass with an average O(1) set lookup and insert, though heavy collisions could degrade that. In the worst case the set stores all n values. Sorting first would give O(n log n) time with O(1) extra space.",
    },
  },
  {
    id: 242,
    title: "Valid Anagram",
    slug: "valid-anagram",
    difficulty: "Easy",
    lessons: [11],
    summary:
      "Two lowercase strings are anagrams if one is a rearrangement of the other, using every letter exactly as often. Return whether `t` is an anagram of `s`. Example: `s = \"anagram\"`, `t = \"nagaram\"` → `True`; `\"rat\"` vs `\"car\"` → `False`.",
    hints: [
      "Two strings are anagrams exactly when every letter appears the same number of times in both. How can you count letters cheaply?",
      "There are only 26 lowercase letters, so use a list of 26 counters indexed by `ord(ch) - ord('a')`. This is a perfect hash function. Add 1 for each letter of `s`, subtract 1 for each letter of `t`, and check that every counter ends at 0.",
    ],
    starterCode: `class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        """Return True if t is a rearrangement of s."""
        pass
`,
    solutionCode: `class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        if len(s) != len(t):
            return False
        counts = [0] * 26                       # direct-address table: key -> slot
        for a, b in zip(s, t):
            counts[ord(a) - ord("a")] += 1
            counts[ord(b) - ord("a")] -= 1
        for c in counts:
            if c != 0:
                return False
        return True
`,
    tests: `s = Solution()
check("example: anagram", lambda: s.isAnagram("anagram", "nagaram"), True)
check("example: not anagram", lambda: s.isAnagram("rat", "car"), False)
check("different lengths", lambda: s.isAnagram("a", "ab"), False)
check("both empty", lambda: s.isAnagram("", ""), True)
check("same letters, wrong counts", lambda: s.isAnagram("aacc", "ccac"), False)
check("identical strings", lambda: s.isAnagram("listen", "listen"), True)
check("classic pair", lambda: s.isAnagram("listen", "silent"), True)
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation: "There is one pass over both strings and one pass over 26 counters. The table size is fixed by the alphabet, not by n.",
    },
  },
  {
    id: 706,
    title: "Design HashMap",
    slug: "design-hashmap",
    difficulty: "Easy",
    lessons: [11],
    summary:
      "Build a key→value map for integer keys and values without using a built-in hash table. Support `put(key, value)` (insert or overwrite), `get(key)` (the value, or -1 if absent) and `remove(key)`. Example: `put(1, 1); put(2, 2); get(1)` → `1`; `get(3)` → `-1`.",
    hints: [
      "Choose a fixed number of buckets and a hash function such as `key % size`. What happens when two keys land in the same bucket?",
      "Use separate chaining: each bucket is a small list of `[key, value]` pairs. `put` updates the pair if the key is already in that bucket and otherwise adds a new pair; `remove` deletes the pair from its bucket. A prime bucket count (e.g. 769) spreads keys better.",
    ],
    starterCode: `class MyHashMap:
    def __init__(self):
        """Initialise an empty map."""
        pass

    def put(self, key: int, value: int) -> None:
        """Insert key -> value, overwriting any existing value."""
        pass

    def get(self, key: int) -> int:
        """Return the value for key, or -1 if key is absent."""
        pass

    def remove(self, key: int) -> None:
        """Delete key if present."""
        pass
`,
    solutionCode: `class MyHashMap:
    """Separate chaining: an array of buckets, each a list of [key, value] pairs."""

    def __init__(self, table_size: int = 769):     # prime -> fewer patterned collisions
        self._size = table_size
        self._buckets = [[] for _ in range(table_size)]

    def _hash(self, key: int) -> int:
        return key % self._size

    def put(self, key: int, value: int) -> None:
        bucket = self._buckets[self._hash(key)]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value            # overwrite existing key
                return
        bucket.append([key, value])        # new key joins this bucket's chain

    def get(self, key: int) -> int:
        for k, v in self._buckets[self._hash(key)]:
            if k == key:
                return v
        return -1

    def remove(self, key: int) -> None:
        bucket = self._buckets[self._hash(key)]
        for i in range(len(bucket)):
            if bucket[i][0] == key:
                # O(1) removal: move the chain's last pair into slot i
                bucket[i] = bucket[-1]
                bucket.pop()
                return
`,
    tests: `m = MyHashMap()
m.put(1, 1)
m.put(2, 2)
check("example: get existing", lambda: m.get(1), 1)
check("example: get missing", lambda: m.get(3), -1)
m.put(2, 1)
check("example: overwrite", lambda: m.get(2), 1)
m.remove(2)
check("example: removed key", lambda: m.get(2), -1)
m.remove(12345)
check("removing an absent key is harmless", lambda: m.get(1), 1)
big = MyHashMap()
keys = list(range(0, 1000001, 997))
for k in keys:
    big.put(k, k * 2)
check("many keys (forces collisions)", lambda: all(big.get(k) == k * 2 for k in keys))
for k in keys[::2]:
    big.remove(k)
check("removed half are gone", lambda: all(big.get(k) == -1 for k in keys[::2]))
check("other half survive", lambda: all(big.get(k) == k * 2 for k in keys[1::2]))
check("key 0 and max key", lambda: (big.put(0, 9), big.put(1000000, 8), big.get(0), big.get(1000000))[2:], (9, 8))
`,
    complexity: {
      time: "O(1 + α) average per operation",
      space: "O(m + n)",
      explanation:
        "With m buckets and n keys the load factor is α = n/m. A good hash keeps chains around α long, so put/get/remove are O(1) on average. In the worst case every key collides and an operation costs O(n).",
    },
  },

  /* ------------------------------------------------------------------ */
  /* Lesson 12: Binary trees & BSTs                                      */
  /* ------------------------------------------------------------------ */
  {
    id: 94,
    title: "Binary Tree Inorder Traversal",
    slug: "binary-tree-inorder-traversal",
    difficulty: "Easy",
    lessons: [12],
    summary:
      "Return the node values of a binary tree in inorder: left subtree, then the node, then the right subtree. Example: `[1, None, 2, 3]` (1 has right child 2, and 2 has left child 3) → `[1, 3, 2]`.",
    hints: [
      "The recursive version is three lines: visit left, record the node, visit right. Can you do it without recursion by managing your own stack?",
      "Iterative version: push nodes while walking left. When you can't go further left, pop a node, record it, and move to its right child. Stop when the stack is empty and the current node is None.",
    ],
    starterCode: `class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        """Return values in left-node-right order."""
        pass
`,
    solutionCode: `class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        # Iterative version: an explicit stack replaces the call stack.
        result, stack = [], []
        node = root
        while node is not None or stack:
            while node is not None:        # go as far left as possible
                stack.append(node)
                node = node.left
            node = stack.pop()             # leftmost unvisited node
            result.append(node.val)
            node = node.right              # then its right subtree
        return result
`,
    tests: `s = Solution()
check("example", lambda: s.inorderTraversal(build_tree([1, None, 2, 3])), [1, 3, 2])
check("empty tree", lambda: s.inorderTraversal(None), [])
check("single node", lambda: s.inorderTraversal(build_tree([1])), [1])
check("bigger tree", lambda: s.inorderTraversal(build_tree([1, 2, 3, 4, 5, None, 8, None, None, 6, 7, 9])), [4, 2, 6, 5, 7, 1, 3, 9, 8])
check("BST gives sorted order", lambda: s.inorderTraversal(build_tree([50, 30, 70, 20, 40, 60, 80])), [20, 30, 40, 50, 60, 70, 80])
check("left-skewed chain", lambda: s.inorderTraversal(build_tree([3, 2, None, 1])), [1, 2, 3])
`,
    complexity: {
      time: "O(n)",
      space: "O(h)",
      explanation: "Every node is pushed and popped once. The stack holds at most one root-to-leaf path: h is O(log n) when the tree is balanced and O(n) when it is skewed.",
    },
  },
  {
    id: 144,
    title: "Binary Tree Preorder Traversal",
    slug: "binary-tree-preorder-traversal",
    difficulty: "Easy",
    lessons: [12],
    summary:
      "Return the node values in preorder: the node first, then its left subtree, then its right subtree. Example: `[1, None, 2, 3]` → `[1, 2, 3]`.",
    hints: [
      "Preorder means 'visit the node first'. Where does the `append` go relative to the two recursive calls?",
      "Iteratively: use a stack seeded with the root. Pop a node, record it, then push its **right** child before its **left** child so the left is processed first.",
    ],
    starterCode: `class Solution:
    def preorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        """Return values in node-left-right order."""
        pass
`,
    solutionCode: `class Solution:
    def preorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        result = []

        def visit(node):
            if node is None:               # base case: empty subtree
                return
            result.append(node.val)        # 1. node
            visit(node.left)               # 2. left subtree
            visit(node.right)              # 3. right subtree

        visit(root)
        return result
`,
    tests: `s = Solution()
check("example", lambda: s.preorderTraversal(build_tree([1, None, 2, 3])), [1, 2, 3])
check("empty tree", lambda: s.preorderTraversal(None), [])
check("single node", lambda: s.preorderTraversal(build_tree([1])), [1])
check("bigger tree", lambda: s.preorderTraversal(build_tree([1, 2, 3, 4, 5, None, 8, None, None, 6, 7, 9])), [1, 2, 4, 5, 6, 7, 3, 8, 9])
check("BST", lambda: s.preorderTraversal(build_tree([50, 30, 70, 20, 40, 60, 80])), [50, 30, 20, 40, 70, 60, 80])
check("right-skewed chain", lambda: s.preorderTraversal(build_tree([1, None, 2, None, 3])), [1, 2, 3])
`,
    complexity: {
      time: "O(n)",
      space: "O(h)",
      explanation: "Each node is visited once. The recursion depth equals the tree height h: log n when balanced, n when skewed.",
    },
  },
  {
    id: 145,
    title: "Binary Tree Postorder Traversal",
    slug: "binary-tree-postorder-traversal",
    difficulty: "Easy",
    lessons: [12],
    summary:
      "Return the node values in postorder: left subtree, then right subtree, and the node last. Example: `[1, None, 2, 3]` → `[3, 2, 1]`.",
    hints: [
      "Postorder visits a node only after both of its children are finished. This is the order you would use to delete a tree safely.",
      "Recursively: recurse left, recurse right, then append. One iterative trick is to do a modified preorder (node, right, left) and reverse the result at the end.",
    ],
    starterCode: `class Solution:
    def postorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        """Return values in left-right-node order."""
        pass
`,
    solutionCode: `class Solution:
    def postorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        result = []

        def visit(node):
            if node is None:
                return
            visit(node.left)               # 1. left subtree
            visit(node.right)              # 2. right subtree
            result.append(node.val)        # 3. node last

        visit(root)
        return result
`,
    tests: `s = Solution()
check("example", lambda: s.postorderTraversal(build_tree([1, None, 2, 3])), [3, 2, 1])
check("empty tree", lambda: s.postorderTraversal(None), [])
check("single node", lambda: s.postorderTraversal(build_tree([1])), [1])
check("bigger tree", lambda: s.postorderTraversal(build_tree([1, 2, 3, 4, 5, None, 8, None, None, 6, 7, 9])), [4, 6, 7, 5, 2, 9, 8, 3, 1])
check("BST", lambda: s.postorderTraversal(build_tree([50, 30, 70, 20, 40, 60, 80])), [20, 40, 30, 60, 80, 70, 50])
check("root is always last", lambda: s.postorderTraversal(build_tree([8, 3, 10]))[-1], 8)
`,
    complexity: {
      time: "O(n)",
      space: "O(h)",
      explanation: "Each node is visited once. The call stack holds at most one root-to-leaf path.",
    },
  },
  {
    id: 102,
    title: "Binary Tree Level Order Traversal",
    slug: "binary-tree-level-order-traversal",
    difficulty: "Medium",
    lessons: [12],
    summary:
      "Return the values level by level, left to right, as a list of lists: one inner list per depth. Example: `[3, 9, 20, None, None, 15, 7]` → `[[3], [9, 20], [15, 7]]`.",
    hints: [
      "Visiting a tree level by level is breadth-first search. Which data structure from Lesson 3 hands nodes back in the order they were discovered?",
      "Use a `deque` seeded with the root. At the start of each round, `len(queue)` is the number of nodes on the current level. Pop exactly that many, record their values, and enqueue their children.",
    ],
    starterCode: `class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        """Return a list of levels, each a list of values left to right."""
        pass
`,
    solutionCode: `class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        if root is None:
            return []
        levels = []
        queue = deque([root])                # FIFO queue -> breadth-first order
        while queue:
            level = []
            for _ in range(len(queue)):      # exactly the nodes on this level
                node = queue.popleft()
                level.append(node.val)
                if node.left is not None:
                    queue.append(node.left)
                if node.right is not None:
                    queue.append(node.right)
            levels.append(level)
        return levels
`,
    tests: `s = Solution()
check("example", lambda: s.levelOrder(build_tree([3, 9, 20, None, None, 15, 7])), [[3], [9, 20], [15, 7]])
check("single node", lambda: s.levelOrder(build_tree([1])), [[1]])
check("empty tree", lambda: s.levelOrder(None), [])
check("full BST", lambda: s.levelOrder(build_tree([50, 30, 70, 20, 40, 60, 80])), [[50], [30, 70], [20, 40, 60, 80]])
check("skewed chain", lambda: s.levelOrder(build_tree([1, None, 2, None, 3])), [[1], [2], [3]])
check("gaps keep left-to-right order", lambda: s.levelOrder(build_tree([1, 2, 3, None, 4, 5])), [[1], [2, 3], [4, 5]])
`,
    complexity: {
      time: "O(n)",
      space: "O(w)",
      explanation:
        "Each node is enqueued and dequeued once. The queue holds at most one full level, whose width w can reach about n/2 in a complete tree.",
    },
  },
  {
    id: 104,
    title: "Maximum Depth of Binary Tree",
    slug: "maximum-depth-of-binary-tree",
    difficulty: "Easy",
    lessons: [12],
    summary:
      "Return the number of nodes on the longest path from the root down to a leaf. An empty tree has depth 0. Example: `[3, 9, 20, None, None, 15, 7]` → `3`.",
    hints: [
      "If you already knew the depths of the left and right subtrees, how would you get the depth of the whole tree?",
      "Base case: `None` has depth 0. General case: `1 + max(depth(left), depth(right))`. Each call works on a smaller subtree, which satisfies Dale's smaller-caller question.",
    ],
    starterCode: `class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        """Return the number of nodes on the longest root-to-leaf path."""
        pass
`,
    solutionCode: `class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if root is None:                     # base case: empty tree
            return 0
        # general case: this node + the deeper of the two subtrees
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
`,
    tests: `s = Solution()
check("example", lambda: s.maxDepth(build_tree([3, 9, 20, None, None, 15, 7])), 3)
check("right child only", lambda: s.maxDepth(build_tree([1, None, 2])), 2)
check("empty tree", lambda: s.maxDepth(None), 0)
check("single node", lambda: s.maxDepth(build_tree([0])), 1)
check("skewed chain of 5", lambda: s.maxDepth(build_tree([1, None, 2, None, 3, None, 4, None, 5])), 5)
check("full tree of 7", lambda: s.maxDepth(build_tree([50, 30, 70, 20, 40, 60, 80])), 3)
`,
    complexity: {
      time: "O(n)",
      space: "O(h)",
      explanation: "Every node is visited once. The recursion depth is the height itself.",
    },
  },
  {
    id: 226,
    title: "Invert Binary Tree",
    slug: "invert-binary-tree",
    difficulty: "Easy",
    lessons: [12],
    summary:
      "Mirror a binary tree: at every node, swap the left and right children. Return the root. Example: `[4, 2, 7, 1, 3, 6, 9]` → `[4, 7, 2, 9, 6, 3, 1]`.",
    hints: [
      "Mirroring the whole tree means mirroring each subtree and then swapping the two subtrees. That is a natural recursion.",
      "Base case: `None` returns `None`. Otherwise do `root.left, root.right = invert(root.right), invert(root.left)` and return `root`. Python's tuple assignment avoids a temporary variable.",
    ],
    starterCode: `class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        """Mirror the tree in place and return its root."""
        pass
`,
    solutionCode: `class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if root is None:
            return None
        # both right-hand calls run before either assignment happens
        root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root
`,
    tests: `s = Solution()
check("example", lambda: tree_to_list(s.invertTree(build_tree([4, 2, 7, 1, 3, 6, 9]))), [4, 7, 2, 9, 6, 3, 1])
check("small tree", lambda: tree_to_list(s.invertTree(build_tree([2, 1, 3]))), [2, 3, 1])
check("empty tree", lambda: tree_to_list(s.invertTree(None)), [])
check("single node", lambda: tree_to_list(s.invertTree(build_tree([1]))), [1])
check("left chain becomes right chain", lambda: tree_to_list(s.invertTree(build_tree([1, 2, None, 3]))), [1, None, 2, None, 3])
r = build_tree([5, 3, 8])
check("returns the same root object", lambda: s.invertTree(r) is r)
`,
    complexity: {
      time: "O(n)",
      space: "O(h)",
      explanation: "Each node is visited once and swapped in O(1). The recursion depth is the height.",
    },
  },
  {
    id: 700,
    title: "Search in a Binary Search Tree",
    slug: "search-in-a-binary-search-tree",
    difficulty: "Easy",
    lessons: [12],
    summary:
      "Given the root of a BST and a value, return the node holding that value; the whole subtree comes with it. Return `None` if the value is absent. Example: tree `[4, 2, 7, 1, 3]`, `val = 2` → subtree `[2, 1, 3]`.",
    hints: [
      "The BST ordering rule tells you which side the value must be on. You never need to look at both subtrees.",
      "Loop: while the node is not None and `node.val != val`, go `left` if `val < node.val`, otherwise go `right`. Then return the node, which is None if you fell off the tree.",
    ],
    starterCode: `class Solution:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        """Return the node whose value is val, or None."""
        pass
`,
    solutionCode: `class Solution:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        node = root
        while node is not None and node.val != val:
            # one comparison eliminates an entire subtree
            node = node.left if val < node.val else node.right
        return node
`,
    tests: `s = Solution()
check("example: found", lambda: tree_to_list(s.searchBST(build_tree([4, 2, 7, 1, 3]), 2)), [2, 1, 3])
check("example: missing", lambda: s.searchBST(build_tree([4, 2, 7, 1, 3]), 5), None)
check("root is the target", lambda: s.searchBST(build_tree([4, 2, 7]), 4).val, 4)
check("leaf target", lambda: s.searchBST(build_tree([50, 30, 70, 20, 40, 60, 80]), 60).val, 60)
check("empty tree", lambda: s.searchBST(None, 1), None)
check("single node missing", lambda: s.searchBST(build_tree([1]), 2), None)
root = build_tree([8, 3, 10, 1, 6])
check("returns the original node object", lambda: s.searchBST(root, 6) is root.left.right)
`,
    complexity: {
      time: "O(h)",
      space: "O(1)",
      explanation: "The search follows one root-to-leaf path. That is O(log n) in a balanced BST and O(n) in a skewed one. The iterative loop needs no stack.",
    },
  },
  {
    id: 701,
    title: "Insert into a Binary Search Tree",
    slug: "insert-into-a-binary-search-tree",
    difficulty: "Medium",
    lessons: [12],
    summary:
      "Insert a value that is not yet in the BST and return the root. Any result that is still a valid BST is accepted. Example: tree `[4, 2, 7, 1, 3]`, insert `5` → e.g. `[4, 2, 7, 1, 3, 5]`.",
    hints: [
      "New values always go into an empty spot at the bottom of the tree. Follow the BST rule down until you reach `None`.",
      "Recursively: if the root is None, return `TreeNode(val)`. Otherwise recurse into the correct side and **assign** the result back: `root.left = insert(root.left, val)`. If you forget the assignment, the new node is lost. This is the Lesson 12 bug-fix.",
    ],
    starterCode: `class Solution:
    def insertIntoBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        """Insert val (not already present) and return the root."""
        pass
`,
    solutionCode: `class Solution:
    def insertIntoBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        if root is None:
            return TreeNode(val)             # found the empty spot
        if val < root.val:
            root.left = self.insertIntoBST(root.left, val)    # assign the result back!
        else:
            root.right = self.insertIntoBST(root.right, val)
        return root
`,
    tests: `def _is_bst(node, lo=float("-inf"), hi=float("inf")):
    if node is None:
        return True
    if not (lo < node.val < hi):
        return False
    return _is_bst(node.left, lo, node.val) and _is_bst(node.right, node.val, hi)

s = Solution()
r1 = s.insertIntoBST(build_tree([4, 2, 7, 1, 3]), 5)
check("example: still a valid BST", lambda: _is_bst(r1))
check("example: contains all values", lambda: inorder_values(r1), [1, 2, 3, 4, 5, 7])
r2 = s.insertIntoBST(build_tree([40, 20, 60, 10, 30, 50, 70]), 25)
check("insert 25: valid BST", lambda: _is_bst(r2))
check("insert 25: values", lambda: inorder_values(r2), [10, 20, 25, 30, 40, 50, 60, 70])
check("insert into empty tree", lambda: tree_to_list(s.insertIntoBST(None, 5)), [5])
r3 = build_tree([10])
for v in [5, 15, 3, 7, 12, 20]:
    r3 = s.insertIntoBST(r3, v)
check("repeated inserts: valid BST", lambda: _is_bst(r3))
check("repeated inserts: sorted values", lambda: inorder_values(r3), [3, 5, 7, 10, 12, 15, 20])
check("new minimum", lambda: inorder_values(s.insertIntoBST(build_tree([4, 2, 7]), 1))[0], 1)
`,
    complexity: {
      time: "O(h)",
      space: "O(h)",
      explanation: "The insert walks one root-to-leaf path. The recursion uses O(h) stack; an iterative version needs O(1). Inserting already-sorted values makes h = n, which is the skewed-tree problem.",
    },
  },
  {
    id: 450,
    title: "Delete Node in a BST",
    slug: "delete-node-in-a-bst",
    difficulty: "Medium",
    lessons: [12],
    summary:
      "Remove the node with a given key from a BST, if it exists, and return the possibly new root. The result must still be a valid BST, and any valid shape is accepted. Example: tree `[5, 3, 6, 2, 4, None, 7]`, delete `3` → e.g. `[5, 4, 6, 2, None, None, 7]`.",
    hints: [
      "First find the node, as in BST search. Then split into cases by how many children it has: 0, 1 or 2.",
      "With 0 children, return None. With 1 child, return that child, which splices the node out. With 2 children, copy in the inorder **successor** (the leftmost node of the right subtree), then delete the successor from the right subtree. Always assign the recursive results back to `root.left` / `root.right`.",
    ],
    starterCode: `class Solution:
    def deleteNode(self, root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
        """Delete key if present and return the root of the resulting BST."""
        pass
`,
    solutionCode: `class Solution:
    def deleteNode(self, root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
        if root is None:
            return None                       # key not found
        if key < root.val:
            root.left = self.deleteNode(root.left, key)
        elif key > root.val:
            root.right = self.deleteNode(root.right, key)
        else:
            # Case 0 or 1 child: splice the node out
            if root.left is None:
                return root.right
            if root.right is None:
                return root.left
            # Case 2 children: replace with inorder successor
            succ = root.right
            while succ.left is not None:
                succ = succ.left
            root.val = succ.val
            root.right = self.deleteNode(root.right, succ.val)
        return root
`,
    tests: `def _is_bst(node, lo=float("-inf"), hi=float("inf")):
    if node is None:
        return True
    if not (lo < node.val < hi):
        return False
    return _is_bst(node.left, lo, node.val) and _is_bst(node.right, node.val, hi)

s = Solution()
r1 = s.deleteNode(build_tree([5, 3, 6, 2, 4, None, 7]), 3)
check("example (2 children): valid BST", lambda: _is_bst(r1))
check("example (2 children): values", lambda: inorder_values(r1), [2, 4, 5, 6, 7])
r2 = s.deleteNode(build_tree([5, 3, 6, 2, 4, None, 7]), 0)
check("missing key leaves tree unchanged", lambda: inorder_values(r2), [2, 3, 4, 5, 6, 7])
check("empty tree", lambda: s.deleteNode(None, 0), None)
r3 = s.deleteNode(build_tree([5, 3, 6, 2, 4, None, 7]), 7)
check("delete a leaf (0 children)", lambda: _is_bst(r3) and inorder_values(r3) == [2, 3, 4, 5, 6])
r4 = s.deleteNode(build_tree([5, 3, 6, 2, 4, None, 7]), 6)
check("delete a node with 1 child", lambda: _is_bst(r4) and inorder_values(r4) == [2, 3, 4, 5, 7])
r5 = s.deleteNode(build_tree([50, 30, 70, 20, 40, 60, 80]), 50)
check("delete the root (2 children)", lambda: _is_bst(r5) and inorder_values(r5) == [20, 30, 40, 60, 70, 80])
check("delete the only node", lambda: s.deleteNode(build_tree([1]), 1), None)
r6 = s.deleteNode(build_tree([2, 1]), 2)
check("delete root with only a left child", lambda: tree_to_list(r6), [1])
`,
    complexity: {
      time: "O(h)",
      space: "O(h)",
      explanation:
        "Finding the node and then its successor each follow one downward path, so the total work is O(h). The recursion stack is O(h): log n when balanced, n when skewed.",
    },
  },
  {
    id: 98,
    title: "Validate Binary Search Tree",
    slug: "validate-binary-search-tree",
    difficulty: "Medium",
    lessons: [12],
    summary:
      "Decide whether a binary tree is a valid BST. Every value in a node's left subtree must be strictly smaller than the node, and every value in its right subtree strictly larger. Example: `[2, 1, 3]` → `True`; `[5, 1, 4, None, None, 3, 6]` → `False`.",
    hints: [
      "Checking only `left.val < node.val < right.val` at each node is not enough. Try `[5, 4, 6, None, None, 3, 7]`: the 3 sits in 5's right subtree.",
      "Pass an allowed range down: `valid(node, low, high)`. Going left tightens the upper bound to `node.val`; going right raises the lower bound to `node.val`. Start with `(-inf, +inf)`.",
    ],
    starterCode: `class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        """Return True if the tree satisfies the strict BST property."""
        pass
`,
    solutionCode: `class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def valid(node, low, high):
            if node is None:
                return True
            if not (low < node.val < high):          # must respect EVERY ancestor
                return False
            return (valid(node.left, low, node.val) and     # left: upper bound tightens
                    valid(node.right, node.val, high))      # right: lower bound rises

        return valid(root, float("-inf"), float("inf"))
`,
    tests: `s = Solution()
check("example: valid", lambda: s.isValidBST(build_tree([2, 1, 3])), True)
check("example: invalid", lambda: s.isValidBST(build_tree([5, 1, 4, None, None, 3, 6])), False)
check("trap: grandchild breaks ancestor bound", lambda: s.isValidBST(build_tree([5, 4, 6, None, None, 3, 7])), False)
check("duplicates are not allowed", lambda: s.isValidBST(build_tree([2, 2, 2])), False)
check("single node", lambda: s.isValidBST(build_tree([1])), True)
check("empty tree counts as valid", lambda: s.isValidBST(None), True)
check("full valid BST", lambda: s.isValidBST(build_tree([50, 30, 70, 20, 40, 60, 80])), True)
check("deep left violation", lambda: s.isValidBST(build_tree([50, 30, 70, 20, 55])), False)
`,
    complexity: {
      time: "O(n)",
      space: "O(h)",
      explanation: "Each node is checked once against its (low, high) window. The recursion depth is the height of the tree.",
    },
  },
  {
    id: 230,
    title: "Kth Smallest Element in a BST",
    slug: "kth-smallest-element-in-a-bst",
    difficulty: "Medium",
    lessons: [12],
    summary:
      "Given a BST and an integer k (1-indexed), return the k-th smallest value. Example: tree `[3, 1, 4, None, 2]`, `k = 1` → `1`; tree `[5, 3, 6, 2, 4, None, None, 1]`, `k = 3` → `3`.",
    hints: [
      "Which traversal visits the values of a BST in ascending order?",
      "Do an iterative inorder traversal and count the nodes as you pop them. Return as soon as the count reaches k; there is no need to visit the rest of the tree.",
    ],
    starterCode: `class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        """Return the k-th smallest value (k is 1-indexed)."""
        pass
`,
    solutionCode: `class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        stack, node = [], root
        count = 0
        while node is not None or stack:
            while node is not None:          # walk left: smaller values first
                stack.append(node)
                node = node.left
            node = stack.pop()
            count += 1
            if count == k:                   # early stop: no need to finish
                return node.val
            node = node.right
        raise ValueError("k is larger than the number of nodes")
`,
    tests: `s = Solution()
check("example 1", lambda: s.kthSmallest(build_tree([3, 1, 4, None, 2]), 1), 1)
check("example 2", lambda: s.kthSmallest(build_tree([5, 3, 6, 2, 4, None, None, 1]), 3), 3)
t = build_tree([50, 30, 70, 20, 40, 60, 80])
check("k = 1 is the minimum", lambda: s.kthSmallest(t, 1), 20)
check("k = n is the maximum", lambda: s.kthSmallest(t, 7), 80)
check("k in the middle", lambda: s.kthSmallest(t, 4), 50)
check("single node", lambda: s.kthSmallest(build_tree([9]), 1), 9)
check("every k matches sorted order", lambda: [s.kthSmallest(t, k) for k in range(1, 8)], [20, 30, 40, 50, 60, 70, 80])
`,
    complexity: {
      time: "O(h + k)",
      space: "O(h)",
      explanation: "The traversal descends to the minimum (O(h)), then pops k nodes, and stops early instead of visiting all n. The stack holds at most one path.",
    },
  },
  {
    id: 108,
    title: "Convert Sorted Array to Binary Search Tree",
    slug: "convert-sorted-array-to-binary-search-tree",
    difficulty: "Easy",
    lessons: [12],
    summary:
      "Build a height-balanced BST from an ascending list. At every node, the heights of the two subtrees may differ by at most 1. Any balanced result is accepted. Example: `[-10, -3, 0, 5, 9]` → e.g. `[0, -3, 9, -10, None, 5]`.",
    hints: [
      "To keep the tree balanced, the root should split the values into two halves of nearly equal size. Which element does that?",
      "Recurse on index ranges: `build(lo, hi)` makes `nums[mid]` the root, with `mid = (lo + hi) // 2`, then builds the left subtree from `lo..mid-1` and the right from `mid+1..hi`. When `lo > hi`, return None.",
    ],
    starterCode: `class Solution:
    def sortedArrayToBST(self, nums: List[int]) -> Optional[TreeNode]:
        """Return the root of a height-balanced BST containing nums."""
        pass
`,
    solutionCode: `class Solution:
    def sortedArrayToBST(self, nums: List[int]) -> Optional[TreeNode]:
        def build(lo: int, hi: int) -> Optional[TreeNode]:
            if lo > hi:                      # empty range -> empty subtree
                return None
            mid = (lo + hi) // 2             # middle value becomes the root
            node = TreeNode(nums[mid])
            node.left = build(lo, mid - 1)
            node.right = build(mid + 1, hi)
            return node

        return build(0, len(nums) - 1)       # index ranges: no list slicing copies
`,
    tests: `def _is_bst(node, lo=float("-inf"), hi=float("inf")):
    if node is None:
        return True
    if not (lo < node.val < hi):
        return False
    return _is_bst(node.left, lo, node.val) and _is_bst(node.right, node.val, hi)

def _balanced_height(node):
    """Height if balanced, else -1."""
    if node is None:
        return 0
    l, r = _balanced_height(node.left), _balanced_height(node.right)
    if l < 0 or r < 0 or abs(l - r) > 1:
        return -1
    return 1 + max(l, r)

s = Solution()
r1 = s.sortedArrayToBST([-10, -3, 0, 5, 9])
check("example: valid BST", lambda: _is_bst(r1))
check("example: same values", lambda: inorder_values(r1), [-10, -3, 0, 5, 9])
check("example: height-balanced", lambda: _balanced_height(r1) > 0)
r2 = s.sortedArrayToBST([1, 3])
check("two elements: valid and balanced", lambda: _is_bst(r2) and _balanced_height(r2) == 2 and inorder_values(r2) == [1, 3])
check("single element", lambda: tree_to_list(s.sortedArrayToBST([7])), [7])
check("empty list", lambda: s.sortedArrayToBST([]), None)
r3 = s.sortedArrayToBST(list(range(5, 80, 5)))
check("15 values (Lesson 12 lab): valid BST", lambda: _is_bst(r3) and inorder_values(r3) == list(range(5, 80, 5)))
check("15 values: perfect height 4", lambda: _balanced_height(r3), 4)
`,
    complexity: {
      time: "O(n)",
      space: "O(log n)",
      explanation: "Each value becomes exactly one node. Because the tree is balanced, the recursion depth is O(log n), not counting the O(n) output tree.",
    },
  },
  {
    id: 235,
    title: "Lowest Common Ancestor of a Binary Search Tree",
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    difficulty: "Medium",
    lessons: [12],
    summary:
      "Given a BST and two of its nodes p and q, return their lowest common ancestor: the deepest node that has both p and q in its subtree. A node counts as its own ancestor. Example: tree `[6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]`, p = 2, q = 8 → `6`; p = 2, q = 4 → `2`.",
    hints: [
      "Use the BST ordering. If both p and q are smaller than the current node, where must their common ancestor be?",
      "Walk down from the root. If both values are smaller, go left; if both are larger, go right. Otherwise the paths to p and q split here, or the current node *is* p or q, so return it.",
    ],
    starterCode: `class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
        """Return the lowest node that has both p and q as descendants."""
        pass
`,
    solutionCode: `class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
        node = root
        while node is not None:
            if p.val < node.val and q.val < node.val:
                node = node.left             # both live in the left subtree
            elif p.val > node.val and q.val > node.val:
                node = node.right            # both live in the right subtree
            else:
                return node                  # paths split here (or node is p / q)
        return None
`,
    tests: `s = Solution()
t = build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5])
lca = lambda a, b: s.lowestCommonAncestor(t, find_node(t, a), find_node(t, b)).val
check("example: split at root", lambda: lca(2, 8), 6)
check("example: node is its own ancestor", lambda: lca(2, 4), 2)
check("deep siblings", lambda: lca(3, 5), 4)
check("across levels", lambda: lca(0, 5), 2)
check("right subtree siblings", lambda: lca(7, 9), 8)
check("argument order does not matter", lambda: lca(8, 2), 6)
small = build_tree([2, 1])
check("two-node tree", lambda: s.lowestCommonAncestor(small, find_node(small, 2), find_node(small, 1)).val, 2)
check("returns the actual node object", lambda: s.lowestCommonAncestor(t, find_node(t, 3), find_node(t, 5)) is find_node(t, 4))
`,
    complexity: {
      time: "O(h)",
      space: "O(1)",
      explanation: "The walk follows a single path from the root to the split point, and the loop keeps no stack. A general binary tree with no ordering would need an O(n) search.",
    },
  },
];

export default problems;
