// "Python for Java/C++ Programmers" bridge: cheat sheet rows, complexity
// guardrails, and side-by-side snippets used by Lesson 1 and the cheat sheet page.

export interface BridgeRow {
  concept: string;
  java: string;
  cpp: string;
  python: string;
  note?: string;
}

export const bridgeRows: BridgeRow[] = [
  { concept: "Null reference", java: "null", cpp: "nullptr / NULL", python: "None", note: "Test with `is None`, never `== None`." },
  { concept: "Current object", java: "this.count", cpp: "this->count", python: "self.count", note: "`self` is written explicitly as the first parameter of every method." },
  { concept: "Constructor", java: "public Stack(int cap) { ... }", cpp: "Stack(int cap) { ... }", python: "def __init__(self, cap): ...", note: "Fields are created by assigning to `self.x` inside `__init__`." },
  { concept: "Field declaration", java: "private int top;", cpp: "int top; // private:", python: "self._top = -1  (in __init__)", note: "No declarations: assigning creates the attribute." },
  { concept: "Private / internal", java: "private", cpp: "private:", python: "_helper (convention), __Node (name mangling)", note: "One underscore = 'internal, please don't touch'. Two = name-mangled, harder to reach from outside." },
  { concept: "Static / class member", java: "static int count;", cpp: "static int count;", python: "count = 0  (at class level)", note: "Use `@staticmethod` / `@classmethod` for static methods." },
  { concept: "Boolean values", java: "true / false, &&, ||, !", cpp: "true / false, &&, ||, !", python: "True / False, and, or, not" },
  { concept: "Block structure", java: "{ ... }", cpp: "{ ... }", python: "colon + 4-space indentation", note: "Indentation is syntax. Never mix tabs and spaces." },
  { concept: "for loop by index", java: "for (int i = 0; i < n; i++)", cpp: "for (int i = 0; i < n; i++)", python: "for i in range(n):" },
  { concept: "Reverse loop", java: "for (int i = n - 1; i >= 0; i--)", cpp: "for (int i = n - 1; i >= 0; i--)", python: "for i in range(n - 1, -1, -1):" },
  { concept: "Fixed-size array", java: "int[] a = new int[cap];", cpp: "ItemType* a = new ItemType[cap];", python: "self._items = [None] * cap", note: "Treat it as fixed: never `append` to it in ADT labs." },
  { concept: "Integer division", java: "a / b  (ints)", cpp: "a / b  (ints)", python: "a // b", note: "`/` always gives a float in Python." },
  { concept: "Modulo (circular index)", java: "(rear + 1) % cap", cpp: "(rear + 1) % cap", python: "(rear + 1) % cap" },
  { concept: "Throw an error", java: "throw new RuntimeException(\"Full\");", cpp: "throw FullStack();", python: "raise FullStackError(\"Full\")" },
  { concept: "Custom exception", java: "class FullStack extends Exception {}", cpp: "class FullStack {};", python: "class FullStackError(Exception): pass" },
  { concept: "Catch an error", java: "try { } catch (Ex e) { }", cpp: "try { } catch (Ex& e) { }", python: "try: ... except FullStackError as e: ..." },
  { concept: "Node struct / class", java: "class Node { int info; Node next; }", cpp: "struct NodeType { ItemType info; NodeType* next; };", python: "class _Node:\n    def __init__(self, info, next=None): ...", note: "Python variables are references, so `next` behaves like a pointer." },
  { concept: "Pointer / reference", java: "Node p = head;", cpp: "NodeType* p = head;", python: "p = self._head", note: "Assignment copies the reference, never the object." },
  { concept: "Free memory", java: "(garbage collected)", cpp: "delete p;", python: "(garbage collected)", note: "Drop every reference and the node is reclaimed. No `delete` needed." },
  { concept: "Equality vs identity", java: "a.equals(b) vs a == b", cpp: "*a == *b vs a == b", python: "a == b vs a is b", note: "Override `__eq__` to customise `==`." },
  { concept: "Comparison overloading", java: "implements Comparable<T>", cpp: "bool operator<(const T&) const", python: "def __lt__(self, other): ...", note: "Lets `<` and the generic search code work on your class." },
  { concept: "toString()", java: "public String toString()", cpp: "operator<< overload", python: "def __str__(self) / __repr__(self)" },
  { concept: "Generics / templates", java: "class Stack<T>", cpp: "template<class ItemType>", python: "duck typing (optional: typing.Generic[T])", note: "Any object that supports the operations you use will work." },
  { concept: "Interface / abstract class", java: "interface StackADT { void push(T x); }", cpp: "virtual void push(T) = 0;", python: "from abc import ABC, abstractmethod" },
  { concept: "Length", java: "a.length / list.size()", cpp: "length member", python: "len(x)  → calls __len__", note: "In ADT labs we track `self._length` ourselves to show the bookkeeping." },
  { concept: "Printing", java: "System.out.println(x);", cpp: "cout << x << endl;", python: "print(x)" },
];

