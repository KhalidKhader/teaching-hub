// Python source shared by the in-browser runner (Pyodide) and the local
// verification script (scripts/verify_python.py). Keep both behaviours identical.

/** Test helpers. Each result is printed as one `__TEST__{json}` line. */
export const TEST_HARNESS = String.raw`
import json as _json, traceback as _tb
_MISSING = object()

def _emit(name, ok, detail=""):
    print("__TEST__" + _json.dumps({"name": str(name), "ok": bool(ok), "detail": str(detail)}))

def check(name, fn, expected=_MISSING):
    """check("name", lambda: expr) passes when expr is True or None.
    check("name", lambda: actual, expected) passes when actual == expected."""
    try:
        got = fn()
    except Exception as e:
        _emit(name, False, f"{type(e).__name__}: {e}")
        return
    if expected is _MISSING:
        if got is None or got is True:
            _emit(name, True)
        else:
            _emit(name, False, f"returned {got!r}")
    else:
        if got == expected:
            _emit(name, True, f"got {got!r}")
        else:
            _emit(name, False, f"expected {expected!r}, got {got!r}")

def check_raises(name, fn, exc_type=Exception):
    try:
        fn()
    except exc_type as e:
        _emit(name, True, f"raised {type(e).__name__}")
        return
    except Exception as e:
        _emit(name, False, f"expected {exc_type.__name__}, got {type(e).__name__}: {e}")
        return
    _emit(name, False, f"expected {exc_type.__name__} but nothing was raised")
`;

/** LeetCode-style node classes and converters, preloaded for every LeetCode problem. */
export const LEETCODE_PRELUDE = String.raw`
from typing import List, Optional
from collections import deque

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
    def __repr__(self):
        return f"ListNode({self.val})"

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
    def __repr__(self):
        return f"TreeNode({self.val})"

def build_list(values):
    """[1, 2, 3] -> 1 -> 2 -> 3 (returns head or None)."""
    dummy = ListNode()
    tail = dummy
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next

def list_to_array(head, limit=10000):
    out = []
    while head is not None and len(out) < limit:
        out.append(head.val)
        head = head.next
    return out

def build_tree(values):
    """LeetCode level-order list -> tree. [2, 1, 3] or [1, None, 2]."""
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    q = deque([root])
    i = 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i])
            q.append(node.right)
        i += 1
    return root

def tree_to_list(root):
    """Tree -> LeetCode level-order list with trailing Nones trimmed."""
    if root is None:
        return []
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        q.append(node.left)
        q.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out

def find_node(root, val):
    """Return the TreeNode holding val (BST or plain tree), else None."""
    if root is None:
        return None
    if root.val == val:
        return root
    return find_node(root.left, val) or find_node(root.right, val)

def inorder_values(root):
    return inorder_values(root.left) + [root.val] + inorder_values(root.right) if root else []
`;
