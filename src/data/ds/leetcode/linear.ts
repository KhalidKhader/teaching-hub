// LeetCode practice for the linear structures: Lessons 2–9
// (stacks, queues, singly/doubly linked lists, list ADTs, recursion).
import type { LeetCodeProblem } from "../../../types/content";

const problems: LeetCodeProblem[] = [
  /* ---------------------------------------------------------------- */
  /* Lesson 2: Stacks                                                  */
  /* ---------------------------------------------------------------- */
  {
    id: 20,
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    difficulty: "Easy",
    lessons: [2],
    summary:
      "You get a string made only of the bracket characters ( ) [ ] { }. Decide whether every opening bracket is closed by the same kind of bracket, in the correct nesting order. For example \"([]{})\" is valid, but \"([)]\" is not.",
    hints: [
      "The most recently opened bracket must be the first one closed. Which ADT gives you 'most recent first'?",
      "Push every opening bracket. On a closing bracket, the stack must be non-empty and its top must be the matching opener. At the end the stack must be empty.",
    ],
    starterCode: `class Solution:
    def isValid(self, s: str) -> bool:
        """Return True if every bracket in s is closed in the correct order."""
        pass
`,
    solutionCode: `class Solution:
    def isValid(self, s: str) -> bool:
        match = {")": "(", "]": "[", "}": "{"}   # closer -> opener
        stack = []
        for ch in s:
            if ch in match:                       # closing bracket
                if not stack or stack[-1] != match[ch]:
                    return False                  # nothing to close, or wrong kind
                stack.pop()
            else:                                 # opening bracket
                stack.append(ch)
        return not stack                          # leftovers = unclosed openers
`,
    tests: `s = Solution()
check("simple pair", lambda: s.isValid("()"), True)
check("three kinds in a row", lambda: s.isValid("()[]{}"), True)
check("mismatched kind", lambda: s.isValid("(]"), False)
check("crossed nesting", lambda: s.isValid("([)]"), False)
check("proper nesting", lambda: s.isValid("{[()]}"), True)
check("only opener", lambda: s.isValid("("), False)
check("closer first", lambda: s.isValid("]"), False)
check("unclosed at end", lambda: s.isValid("(()"), False)
`,
    complexity: {
      time: "O(n)",
      space: "O(n)",
      explanation: "Each character is pushed or popped at most once. In the worst case (all openers) the stack holds n items.",
    },
  },
  {
    id: 155,
    title: "Min Stack",
    slug: "min-stack",
    difficulty: "Medium",
    lessons: [2],
    summary:
      "Design a stack that supports push, pop, top and getMin, and every operation must run in O(1) time. For example, after push(-2), push(0), push(-3), getMin() is -3. After one pop(), getMin() is -2.",
    hints: [
      "A single 'current minimum' variable breaks when you pop the minimum. What did the minimum used to be?",
      "Store pairs (value, minimum-so-far) on the stack, or keep a second stack of minimums that moves in step with the first.",
    ],
    starterCode: `class MinStack:
    def __init__(self):
        """Create an empty min-stack."""
        pass

    def push(self, val: int) -> None:
        pass

    def pop(self) -> None:
        pass

    def top(self) -> int:
        pass

    def getMin(self) -> int:
        pass
`,
    solutionCode: `class MinStack:
    def __init__(self):
        # each entry is (value, minimum of the stack up to and including this entry)
        self._items = []

    def push(self, val: int) -> None:
        current_min = val if not self._items else min(val, self._items[-1][1])
        self._items.append((val, current_min))

    def pop(self) -> None:
        self._items.pop()      # the minimum below is restored automatically

    def top(self) -> int:
        return self._items[-1][0]

    def getMin(self) -> int:
        return self._items[-1][1]
`,
    tests: `ms = MinStack()
ms.push(-2); ms.push(0); ms.push(-3)
check("getMin after pushes", lambda: ms.getMin(), -3)
ms.pop()
check("top after pop", lambda: ms.top(), 0)
check("getMin restored after popping the minimum", lambda: ms.getMin(), -2)
m2 = MinStack()
m2.push(5); m2.push(5); m2.push(7)
m2.pop(); m2.pop()
check("duplicate minimum survives one pop", lambda: m2.getMin(), 5)
m3 = MinStack()
for v in [3, 1, 4, 1, 5]:
    m3.push(v)
check("min with repeats", lambda: m3.getMin(), 1)
m3.pop(); m3.pop()
check("min after popping one of the repeated 1s", lambda: m3.getMin(), 1)
m3.pop(); m3.pop()
check("min back to first value", lambda: m3.getMin(), 3)
check("top equals the only value", lambda: m3.top(), 3)
`,
    complexity: {
      time: "O(1) per operation",
      space: "O(n)",
      explanation: "Every entry carries the minimum beneath it, so getMin is a lookup at the top. No search is needed.",
    },
  },
  {
    id: 150,
    title: "Evaluate Reverse Polish Notation",
    slug: "evaluate-reverse-polish-notation",
    difficulty: "Medium",
    lessons: [2],
    summary:
      "You get an arithmetic expression in postfix order as a list of tokens (numbers and + - * /). Compute its integer value. Division truncates toward zero. For example [\"2\", \"1\", \"+\", \"3\", \"*\"] means (2 + 1) * 3 = 9.",
    hints: [
      "Operands come before their operator. Where do you keep numbers that are still waiting for an operator?",
      "Push numbers. On an operator, pop b first, then a, and push a op b. Use int(a / b) to truncate toward zero, because Python's // floors negative results.",
    ],
    starterCode: `from typing import List

class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        """Evaluate a postfix expression and return its integer value."""
        pass
`,
    solutionCode: `from typing import List

class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        stack = []
        for tok in tokens:
            if tok in ("+", "-", "*", "/"):
                b = stack.pop()          # right operand is on top
                a = stack.pop()
                if tok == "+":
                    stack.append(a + b)
                elif tok == "-":
                    stack.append(a - b)
                elif tok == "*":
                    stack.append(a * b)
                else:
                    stack.append(int(a / b))   # truncate toward zero (not floor)
            else:
                stack.append(int(tok))
        return stack[0]
`,
    tests: `s = Solution()
check("(2+1)*3", lambda: s.evalRPN(["2", "1", "+", "3", "*"]), 9)
check("4+(13/5)", lambda: s.evalRPN(["4", "13", "5", "/", "+"]), 6)
check("LeetCode long example", lambda: s.evalRPN(["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]), 22)
check("single number", lambda: s.evalRPN(["42"]), 42)
check("negative division truncates toward zero", lambda: s.evalRPN(["-7", "2", "/"]), -3)
check("operand order for subtraction", lambda: s.evalRPN(["3", "10", "-"]), -7)
check("negative number token", lambda: s.evalRPN(["-4", "-5", "*"]), 20)
`,
    complexity: {
      time: "O(n)",
      space: "O(n)",
      explanation: "One pass over the tokens. Each token is pushed once and popped at most once.",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Lesson 3: Queues                                                  */
  /* ---------------------------------------------------------------- */
  {
    id: 232,
    title: "Implement Queue using Stacks",
    slug: "implement-queue-using-stacks",
    difficulty: "Easy",
    lessons: [3],
    summary:
      "Build a FIFO queue (push to back, pop from front, peek, empty) using only stack operations: push to top, pop from top, peek top, size and is-empty. For example, after push(1) and push(2), peek() returns 1 and pop() returns 1.",
    hints: [
      "Pouring one stack into another reverses the order. Reversing LIFO order gives FIFO order.",
      "Keep an 'in' stack for pushes and an 'out' stack for pops. Refill 'out' from 'in' only when 'out' is empty. Each element then moves at most once, so the cost is amortised O(1).",
    ],
    starterCode: `class MyQueue:
    def __init__(self):
        """Queue built only from stack operations (append / pop() / [-1] / len)."""
        pass

    def push(self, x: int) -> None:
        pass

    def pop(self) -> int:
        pass

    def peek(self) -> int:
        pass

    def empty(self) -> bool:
        pass
`,
    solutionCode: `class MyQueue:
    def __init__(self):
        self._in = []     # receives new elements (top = newest)
        self._out = []    # serves the front (top = oldest)

    def push(self, x: int) -> None:
        self._in.append(x)

    def _transfer(self) -> None:
        # Only refill when out is empty, otherwise the order breaks.
        if not self._out:
            while self._in:
                self._out.append(self._in.pop())

    def pop(self) -> int:
        self._transfer()
        return self._out.pop()

    def peek(self) -> int:
        self._transfer()
        return self._out[-1]

    def empty(self) -> bool:
        return not self._in and not self._out
`,
    tests: `q = MyQueue()
q.push(1); q.push(2)
check("peek returns front", lambda: q.peek(), 1)
check("pop returns front", lambda: q.pop(), 1)
check("not empty yet", lambda: q.empty(), False)
q.push(3); q.push(4)
check("FIFO order after interleaving", lambda: [q.pop(), q.pop(), q.pop()], [2, 3, 4])
check("empty at the end", lambda: q.empty(), True)
q2 = MyQueue()
for i in range(5):
    q2.push(i)
check("five pushes come out in order", lambda: [q2.pop() for _ in range(5)], [0, 1, 2, 3, 4])
`,
    complexity: {
      time: "Amortised O(1) per operation",
      space: "O(n)",
      explanation:
        "Each element is pushed onto 'in' once, moved to 'out' once and popped once. A single pop can cost O(n), but the total over n operations is O(n).",
    },
  },
  {
    id: 225,
    title: "Implement Stack using Queues",
    slug: "implement-stack-using-queues",
    difficulty: "Easy",
    lessons: [3],
    summary:
      "Build a LIFO stack (push, pop, top, empty) using only queue operations: enqueue at the back, dequeue from the front, peek front, size and is-empty. For example, after push(1) and push(2), top() returns 2 and pop() returns 2.",
    hints: [
      "After you enqueue a new element it sits at the back, but a stack needs it at the front. Can you rotate the queue?",
      "After enqueuing x, dequeue and re-enqueue the other size-1 elements. x is now at the front, so pop and top become front operations.",
    ],
    starterCode: `from collections import deque

class MyStack:
    def __init__(self):
        """Stack built only from queue operations (append / popleft / [0] / len)."""
        pass

    def push(self, x: int) -> None:
        pass

    def pop(self) -> int:
        pass

    def top(self) -> int:
        pass

    def empty(self) -> bool:
        pass
`,
    solutionCode: `from collections import deque

class MyStack:
    def __init__(self):
        self._q = deque()   # used strictly as a queue: append (enqueue), popleft (dequeue)

    def push(self, x: int) -> None:
        self._q.append(x)
        # rotate the older elements behind x so x is at the front
        for _ in range(len(self._q) - 1):
            self._q.append(self._q.popleft())

    def pop(self) -> int:
        return self._q.popleft()

    def top(self) -> int:
        return self._q[0]

    def empty(self) -> bool:
        return len(self._q) == 0
`,
    tests: `st = MyStack()
st.push(1); st.push(2)
check("top is last pushed", lambda: st.top(), 2)
check("pop returns last pushed", lambda: st.pop(), 2)
check("not empty", lambda: st.empty(), False)
check("remaining element", lambda: st.pop(), 1)
check("empty after popping all", lambda: st.empty(), True)
s2 = MyStack()
for i in range(1, 6):
    s2.push(i)
check("LIFO order of five pushes", lambda: [s2.pop() for _ in range(5)], [5, 4, 3, 2, 1])
s3 = MyStack()
s3.push(7); s3.push(8); s3.pop(); s3.push(9)
check("interleaved push/pop", lambda: s3.top(), 9)
`,
    complexity: {
      time: "push O(n); pop, top, empty O(1)",
      space: "O(n)",
      explanation: "Each push rotates the n-1 older elements. In exchange, pop and top only touch the front of the queue.",
    },
  },
  {
    id: 622,
    title: "Design Circular Queue",
    slug: "design-circular-queue",
    difficulty: "Medium",
    lessons: [3],
    summary:
      "Implement a fixed-capacity circular queue with enQueue, deQueue, Front, Rear, isEmpty and isFull. enQueue/deQueue return False instead of failing, and Front/Rear return -1 when the queue is empty. For example, with capacity 3, the fourth enQueue returns False until a deQueue frees a slot.",
    hints: [
      "Allocate the array once. Positions wrap around with the modulo operator, just like the Lesson 3 visualizer.",
      "Track front and count. The rear index is (front + count - 1) % k, the next free slot is (front + count) % k, and deQueue moves front = (front + 1) % k.",
    ],
    starterCode: `class MyCircularQueue:
    def __init__(self, k: int):
        """Fixed array of k slots; no list.append / pop(0)."""
        pass

    def enQueue(self, value: int) -> bool:
        pass

    def deQueue(self) -> bool:
        pass

    def Front(self) -> int:
        pass

    def Rear(self) -> int:
        pass

    def isEmpty(self) -> bool:
        pass

    def isFull(self) -> bool:
        pass
`,
    solutionCode: `class MyCircularQueue:
    def __init__(self, k: int):
        self._items = [None] * k   # fixed-capacity array
        self._cap = k
        self._front = 0            # index of the first element
        self._count = 0            # number of stored elements

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        rear = (self._front + self._count) % self._cap   # next free slot, wraps around
        self._items[rear] = value
        self._count += 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self._items[self._front] = None
        self._front = (self._front + 1) % self._cap      # no shifting: O(1)
        self._count -= 1
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self._items[self._front]

    def Rear(self) -> int:
        if self.isEmpty():
            return -1
        return self._items[(self._front + self._count - 1) % self._cap]

    def isEmpty(self) -> bool:
        return self._count == 0

    def isFull(self) -> bool:
        return self._count == self._cap
`,
    tests: `q = MyCircularQueue(3)
check("enQueue 1", lambda: q.enQueue(1), True)
check("enQueue 2", lambda: q.enQueue(2), True)
check("enQueue 3", lambda: q.enQueue(3), True)
check("enQueue when full fails", lambda: q.enQueue(4), False)
check("Rear is 3", lambda: q.Rear(), 3)
check("isFull", lambda: q.isFull(), True)
check("deQueue succeeds", lambda: q.deQueue(), True)
check("enQueue wraps around", lambda: q.enQueue(4), True)
check("Rear after wrap", lambda: q.Rear(), 4)
check("Front after wrap", lambda: q.Front(), 2)
e = MyCircularQueue(2)
check("Front on empty is -1", lambda: e.Front(), -1)
check("Rear on empty is -1", lambda: e.Rear(), -1)
check("deQueue on empty fails", lambda: e.deQueue(), False)
check("isEmpty on new queue", lambda: e.isEmpty(), True)
`,
    complexity: {
      time: "O(1) per operation",
      space: "O(k)",
      explanation: "Modular index arithmetic replaces element shifting, so every operation touches one slot.",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Lessons 4–5: Singly linked lists                                  */
  /* ---------------------------------------------------------------- */
  {
    id: 206,
    title: "Reverse Linked List",
    slug: "reverse-linked-list",
    difficulty: "Easy",
    lessons: [4, 5],
    summary:
      "Given the head of a singly linked list, reverse the direction of every link and return the new head. For example 1 → 2 → 3 becomes 3 → 2 → 1. An empty list stays empty.",
    hints: [
      "Walk the list once. At each node, point its next back at the node you just left.",
      "Keep three references: prev (starts at None), curr, and nxt. Save nxt = curr.next before you overwrite curr.next = prev, then advance both prev and curr.",
    ],
    starterCode: `from typing import Optional

class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        """Reverse the list in place and return the new head."""
        pass
`,
    solutionCode: `from typing import Optional

class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        curr = head
        while curr is not None:
            nxt = curr.next      # 1. remember the rest of the list
            curr.next = prev     # 2. flip this link
            prev = curr          # 3. advance prev
            curr = nxt           # 4. advance curr
        return prev              # prev is the old tail = new head
`,
    tests: `s = Solution()
check("five nodes", lambda: list_to_array(s.reverseList(build_list([1, 2, 3, 4, 5]))), [5, 4, 3, 2, 1])
check("two nodes", lambda: list_to_array(s.reverseList(build_list([1, 2]))), [2, 1])
check("empty list", lambda: s.reverseList(None), None)
check("single node", lambda: list_to_array(s.reverseList(build_list([7]))), [7])
h = build_list([1, 2, 3])
old_tail = h.next.next
check("returns old tail as new head", lambda: s.reverseList(h) is old_tail)
check("old head now ends the list", lambda: h.next is None)
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation: "One pass that rewires one pointer per node, using only three extra references.",
    },
  },
  {
    id: 21,
    title: "Merge Two Sorted Lists",
    slug: "merge-two-sorted-lists",
    difficulty: "Easy",
    lessons: [4, 5],
    summary:
      "You get the heads of two linked lists, each sorted in non-decreasing order. Splice their nodes together into one sorted list and return its head, reusing the existing nodes. For example 1→2→4 and 1→3→4 merge into 1→1→2→3→4→4.",
    hints: [
      "Compare the two front nodes. The smaller one comes next in the result.",
      "Start from a dummy node with a tail pointer. Attach the smaller front node to tail.next, advance that list and the tail, and at the end attach whichever list is left over.",
    ],
    starterCode: `from typing import Optional

class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        """Merge two sorted lists by relinking their nodes."""
        pass
`,
    solutionCode: `from typing import Optional

class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = ListNode()       # dummy head removes the 'is the result empty?' special case
        tail = dummy
        while list1 is not None and list2 is not None:
            if list1.val <= list2.val:      # <= keeps equal items stable
                tail.next = list1
                list1 = list1.next
            else:
                tail.next = list2
                list2 = list2.next
            tail = tail.next
        tail.next = list1 if list1 is not None else list2   # append the leftover run
        return dummy.next
`,
    tests: `s = Solution()
check("LeetCode example", lambda: list_to_array(s.mergeTwoLists(build_list([1, 2, 4]), build_list([1, 3, 4]))), [1, 1, 2, 3, 4, 4])
check("both empty", lambda: s.mergeTwoLists(None, None), None)
check("first empty", lambda: list_to_array(s.mergeTwoLists(None, build_list([0]))), [0])
check("second empty", lambda: list_to_array(s.mergeTwoLists(build_list([2, 5]), None)), [2, 5])
check("one list entirely smaller", lambda: list_to_array(s.mergeTwoLists(build_list([1, 2]), build_list([3, 4, 5]))), [1, 2, 3, 4, 5])
check("negatives and duplicates", lambda: list_to_array(s.mergeTwoLists(build_list([-3, 0, 0]), build_list([-3, 1]))), [-3, -3, 0, 0, 1])
a = build_list([1]); b = build_list([2])
check("reuses existing nodes", lambda: s.mergeTwoLists(a, b) is a and a.next is b)
`,
    complexity: {
      time: "O(n + m)",
      space: "O(1)",
      explanation: "Each node is visited once and relinked. No new nodes are created except the dummy.",
    },
  },
  {
    id: 141,
    title: "Linked List Cycle",
    slug: "linked-list-cycle",
    difficulty: "Easy",
    lessons: [4, 5],
    summary:
      "Given the head of a linked list, report whether following next pointers ever brings you back to a node you already visited (a cycle). For example, a list 3→2→0→-4 whose tail points back to the node 2 has a cycle.",
    hints: [
      "A plain traversal never ends if there is a cycle. You need a way to detect that you are going round in a loop.",
      "Floyd's tortoise and hare: move slow one step and fast two steps. If fast reaches None there is no cycle. If slow and fast ever point to the same node, there is a cycle.",
    ],
    starterCode: `from typing import Optional

class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        """Return True if the list contains a cycle."""
        pass
`,
    solutionCode: `from typing import Optional

class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast is not None and fast.next is not None:
            slow = slow.next          # 1 step
            fast = fast.next.next     # 2 steps
            if slow is fast:          # identity, not value equality
                return True
        return False                  # fast fell off the end
`,
    tests: `def make_cycle(values, pos):
    head = build_list(values)
    if pos < 0 or head is None:
        return head
    tail, target, i, node = None, None, 0, head
    while node is not None:
        if i == pos:
            target = node
        tail = node
        node = node.next
        i += 1
    tail.next = target
    return head

s = Solution()
check("tail links to index 1", lambda: s.hasCycle(make_cycle([3, 2, 0, -4], 1)), True)
check("two nodes, tail to head", lambda: s.hasCycle(make_cycle([1, 2], 0)), True)
check("single node, no cycle", lambda: s.hasCycle(make_cycle([1], -1)), False)
check("empty list", lambda: s.hasCycle(None), False)
check("single node self-loop", lambda: s.hasCycle(make_cycle([1], 0)), True)
check("long list without cycle", lambda: s.hasCycle(build_list(list(range(100)))), False)
check("duplicate values but no cycle", lambda: s.hasCycle(build_list([5, 5, 5, 5])), False)
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation: "Inside a cycle the gap between fast and slow shrinks by one each step, so they meet within one lap. Only two pointers are stored.",
    },
  },
  {
    id: 203,
    title: "Remove Linked List Elements",
    slug: "remove-linked-list-elements",
    difficulty: "Easy",
    lessons: [4, 5],
    summary:
      "Delete every node whose value equals a given target from a singly linked list, and return the (possibly new) head. For example, removing 6 from 1→2→6→3→6 gives 1→2→3. Removing 7 from 7→7→7 gives an empty list.",
    hints: [
      "To unlink a node you need the node before it. What happens when the head itself must be removed?",
      "Put a dummy node in front of the head and walk with a pointer prev. If prev.next.val matches, set prev.next = prev.next.next and do not advance. Otherwise advance prev.",
    ],
    starterCode: `from typing import Optional

class Solution:
    def removeElements(self, head: Optional[ListNode], val: int) -> Optional[ListNode]:
        """Remove all nodes with value val and return the new head."""
        pass
`,
    solutionCode: `from typing import Optional

class Solution:
    def removeElements(self, head: Optional[ListNode], val: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)     # handles removal of the head uniformly
        prev = dummy
        while prev.next is not None:
            if prev.next.val == val:
                prev.next = prev.next.next   # bypass; stay put to check the new next
            else:
                prev = prev.next
        return dummy.next
`,
    tests: `s = Solution()
check("LeetCode example", lambda: list_to_array(s.removeElements(build_list([1, 2, 6, 3, 4, 5, 6]), 6)), [1, 2, 3, 4, 5])
check("empty list", lambda: s.removeElements(None, 1), None)
check("all nodes removed", lambda: s.removeElements(build_list([7, 7, 7, 7]), 7), None)
check("head removed", lambda: list_to_array(s.removeElements(build_list([1, 2, 3]), 1)), [2, 3])
check("tail removed", lambda: list_to_array(s.removeElements(build_list([1, 2, 3]), 3)), [1, 2])
check("consecutive matches in middle", lambda: list_to_array(s.removeElements(build_list([1, 4, 4, 4, 2]), 4)), [1, 2])
check("value not present", lambda: list_to_array(s.removeElements(build_list([1, 2]), 9)), [1, 2])
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation: "A single walk. Each deletion is one pointer change thanks to the predecessor pointer.",
    },
  },
  {
    id: 234,
    title: "Palindrome Linked List",
    slug: "palindrome-linked-list",
    difficulty: "Easy",
    lessons: [4, 5],
    summary:
      "Decide whether the values in a singly linked list read the same forwards and backwards. For example 1→2→2→1 is a palindrome, and 1→2 is not. Try to use only O(1) extra space.",
    hints: [
      "You can't walk a singly linked list backwards, but you can reverse half of it.",
      "Use slow/fast pointers to find the middle, reverse the second half in place, then compare the two halves node by node. Optionally reverse it back to restore the list.",
    ],
    starterCode: `from typing import Optional

class Solution:
    def isPalindrome(self, head: Optional[ListNode]) -> bool:
        """Return True if the list's values form a palindrome."""
        pass
`,
    solutionCode: `from typing import Optional

class Solution:
    def isPalindrome(self, head: Optional[ListNode]) -> bool:
        # 1. find the middle: slow stops at the start of the second half
        slow = fast = head
        while fast is not None and fast.next is not None:
            slow = slow.next
            fast = fast.next.next

        # 2. reverse the second half in place
        prev = None
        while slow is not None:
            nxt = slow.next
            slow.next = prev
            prev = slow
            slow = nxt

        # 3. compare the first half with the reversed second half
        left, right = head, prev
        result = True
        while right is not None:
            if left.val != right.val:
                result = False
                break
            left = left.next
            right = right.next

        # 4. (good manners) restore the second half
        node, back = prev, None
        while node is not None:
            nxt = node.next
            node.next = back
            back = node
            node = nxt
        return result
`,
    tests: `s = Solution()
check("even palindrome", lambda: s.isPalindrome(build_list([1, 2, 2, 1])), True)
check("not a palindrome", lambda: s.isPalindrome(build_list([1, 2])), False)
check("odd palindrome", lambda: s.isPalindrome(build_list([1, 2, 3, 2, 1])), True)
check("single node", lambda: s.isPalindrome(build_list([9])), True)
check("empty list", lambda: s.isPalindrome(None), True)
check("almost palindrome", lambda: s.isPalindrome(build_list([1, 2, 3, 1])), False)
h = build_list([1, 2, 3, 2, 1])
s.isPalindrome(h)
check("list restored afterwards", lambda: list_to_array(h), [1, 2, 3, 2, 1])
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation: "Finding the middle, reversing, comparing and restoring are each a single pass. Only a few pointers are stored.",
    },
  },
  {
    id: 237,
    title: "Delete Node in a Linked List",
    slug: "delete-node-in-a-linked-list",
    difficulty: "Medium",
    lessons: [4, 5],
    summary:
      "You are handed a reference to a node in a singly linked list, but not the head. The node is guaranteed not to be the tail. Remove its value from the list. For example, deleting the node holding 5 from 4→5→1→9 leaves 4→1→9.",
    hints: [
      "Without the predecessor you can't unlink this node. But you can make it look like the next node.",
      "Copy node.next.val into node, then bypass the next node with node.next = node.next.next.",
    ],
    starterCode: `class Solution:
    def deleteNode(self, node: ListNode) -> None:
        """Delete the given (non-tail) node; do not return anything."""
        pass
`,
    solutionCode: `class Solution:
    def deleteNode(self, node: ListNode) -> None:
        # We have no predecessor, so we "become" our successor and drop it instead.
        node.val = node.next.val
        node.next = node.next.next
`,
    tests: `def node_with(head, val):
    while head is not None and head.val != val:
        head = head.next
    return head

s = Solution()
h = build_list([4, 5, 1, 9]); s.deleteNode(node_with(h, 5))
check("delete 5 from 4,5,1,9", lambda: list_to_array(h), [4, 1, 9])
h = build_list([4, 5, 1, 9]); s.deleteNode(node_with(h, 1))
check("delete 1 from 4,5,1,9", lambda: list_to_array(h), [4, 5, 9])
h = build_list([1, 2, 3]); s.deleteNode(h)
check("delete the head node", lambda: list_to_array(h), [2, 3])
h = build_list([0, 1]); s.deleteNode(h)
check("two-node list", lambda: list_to_array(h), [1])
h = build_list([1, 2, 3, 4]); s.deleteNode(node_with(h, 3))
check("delete second to last", lambda: list_to_array(h), [1, 2, 4])
h = build_list([-3, 5, -99]); s.deleteNode(node_with(h, 5))
check("negative values", lambda: list_to_array(h), [-3, -99])
`,
    complexity: {
      time: "O(1)",
      space: "O(1)",
      explanation: "One value copy and one pointer change. This trick only works because the node is never the tail.",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Lessons 6–7: List ADTs                                            */
  /* ---------------------------------------------------------------- */
  {
    id: 707,
    title: "Design Linked List",
    slug: "design-linked-list",
    difficulty: "Medium",
    lessons: [6, 7],
    summary:
      "Implement your own linked list class with get(index), addAtHead, addAtTail, addAtIndex and deleteAtIndex, using 0-based indices. Invalid indices are ignored, and get returns -1. For example addAtHead(1), addAtTail(3), addAtIndex(1, 2) gives 1→2→3, so get(1) is 2.",
    hints: [
      "Every operation is 'walk to the node just before position i, then rewire'. A dummy head node means index 0 needs no special case.",
      "Keep a size counter for bounds checks. To insert at i, walk i steps from the dummy to reach pred, then set new.next = pred.next and pred.next = new. Delete is pred.next = pred.next.next.",
    ],
    starterCode: `class MyLinkedList:
    def __init__(self):
        """Singly linked list built from scratch (no Python list storage)."""
        pass

    def get(self, index: int) -> int:
        pass

    def addAtHead(self, val: int) -> None:
        pass

    def addAtTail(self, val: int) -> None:
        pass

    def addAtIndex(self, index: int, val: int) -> None:
        pass

    def deleteAtIndex(self, index: int) -> None:
        pass
`,
    solutionCode: `class _Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next


class MyLinkedList:
    def __init__(self):
        self._dummy = _Node(0)   # sentinel before the real head
        self._size = 0

    def _pred(self, index):
        """Node just before position index (0 <= index <= size)."""
        node = self._dummy
        for _ in range(index):
            node = node.next
        return node

    def get(self, index: int) -> int:
        if index < 0 or index >= self._size:
            return -1
        return self._pred(index).next.val

    def addAtHead(self, val: int) -> None:
        self.addAtIndex(0, val)

    def addAtTail(self, val: int) -> None:
        self.addAtIndex(self._size, val)

    def addAtIndex(self, index: int, val: int) -> None:
        if index < 0 or index > self._size:
            return
        pred = self._pred(index)
        pred.next = _Node(val, pred.next)   # new node points forward first, then pred is rewired
        self._size += 1

    def deleteAtIndex(self, index: int) -> None:
        if index < 0 or index >= self._size:
            return
        pred = self._pred(index)
        pred.next = pred.next.next
        self._size -= 1
`,
    tests: `ll = MyLinkedList()
ll.addAtHead(1); ll.addAtTail(3); ll.addAtIndex(1, 2)
check("get(1) after building 1,2,3", lambda: ll.get(1), 2)
ll.deleteAtIndex(1)
check("get(1) after deleting index 1", lambda: ll.get(1), 3)
check("get out of range", lambda: ll.get(5), -1)
check("negative index", lambda: ll.get(-1), -1)
ll.addAtIndex(5, 99)
check("addAtIndex beyond size ignored", lambda: [ll.get(i) for i in range(3)], [1, 3, -1])
ll.addAtIndex(2, 4)
check("addAtIndex == size appends", lambda: [ll.get(i) for i in range(3)], [1, 3, 4])
ll.deleteAtIndex(0)
check("delete head", lambda: [ll.get(i) for i in range(2)], [3, 4])
ll.deleteAtIndex(7)
check("delete out of range ignored", lambda: [ll.get(i) for i in range(2)], [3, 4])
e = MyLinkedList()
e.addAtTail(8)
check("addAtTail on empty list", lambda: e.get(0), 8)
`,
    complexity: {
      time: "O(i) for operations at index i; addAtHead O(1); addAtTail O(n)",
      space: "O(n)",
      explanation:
        "Each operation walks to the predecessor node and rewires one or two pointers. Adding a tail pointer would make addAtTail O(1).",
    },
  },
  {
    id: 125,
    title: "Valid Palindrome",
    slug: "valid-palindrome",
    difficulty: "Easy",
    lessons: [6, 7],
    summary:
      "Ignore every character that is not a letter or digit, and ignore case. Then decide whether the string reads the same in both directions. For example \"Was it a car, or a cat I saw?\" is a palindrome, but \"race a car\" is not.",
    hints: [
      "Work directly on the string with two indices instead of building a cleaned copy.",
      "Start low at 0 and high at the last index. Skip non-alphanumeric characters with str.isalnum(), compare lower-cased characters, and move inward until low >= high.",
    ],
    starterCode: `class Solution:
    def isPalindrome(self, s: str) -> bool:
        """Palindrome check that ignores case and non-alphanumerics."""
        pass
`,
    solutionCode: `class Solution:
    def isPalindrome(self, s: str) -> bool:
        low, high = 0, len(s) - 1
        while low < high:
            if not s[low].isalnum():
                low += 1
            elif not s[high].isalnum():
                high -= 1
            elif s[low].lower() != s[high].lower():
                return False
            else:
                low += 1
                high -= 1
        return True
`,
    tests: `s = Solution()
check("classic sentence", lambda: s.isPalindrome("A man, a plan, a canal: Panama"), True)
check("race a car", lambda: s.isPalindrome("race a car"), False)
check("only spaces", lambda: s.isPalindrome(" "), True)
check("empty string", lambda: s.isPalindrome(""), True)
check("digits matter", lambda: s.isPalindrome("0P"), False)
check("mixed case and punctuation", lambda: s.isPalindrome("Was it a car, or a cat I saw?"), True)
check("numeric palindrome", lambda: s.isPalindrome("12321"), True)
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation: "The two indices together scan each character at most once, and no cleaned copy is built.",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Lesson 8: Doubly linked lists                                     */
  /* ---------------------------------------------------------------- */
  {
    id: 1472,
    title: "Design Browser History",
    slug: "design-browser-history",
    difficulty: "Medium",
    lessons: [8],
    summary:
      "Model a single browser tab. It starts on a homepage, visit(url) opens a new page and discards all forward history, and back(steps) / forward(steps) move as far as possible and return the current URL. For example, after visiting a.com and b.com, back(1) returns a.com and forward(5) returns b.com.",
    hints: [
      "Each page needs a link to the previous page and to the next page. That is exactly a doubly linked list node.",
      "Keep a 'current' node. visit creates a node after current and cuts off the old forward chain. back/forward follow .back/.next while they are not None, up to 'steps' times.",
    ],
    starterCode: `class BrowserHistory:
    def __init__(self, homepage: str):
        """Doubly linked history; current points at the open page."""
        pass

    def visit(self, url: str) -> None:
        pass

    def back(self, steps: int) -> str:
        pass

    def forward(self, steps: int) -> str:
        pass
`,
    solutionCode: `class _Page:
    def __init__(self, url):
        self.url = url
        self.back = None   # previous page
        self.next = None   # next page (forward history)


class BrowserHistory:
    def __init__(self, homepage: str):
        self._current = _Page(homepage)

    def visit(self, url: str) -> None:
        page = _Page(url)
        page.back = self._current          # link new page back to current
        self._current.next = page          # this drops the old forward chain
        self._current = page

    def back(self, steps: int) -> str:
        while steps > 0 and self._current.back is not None:
            self._current = self._current.back
            steps -= 1
        return self._current.url

    def forward(self, steps: int) -> str:
        while steps > 0 and self._current.next is not None:
            self._current = self._current.next
            steps -= 1
        return self._current.url
`,
    tests: `b = BrowserHistory("leetcode.com")
b.visit("google.com"); b.visit("facebook.com"); b.visit("youtube.com")
check("back 1", lambda: b.back(1), "facebook.com")
check("back 1 again", lambda: b.back(1), "google.com")
check("forward 1", lambda: b.forward(1), "facebook.com")
b.visit("linkedin.com")
check("forward history cleared by visit", lambda: b.forward(2), "linkedin.com")
check("back 2", lambda: b.back(2), "google.com")
check("back past homepage stops at homepage", lambda: b.back(7), "leetcode.com")
h = BrowserHistory("home")
check("forward with no history stays", lambda: h.forward(3), "home")
check("back with no history stays", lambda: h.back(1), "home")
`,
    complexity: {
      time: "visit O(1); back/forward O(min(steps, history))",
      space: "O(number of visits)",
      explanation: "Moving one page is a single pointer hop in either direction, which the doubly linked nodes make possible.",
    },
  },
  {
    id: 146,
    title: "LRU Cache",
    slug: "lru-cache",
    difficulty: "Medium",
    lessons: [8],
    summary:
      "Build a fixed-capacity key→value cache where get and put both run in O(1) average time. When the cache is full, put evicts the least recently used key, and both get and put count as a use. For example, with capacity 2, put(1), put(2), get(1), put(3) evicts key 2.",
    hints: [
      "You need O(1) lookup by key AND O(1) 'move this entry to most-recent' and 'remove the oldest'. One structure can't do both.",
      "Combine a dict (key → node) with a doubly linked list ordered by recency, using sentinel head and tail nodes. On a hit, unlink the node and re-insert it after head. To evict, remove tail.back.",
    ],
    starterCode: `class LRUCache:
    def __init__(self, capacity: int):
        """Hash map + doubly linked list ordered by recency."""
        pass

    def get(self, key: int) -> int:
        pass

    def put(self, key: int, value: int) -> None:
        pass
`,
    solutionCode: `class _Node:
    def __init__(self, key=0, value=0):
        self.key = key
        self.value = value
        self.back = None
        self.next = None


class LRUCache:
    def __init__(self, capacity: int):
        self._cap = capacity
        self._map = {}                       # key -> node (O(1) lookup)
        self._head = _Node()                 # sentinel: most recent side
        self._tail = _Node()                 # sentinel: least recent side
        self._head.next = self._tail
        self._tail.back = self._head

    def _unlink(self, node):
        node.back.next = node.next
        node.next.back = node.back

    def _push_front(self, node):
        node.back = self._head
        node.next = self._head.next
        self._head.next.back = node          # old first node points back to new node
        self._head.next = node

    def get(self, key: int) -> int:
        node = self._map.get(key)
        if node is None:
            return -1
        self._unlink(node)                   # mark as most recently used
        self._push_front(node)
        return node.value

    def put(self, key: int, value: int) -> None:
        node = self._map.get(key)
        if node is not None:
            node.value = value
            self._unlink(node)
            self._push_front(node)
            return
        if len(self._map) == self._cap:
            lru = self._tail.back            # least recently used
            self._unlink(lru)
            del self._map[lru.key]
        node = _Node(key, value)
        self._map[key] = node
        self._push_front(node)
`,
    tests: `c = LRUCache(2)
c.put(1, 1); c.put(2, 2)
check("get existing key", lambda: c.get(1), 1)
c.put(3, 3)
check("key 2 evicted (LRU)", lambda: c.get(2), -1)
c.put(4, 4)
check("key 1 evicted next", lambda: c.get(1), -1)
check("key 3 present", lambda: c.get(3), 3)
check("key 4 present", lambda: c.get(4), 4)
u = LRUCache(2)
u.put(1, 1); u.put(2, 2); u.put(1, 10); u.put(3, 3)
check("update refreshes recency (2 evicted)", lambda: u.get(2), -1)
check("updated value kept", lambda: u.get(1), 10)
one = LRUCache(1)
one.put(5, 50); one.put(6, 60)
check("capacity 1 evicts immediately", lambda: (one.get(5), one.get(6)), (-1, 60))
`,
    complexity: {
      time: "O(1) average for get and put",
      space: "O(capacity)",
      explanation:
        "The dict finds a node in O(1) on average. The doubly linked list unlinks and re-inserts it in O(1) because each node knows both neighbours.",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Lesson 9: Recursion                                               */
  /* ---------------------------------------------------------------- */
  {
    id: 509,
    title: "Fibonacci Number",
    slug: "fibonacci-number",
    difficulty: "Easy",
    lessons: [9],
    summary:
      "Return F(n), where F(0) = 0, F(1) = 1, and each later term is the sum of the two before it. For example F(4) = 3 (sequence 0, 1, 1, 2, 3). Here 0 ≤ n ≤ 30.",
    hints: [
      "The definition is already recursive: base cases n = 0 and n = 1, general case F(n-1) + F(n-2). Check it against Dale's three questions.",
      "Naive recursion recomputes the same values exponentially many times. Either memoize the results, or iterate bottom-up keeping only the last two values.",
    ],
    starterCode: `class Solution:
    def fib(self, n: int) -> int:
        """Return the n-th Fibonacci number."""
        pass
`,
    solutionCode: `class Solution:
    def fib(self, n: int) -> int:
        # Naive recursion  fib(n-1) + fib(n-2)  is correct but O(2^n):
        # fib(n-2) is recomputed inside fib(n-1), over and over.
        # Bottom-up iteration keeps just the last two values: O(n) time, O(1) space.
        if n < 2:
            return n                 # base cases F(0)=0, F(1)=1
        prev, curr = 0, 1
        for _ in range(2, n + 1):
            prev, curr = curr, prev + curr
        return curr

    def fib_memo(self, n: int, memo=None) -> int:
        """Recursive version with memoization (same O(n) time)."""
        if memo is None:
            memo = {}
        if n < 2:
            return n
        if n not in memo:
            memo[n] = self.fib_memo(n - 1, memo) + self.fib_memo(n - 2, memo)
        return memo[n]
`,
    tests: `s = Solution()
check("F(0)", lambda: s.fib(0), 0)
check("F(1)", lambda: s.fib(1), 1)
check("F(2)", lambda: s.fib(2), 1)
check("F(3)", lambda: s.fib(3), 2)
check("F(4)", lambda: s.fib(4), 3)
check("F(10)", lambda: s.fib(10), 55)
check("F(30)", lambda: s.fib(30), 832040)
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation:
        "Bottom-up iteration does n-1 additions with two variables. Naive recursion is O(2^n) time and O(n) call-stack depth.",
    },
  },
  {
    id: 70,
    title: "Climbing Stairs",
    slug: "climbing-stairs",
    difficulty: "Easy",
    lessons: [9],
    summary:
      "A staircase has n steps and each move climbs either 1 or 2 steps. Count the distinct sequences of moves that reach the top. For example n = 3 has 3 ways: 1+1+1, 1+2 and 2+1. Here 1 ≤ n ≤ 45.",
    hints: [
      "Think about the very last move: it was either a 1-step from stair n-1 or a 2-step from stair n-2.",
      "So ways(n) = ways(n-1) + ways(n-2), with ways(1) = 1 and ways(2) = 2. It's Fibonacci shifted by one, so iterate (or memoize) to avoid exponential recursion.",
    ],
    starterCode: `class Solution:
    def climbStairs(self, n: int) -> int:
        """Number of distinct ways to climb n stairs taking 1 or 2 steps."""
        pass
`,
    solutionCode: `class Solution:
    def climbStairs(self, n: int) -> int:
        # Recurrence: ways(n) = ways(n-1) + ways(n-2)  (last move was 1 or 2 steps)
        # Base cases: ways(1) = 1, ways(2) = 2
        if n <= 2:
            return n
        one_back, two_back = 2, 1        # ways(2), ways(1)
        for _ in range(3, n + 1):
            one_back, two_back = one_back + two_back, one_back
        return one_back
`,
    tests: `s = Solution()
check("n = 1", lambda: s.climbStairs(1), 1)
check("n = 2", lambda: s.climbStairs(2), 2)
check("n = 3", lambda: s.climbStairs(3), 3)
check("n = 4", lambda: s.climbStairs(4), 5)
check("n = 5", lambda: s.climbStairs(5), 8)
check("n = 10", lambda: s.climbStairs(10), 89)
check("n = 45 (fast, no exponential recursion)", lambda: s.climbStairs(45), 1836311903)
`,
    complexity: {
      time: "O(n)",
      space: "O(1)",
      explanation: "Each stair's count depends only on the previous two, so one loop with two variables is enough.",
    },
  },
];

export default problems;