export interface GuardrailRow {
  looksLike: string;
  hiddenCost: string;
  why: string;
  inLabs: string;
}

export const guardrails: GuardrailRow[] = [
  { looksLike: "lst.insert(0, x)", hiddenCost: "O(n)", why: "Every existing element is shifted one slot right in C.", inLabs: "Write the shifting loop yourself: `for i in range(n, 0, -1): a[i] = a[i-1]`." },
  { looksLike: "lst.pop(0)", hiddenCost: "O(n)", why: "Every remaining element is shifted one slot left.", inLabs: "Use a circular array (`front = (front + 1) % cap`) or a linked queue." },
  { looksLike: "lst.remove(x) / x in lst / lst.index(x)", hiddenCost: "O(n)", why: "Hidden sequential search over the whole list.", inLabs: "Write the search loop and count the comparisons." },
  { looksLike: "lst.sort() / sorted(lst)", hiddenCost: "O(n log n)", why: "Timsort runs under the hood.", inLabs: "Sorted lists must insert in order (shift into place), never 'append then sort'." },
  { looksLike: "d[key] (dict / set)", hiddenCost: "O(1) average, O(n) worst", why: "Hashing, probing and resizing are hidden from you.", inLabs: "In Lesson 11 you build the hash table and handle collisions yourself." },
  { looksLike: "lst.append(x)", hiddenCost: "O(1) amortised", why: "Occasional full copy into a bigger block.", inLabs: "Fixed-capacity ADTs use `[None] * cap` and raise a Full error instead of growing." },
];

export interface SnippetSet {
  id: string;
  title: string;
  java: string;
  cpp: string;
  python: string;
  takeaway: string;
}

export const snippetSets: SnippetSet[] = [
  {
    id: "class",
    title: "Class + constructor",
    java: `public class Counter {
    private int count;

    public Counter() {
        this.count = 0;
    }

    public void increment() {
        this.count++;
    }

    public int getCount() {
        return this.count;
    }
}`,
    cpp: `class Counter {
public:
    Counter() { count = 0; }
    void increment() { count++; }
    int getCount() const { return count; }
private:
    int count;
};`,
    python: `class Counter:
    def __init__(self):
        self._count = 0          # field created here

    def increment(self):
        self._count += 1         # no ++ in Python

    def get_count(self):
        return self._count`,
    takeaway: "Fields are created inside `__init__` by assigning to `self`. Every method takes `self` explicitly.",
  },
  {
    id: "array",
    title: "Fixed-capacity array",
    java: `int[] items = new int[5];
int length = 0;

items[length] = 42;   // add at end
length++;`,
    cpp: `ItemType* items = new ItemType[5];
int length = 0;

items[length] = 42;
length++;`,
    python: `items = [None] * 5   # 5 empty slots, fixed
length = 0

items[length] = 42   # add at end (no append!)
length += 1`,
    takeaway: "`[None] * cap` imitates a fixed C++/Java array. Track `length` yourself.",
  },
  {
    id: "null",
    title: "Null checks & nodes",
    java: `class Node {
    int info;
    Node next;
    Node(int info) { this.info = info; this.next = null; }
}

Node p = head;
while (p != null) {
    System.out.println(p.info);
    p = p.next;
}`,
    cpp: `struct NodeType {
    int info;
    NodeType* next;
};

NodeType* p = head;
while (p != nullptr) {
    cout << p->info << endl;
    p = p->next;
}`,
    python: `class _Node:
    def __init__(self, info, next=None):
        self.info = info
        self.next = next

p = head
while p is not None:
    print(p.info)
    p = p.next`,
    takeaway: "`None` replaces null/nullptr. Python variables are references, so they behave like pointers.",
  },
  {
    id: "exceptions",
    title: "Exceptions",
    java: `class FullStackException extends RuntimeException {}

public void push(int item) {
    if (isFull())
        throw new FullStackException();
    items[++top] = item;
}`,
    cpp: `class FullStack {};

void StackType::Push(ItemType item) {
    if (IsFull())
        throw FullStack();
    top++;
    items[top] = item;
}`,
    python: `class FullStackError(Exception):
    pass

def push(self, item):
    if self.is_full():
        raise FullStackError("stack is full")
    self._top += 1
    self._items[self._top] = item`,
    takeaway: "`throw` becomes `raise`. Custom errors subclass `Exception`.",
  },
  {
    id: "generic",
    title: "Templates / generics",
    java: `public class Box<T extends Comparable<T>> {
    private T value;
    public boolean isBigger(T other) {
        return value.compareTo(other) > 0;
    }
}`,
    cpp: `template<class ItemType>
class Box {
public:
    bool IsBigger(ItemType other) const {
        return value > other;
    }
private:
    ItemType value;
};`,
    python: `class Box:
    def __init__(self, value):
        self._value = value

    def is_bigger(self, other):
        return self._value > other   # works for any type with __gt__`,
    takeaway: "Python uses duck typing: anything that supports `>` works. That is Python's version of a template.",
  },
];
