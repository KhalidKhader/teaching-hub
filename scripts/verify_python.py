"""Runs the cases exported by scripts/verify.ts. Exit code 1 on any failure."""
import contextlib
import io
import json
import re
import signal
import sys

TIME_LIMIT = 20


class Timeout(Exception):
    pass


def _alarm(signum, frame):
    raise Timeout()


signal.signal(signal.SIGALRM, _alarm)


def run(code, ns, name):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(compile(code, name, "exec"), ns)
    return buf.getvalue()


def strip_comments(code):
    return "\n".join(re.sub(r"#.*$", "", line) for line in code.splitlines())


def main(path):
    data = json.load(open(path))
    harness = data["harness"]
    failures = 0
    counts = {}
    for case in data["cases"]:
        cid, kind = case["id"], case["kind"]
        counts[kind] = counts.get(kind, 0) + 1
        signal.alarm(TIME_LIMIT)
        try:
            if kind in ("lab", "leetcode"):
                compile(case["starter"], f"{cid}-starter", "exec")
                for pat in case["forbidden"]:
                    if pat in strip_comments(case["code"]):
                        raise AssertionError(f"solution uses forbidden pattern {pat!r}")
                ns = {"__name__": "__main__"}
                run(harness, ns, "<harness>")
                if case["prelude"]:
                    run(case["prelude"], ns, "<helpers>")
                run(case["code"], ns, "main.py")
                out = run(case["tests"], ns, "tests.py")
                results = [json.loads(l[8:]) for l in out.splitlines() if l.startswith("__TEST__")]
                if not results:
                    raise AssertionError("tests produced no check() results")
                bad = [r for r in results if not r["ok"]]
                if bad:
                    raise AssertionError("; ".join(f"{r['name']}: {r['detail']}" for r in bad))
                print(f"PASS  {cid}  ({len(results)} checks)")
            elif kind == "run":
                run(case["code"], {"__name__": "__main__"}, "demo.py")
                print(f"PASS  {cid}")
            elif kind == "trace":
                out = run(case["code"], {"__name__": "__main__"}, "trace.py").rstrip("\n")
                exp = case["expected"].rstrip("\n")
                norm = lambda s: "\n".join(l.rstrip() for l in s.splitlines())
                if norm(out) != norm(exp):
                    raise AssertionError(f"trace mismatch\n--- expected ---\n{exp}\n--- actual ---\n{out}")
                print(f"PASS  {cid}")
            elif kind == "compile":
                try:
                    compile(case["code"], cid, "exec")
                    print(f"PASS  {cid}")
                except SyntaxError as e:
                    if case["strict"]:
                        raise
                    print(f"WARN  {cid}  snippet does not compile standalone: {e}")
        except Timeout:
            failures += 1
            print(f"FAIL  {cid}  timed out after {TIME_LIMIT}s")
        except Exception as e:
            failures += 1
            print(f"FAIL  {cid}  {type(e).__name__}: {e}")
        finally:
            signal.alarm(0)
    summary = ", ".join(f"{v} {k}" for k, v in counts.items())
    print(f"\n{len(data['cases'])} cases ({summary}); {failures} failed")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main(sys.argv[1])
