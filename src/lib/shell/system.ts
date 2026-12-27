// Programs about users, processes and the machine, and the initial system.
import { formatDate } from "./dates";
import { parseDate, files } from "./files";
import { BUILTINS, seconds, type Ctx, type Gen, type Machine, type Program, type User } from "./shell";
import { sed } from "./sed";
import { awk } from "./awk";
import { text } from "./text";
import { getopt, human, notHere, uq as q, why } from "./util";
import { FsError, type Cred } from "./vfs";

const sys: Record<string, Program> = {};

/* Users */

sys.whoami = (c) => c.out(`${c.m.user(c.cred.uid)?.name}\n`);
sys.id = (c, args) => {
  const o = getopt(args, "ungGr", { user: "u", name: "n", group: "g", groups: "G" });
  const name = o.rest[0];
  const u = name === undefined ? c.m.user(c.cred.uid)! : c.m.users.find((x) => x.name === name);
  if (!u) return c.fail(`${q(name)}: no such user`);
  const all = [u.gid, ...u.groups.filter((g) => g !== u.gid)];
  const n = o.on.has("n");
  if (o.on.has("u")) c.out(`${n ? u.name : u.uid}\n`);
  else if (o.on.has("g")) c.out(`${n ? c.m.groupName(u.gid) : u.gid}\n`);
  else if (o.on.has("G")) c.out(`${all.map((g) => (n ? c.m.groupName(g) : g)).join(" ")}\n`);
  else c.out(`uid=${u.uid}(${u.name}) gid=${u.gid}(${c.m.groupName(u.gid)}) groups=${all.map((g) => `${g}(${c.m.groupName(g)})`).join(",")}\n`);
};
sys.groups = (c, args) => {
  const list = (u: User) => [u.gid, ...u.groups.filter((g) => g !== u.gid)].map((g) => c.m.groupName(g)).join(" ");
  if (!args.length) return c.out(`${list(c.m.user(c.cred.uid)!)}\n`);
  let s = 0;
  for (const a of args) {
    const u = c.m.users.find((x) => x.name === a);
    if (u) c.out(`${a} : ${list(u)}\n`);
    else s = c.fail(`${q(a)}: no such user`);
  }
  return s;
};
sys.who = (c) => c.out(`${me(c).padEnd(8)} tty2         ${formatDate(new Date(c.m.booted + 90_000), "%Y-%m-%d %H:%M")} (tty2)\n`);
sys.w = (c) => c.out(`${upLine(c)}\nUSER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT\n${me(c).padEnd(8)} tty2     tty2             ${formatDate(new Date(c.m.booted + 90_000), "%H:%M")}   ${Math.floor((c.m.now() - c.m.booted) / 60_000)}:00m  0.02s  0.02s gnome-session\n`);
const me = (c: Ctx) => c.m.user(1000)?.name ?? "student";

sys.passwd = (c) => {
  c.err("passwd: passwords are not used on the practice system.\n");
  return 1;
};

/** Runs a command as another user. The practice system never asks for a password. */
sys.sudo = function* (c, args): Gen<number> {
  let user = "root";
  let i = 0;
  for (; i < args.length && args[i].startsWith("-"); i++) {
    if (args[i] === "-u") user = args[++i] ?? "";
    else if (args[i] === "-l") {
      c.out(`User ${me(c)} may run the following commands on ${c.m.host}:\n    (ALL : ALL) ALL\n`);
      return 0;
    } else if (args[i] === "--") {
      i++;
      break;
    } else if (/^-[iks]$/.test(args[i])) {
      if (args[i] !== "-k") c.err("sudo: a root shell is not part of the practice terminal. Put sudo before one command instead.\n");
      return args[i] === "-k" ? 0 : 1;
    } else {
      c.err(`sudo: invalid option -- '${args[i].slice(1)}'\nusage: sudo [-u user] command [arg ...]\n`);
      return 1;
    }
  }
  const cmd = args.slice(i);
  if (!cmd.length) {
    c.err("usage: sudo -h | -K | -k | -V\nusage: sudo [-u user] command [arg ...]\n");
    return 1;
  }
  const u = c.m.users.find((x) => x.name === user);
  if (!u) {
    c.err(`sudo: unknown user ${user}\nsudo: error initializing audit plugin sudoers_audit\n`);
    return 1;
  }
  const mine = c.m.user(c.cred.uid);
  if (c.cred.uid !== 0 && !mine?.groups.includes(27)) {
    c.err(`${mine?.name} is not in the sudoers file.\nThis incident has been reported to the administrator.\n`);
    return 1;
  }
  const s = c.sh.subshell(c.fds);
  s.cred = { uid: u.uid, gid: u.gid, groups: u.groups };
  s.funcs.clear();
  while (/^[A-Za-z_]\w*=/.test(cmd[0] ?? "")) {
    const [k, ...v] = cmd.shift()!.split("=");
    s.set(k, v.join("="));
  }
  if (!cmd.length) return 0;
  for (const [k, v] of [["USER", u.name], ["LOGNAME", u.name], ["HOME", u.home]]) {
    s.set(k, v);
    s.vars.get(k)!.exported = true;
  }
  if (!cmd[0].includes("/") && !s.which(cmd[0])) {
    c.err(`sudo: ${cmd[0]}: command not found\n${c.sh.interactive ? notHere(cmd[0]) : ""}`);
    return 1;
  }
  const path = cmd[0].includes("/") ? cmd[0] : s.which(cmd[0])!;
  return yield* s.invoke([BUILTINS.has(cmd[0]) ? path : cmd[0], ...cmd.slice(1)], c.fds, true);
};

/* Processes */

interface Proc {
  pid: number;
  ppid: number;
  user: string;
  tty: string;
  stat: string;
  cmd: string;
  comm: string;
  start: number;
  cpu: number;
  mem: number;
  rss: number;
}
function processes(c: Ctx): Proc[] {
  c.m.settle();
  const up = c.m.booted;
  const user = me(c);
  const p = (pid: number, ppid: number, u: string, cmd: string, tty = "?", stat = "Ss", start = up, mem = 0.2, rss = 12_400): Proc => ({ pid, ppid, user: u, tty, stat, cmd, comm: cmd.split(" ")[0].split("/").pop()!.replace(/^-|[[\]]/g, ""), start, cpu: 0, mem, rss });
  const shell = c.m.shell.pid;
  return [
    p(1, 0, "root", "/sbin/init splash", "?", "Ss", up, 0.3, 13_312),
    p(2, 0, "root", "[kthreadd]", "?", "S", up, 0, 0),
    p(312, 1, "root", "/usr/lib/systemd/systemd-journald", "?", "S<s", up, 0.4, 17_040),
    p(640, 1, "root", "/usr/sbin/NetworkManager --no-daemon", "?", "Ssl", up, 0.5, 19_840),
    p(811, 1, "root", "/usr/sbin/cron -f -P", "?", "Ss", up, 0.1, 2_816),
    p(1804, 1, user, "/usr/lib/systemd/systemd --user", "?", "Ss", up + 60_000, 0.3, 11_776),
    p(2011, 1804, user, "/usr/bin/gnome-shell", "?", "Ssl", up + 70_000, 6.1, 246_512),
    p(shell - 14, 1804, user, "/usr/libexec/gnome-terminal-server", "?", "Rsl", c.m.shell.started - 1000, 1.3, 53_248),
    p(shell, shell - 14, user, "bash", "pts/0", "Ss", c.m.shell.started, 0.1, 5_376),
    ...c.m.jobs.filter((j) => j.state === "Running" || j.state === "Stopped").map((j) => p(j.pid, shell, user, j.text, "pts/0", j.state === "Stopped" ? "T" : "S", c.m.now(), 0.1, 2_048)),
  ];
}
const uptime = (c: Ctx) => (c.m.now() - c.m.booted) / 1000;
const hms = (ms: number) => [ms / 3_600_000, (ms / 60_000) % 60, (ms / 1000) % 60].map((x) => String(Math.floor(Math.max(0, x))).padStart(2, "0")).join(":");
const FIELD: Record<string, [string, (p: Proc, c: Ctx) => string, boolean]> = {
  pid: ["PID", (p) => String(p.pid), true],
  ppid: ["PPID", (p) => String(p.ppid), true],
  user: ["USER", (p) => p.user, false],
  uid: ["UID", (p) => (p.user === "root" ? "0" : "1000"), true],
  tty: ["TT", (p) => p.tty, false],
  tname: ["TTY", (p) => p.tty, false],
  stat: ["STAT", (p) => p.stat, false],
  state: ["S", (p) => p.stat[0], false],
  s: ["S", (p) => p.stat[0], false],
  comm: ["COMMAND", (p) => p.comm, false],
  cmd: ["CMD", (p) => p.cmd, false],
  args: ["COMMAND", (p) => p.cmd, false],
  command: ["COMMAND", (p) => p.cmd, false],
  time: ["TIME", () => "00:00:00", true],
  etime: ["ELAPSED", (p, c) => hms(c.m.now() - p.start).replace(/^00:/, ""), true],
  pcpu: ["%CPU", (p) => p.cpu.toFixed(1), true],
  "%cpu": ["%CPU", (p) => p.cpu.toFixed(1), true],
  pmem: ["%MEM", (p) => p.mem.toFixed(1), true],
  "%mem": ["%MEM", (p) => p.mem.toFixed(1), true],
  rss: ["RSS", (p) => String(p.rss), true],
  ni: ["NI", () => "0", true],
  pri: ["PRI", () => "19", true],
};
const WIDTH: Record<string, number> = { pid: 7, ppid: 7, user: 8, tty: 8, tname: 8, stat: 4, comm: 15, time: 8, etime: 11, pcpu: 4, "%cpu": 4, pmem: 4, "%mem": 4, rss: 5 };
sys.ps = (c, args) => {
  const all = processes(c);
  const self: Proc = { pid: c.sh.pid, ppid: c.m.shell.pid, user: c.m.user(c.cred.uid)?.name ?? "student", tty: "pts/0", stat: "R+", cmd: `ps${args.length ? ` ${args.join(" ")}` : ""}`, comm: "ps", start: c.m.now(), cpu: 0, mem: 0.1, rss: 4_480 };
  all.push(self);
  let pick = (p: Proc) => p.tty === "pts/0";
  let style: "short" | "full" | "bsd" | "long" = "short";
  const cols: { k: string; head: string }[] = [];
  let sort = "";
  let filtered = false;
  const pids: number[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (/^(aux|ax|au|a|u|x|axu)$/.test(a) || a === "-aux") {
      style = a.includes("u") ? "bsd" : "short";
      pick = a.includes("x") ? () => true : (p) => p.tty !== "?";
      continue;
    }
    if (a.startsWith("--sort")) {
      sort = a.includes("=") ? a.slice(7) : args[++i];
      continue;
    }
    if (/^\d+$/.test(a)) {
      pids.push(Number(a));
      continue;
    }
    if (!a.startsWith("-")) {
      c.err(`error: garbage option\n\nUsage:\n ps [options]\n\n Try 'ps --help <simple|list|output|threads|misc|all>'\n  or 'ps --help <s|l|o|t|m|a>'\n for additional help text.\n\nFor more details see ps(1).\n`);
      return 1;
    }
    for (let k = 1; k < a.length; k++) {
      const f = a[k];
      const value = () => {
        const v = a.slice(k + 1) || args[++i] || "";
        k = a.length;
        return v;
      };
      if (f === "e" || f === "A") pick = () => true;
      else if (f === "f") style = "full";
      else if (f === "F" || f === "l") style = "full";
      else if (f === "p") pids.push(...value().split(/[ ,]+/).map(Number));
      else if (f === "u") {
        const u = value().split(",");
        pick = (p) => u.includes(p.user) || u.includes(p.user === "root" ? "0" : "1000");
      } else if (f === "C") {
        const n = value().split(",");
        filtered = true;
        pick = (p) => n.includes(p.comm);
      } else if (f === "o") {
        for (const part of value().split(",")) {
          const [name, head] = part.trim().split("=");
          if (!FIELD[name]) {
            c.err(`error: unknown user-defined format specifier "${name}"\n\nUsage:\n ps [options]\n`);
            return 1;
          }
          cols.push({ k: name, head: head ?? FIELD[name][0] });
        }
      } else if (f === "a") pick = (p) => p.tty !== "?" && p.pid !== c.m.shell.pid;
      else {
        c.err("error: unsupported option (BSD syntax)\n\nUsage:\n ps [options]\n");
        return 1;
      }
    }
  }
  let list = pids.length ? all.filter((p) => pids.includes(p.pid)) : all.filter(pick);
  if (sort) {
    const [, minus, key] = sort.match(/^([-+]?)(.*)$/)!;
    const f = FIELD[key]?.[1];
    if (f) list = [...list].sort((a, b) => (f(a, c).localeCompare(f(b, c), "en", { numeric: true }) || a.pid - b.pid) * (minus === "-" ? -1 : 1));
  }
  const at = (t: number) => formatDate(new Date(t), "%H:%M");
  if (cols.length) {
    if (cols.some((x) => x.head)) c.out(`${cols.map((x, i) => cell(x.k, x.head, i)).join(" ").trimEnd()}\n`);
    for (const p of list) c.out(`${cols.map((x, i) => cell(x.k, FIELD[x.k][1](p, c), i)).join(" ")}\n`);
  } else if (style === "short") {
    c.out("    PID TTY          TIME CMD\n");
    for (const p of list) c.out(`${String(p.pid).padStart(7)} ${p.tty.padEnd(8)} 00:00:00 ${p.comm}\n`);
  } else if (style === "full") {
    c.out("UID          PID    PPID  C STIME TTY          TIME CMD\n");
    for (const p of list) c.out(`${p.user.padEnd(8)} ${String(p.pid).padStart(7)} ${String(p.ppid).padStart(7)}  0 ${at(p.start)} ${p.tty.padEnd(8)} 00:00:00 ${p.cmd}\n`);
  } else {
    c.out("USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n");
    for (const p of list) c.out(`${p.user.padEnd(8)} ${String(p.pid).padStart(7)}  0.0 ${p.mem.toFixed(1).padStart(4)} ${String(Math.round(p.rss * 2.1)).padStart(6)} ${String(p.rss).padStart(5)} ${p.tty.padEnd(8)} ${p.stat.padEnd(4)} ${at(p.start)}   0:00 ${p.cmd}\n`);
  }
  return list.length || (!pids.length && !filtered) ? 0 : 1;
  function cell(k: string, v: string, i: number) {
    const w = Math.max(WIDTH[k] ?? 0, FIELD[k][0].length);
    return FIELD[k][2] ? v.padStart(w) : i === cols.length - 1 ? v : v.padEnd(w);
  }
};
function upLine(c: Ctx) {
  const m = Math.floor(uptime(c) / 60);
  return ` ${formatDate(new Date(c.m.now()), "%H:%M:%S")} up ${m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}` : `${m} min`},  1 user,  load average: 0.08, 0.05, 0.01`;
}
sys.uptime = (c, args) => {
  const m = Math.floor(uptime(c) / 60);
  c.out(args[0] === "-p" ? `up ${m >= 60 ? `${Math.floor(m / 60)} hour${m >= 120 ? "s" : ""}, ` : ""}${m % 60} minutes\n` : args[0] === "-s" ? `${formatDate(new Date(c.m.booted), "%F %T")}\n` : `${upLine(c)}\n`);
};
sys.top = function* (c, args): Gen<number> {
  const list = processes(c);
  const screen = `top -${upLine(c)}
Tasks: ${list.length} total,   1 running, ${list.length - 1} sleeping,   0 stopped,   0 zombie
%Cpu(s):  1.3 us,  0.7 sy,  0.0 ni, 97.8 id,  0.2 wa,  0.0 hi,  0.0 si,  0.0 st
MiB Mem :   3915.7 total,    842.1 free,   1386.4 used,   1687.2 buff/cache
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   2284.6 avail Mem

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
${[...list]
  .sort((a, b) => b.mem - a.mem)
  .map((p) => `${String(p.pid).padStart(7)} ${p.user.padEnd(8)}  20   0 ${String(Math.round(p.rss * 2.1)).padStart(7)} ${String(p.rss).padStart(6)} ${String(Math.round(p.rss * 0.7)).padStart(6)} ${p.stat[0]}   ${p.comm === "gnome-shell" ? "1.3" : "0.0"}   ${p.mem.toFixed(1)}   0:00.${String(p.pid % 100).padStart(2, "0")} ${p.comm}`)
  .join("\n")}
`;
  if (args.some((a) => a.includes("b")) || !c.tty) c.out(screen);
  else yield { t: "page", name: "top", text: screen };
  return 0;
};
const byName = (c: Ctx, name: string) => c.m.jobs.filter((j) => (j.state === "Running" || j.state === "Stopped") && j.text.split(" ")[0].includes(name));
sys.pgrep = (c, args) => {
  c.m.settle();
  const l = args.includes("-l");
  const name = args.find((a) => !a.startsWith("-")) ?? "";
  const list = processes(c).filter((p) => p.comm.includes(name));
  for (const p of list) c.out(`${p.pid}${l ? ` ${p.comm}` : ""}\n`);
  return list.length ? 0 : 1;
};
sys.pkill = sys.killall = (c, args) => {
  c.m.settle();
  const name = args.find((a) => !a.startsWith("-")) ?? "";
  const list = byName(c, name);
  for (const j of list) {
    j.state = args.includes("-9") ? "Killed" : "Terminated";
    j.status = 143;
  }
  if (!list.length && c.name === "killall") {
    c.err(`${name}: no process found\n`);
    return 1;
  }
  return list.length ? 0 : 1;
};
sys.nohup = sys.nice = function* (c, args): Gen<number> {
  if (args[0] === "-n") args = args.slice(2);
  return args.length ? yield* c.sh.invoke(args, c.fds, true) : c.fail("missing operand", 125);
};
sys.time = function* (c, args): Gen<number> {
  return yield* c.sh.invoke(args, c.fds);
};
sys.timeout = function* (c, args): Gen<number> {
  return yield* c.sh.invoke(args.slice(1), c.fds, true);
};
sys.sleep = function* (c, args): Gen<number> {
  if (!args.length) {
    c.err("sleep: missing operand\nTry 'sleep --help' for more information.\n");
    return 1;
  }
  let total = 0;
  for (const a of args) {
    const s = seconds(a);
    if (Number.isNaN(s)) {
      c.err(`sleep: invalid time interval ${q(a)}\nTry 'sleep --help' for more information.\n`);
      return 1;
    }
    total += s;
  }
  yield { t: "sleep", ms: total * 1000 };
  return 0;
};

/* The machine */

sys.hostname = (c) => c.out(`${c.m.host}\n`);
sys.uname = (c, args) => {
  const o = getopt(args, "asnrvmpio", { all: "a", "kernel-name": "s", nodename: "n", "kernel-release": "r", machine: "m", "operating-system": "o" });
  const v: Record<string, string> = { s: "Linux", n: c.m.host, r: "6.8.0-45-generic", v: "#45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2024", m: "x86_64", p: "x86_64", i: "x86_64", o: "GNU/Linux" };
  c.out(`${(o.on.has("a") ? "snrvmpio" : [..."snrvmpio"].filter((k) => o.on.has(k)).join("") || "s").split("").map((k) => v[k]).join(" ")}\n`);
};
sys.arch = (c) => c.out("x86_64\n");
sys.nproc = (c) => c.out("2\n");
sys.lscpu = (c) => c.out("Architecture:             x86_64\n  CPU op-mode(s):         32-bit, 64-bit\n  Byte Order:             Little Endian\nCPU(s):                   2\n  On-line CPU(s) list:    0,1\nVendor ID:                GenuineIntel\n  Model name:             Virtual CPU @ 2.40GHz\n    Thread(s) per core:   1\n    Core(s) per socket:   2\n    Socket(s):            1\n");
sys.date = (c, args) => {
  const o = getopt(args, "d:uIr:R", { "date:": "d", utc: "u", "iso-8601?": "I", "reference:": "r" });
  let t: number | null = c.m.now();
  if (o.val.d !== undefined) t = parseDate(o.val.d, t);
  if (o.val.r !== undefined) t = c.node(o.val.r).mtime;
  if (t === null) return c.fail(`invalid date ${q(o.val.d)}`);
  const d = new Date(t);
  if (o.on.has("u")) d.setTime(t + d.getTimezoneOffset() * 60_000);
  const f = o.rest[0];
  if (f !== undefined && !f.startsWith("+")) return c.fail(`invalid date ${q(f)}`);
  if (o.rest.length > 1) {
    c.err(`date: extra operand ${q(o.rest[1])}\nTry 'date --help' for more information.\n`);
    return 1;
  }
  const s = formatDate(d, f ? f.slice(1) : o.on.has("I") ? "%F" : "%a %b %e %r %Z %Y");
  c.out(`${o.on.has("u") ? s.replace(/\bEES?T\b/, "UTC") : s}\n`);
};
sys.cal = (c) => {
  const d = new Date(c.m.now());
  const title = formatDate(d, "%B %Y");
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const cells = [...Array<string>(first).fill("  "), ...Array.from({ length: days }, (_, i) => String(i + 1).padStart(2))];
  let s = `${" ".repeat(Math.max(0, Math.floor((20 - title.length) / 2)))}${title}\nSu Mo Tu We Th Fr Sa\n`;
  for (let i = 0; i < cells.length; i += 7) s += `${cells.slice(i, i + 7).join(" ")}\n`;
  c.out(s);
};
sys.free = (c, args) => {
  const kib = [4_009_676, 1_419_672, 862_312, 38_904, 1_727_692, 2_339_432];
  const swap = [2_097_148, 0, 2_097_148];
  const f = (n: number) => (args.some((a) => a.includes("h")) ? `${human(n * 1024)}${n ? "i" : "B"}`.replace(/^0B$/, "0B") : args.some((a) => a.includes("m")) ? String(Math.floor(n / 1024)) : String(n));
  c.out(`${" ".repeat(15)}${["total", "used", "free", "shared", "buff/cache", "available"].map((h, i) => h.padStart(i ? 12 : 5)).join("")}\n`);
  c.out(`Mem:    ${kib.map((n) => f(n).padStart(12)).join("")}\nSwap:   ${swap.map((n) => f(n).padStart(12)).join("")}\n`);
};
sys.df = (c, args) => {
  const o = getopt(args, "hTik", { "human-readable": "h", "print-type": "T" });
  const all: [string, string, number, number, string][] = [
    ["tmpfs", "tmpfs", 400_968, 1_616, "/run"],
    ["/dev/sda2", "ext4", 25_106_692, 11_348_120, "/"],
    ["tmpfs", "tmpfs", 2_004_836, 0, "/dev/shm"],
    ["tmpfs", "tmpfs", 5_120, 8, "/run/lock"],
    ["/dev/sda1", "vfat", 1_098_628, 6_284, "/boot/efi"],
  ];
  let list = all;
  if (o.rest.length) {
    for (const p of o.rest) try { c.node(p); } catch (e) { return c.fail(`${p}: ${why(e)}`); }
    list = o.rest.map((p) => (/^\/run(\/|$)/.test(p) ? all[0] : /^\/boot\/efi/.test(p) ? all[4] : all[1]));
  }
  const h = o.on.has("h");
  const T = o.on.has("T");
  const rows = list.map(([d, t, size, used, at]) => {
    const avail = Math.floor((size - used) * (at === "/" ? 0.91 : 1));
    const n = (x: number) => (h ? human(x * 1024) : String(x));
    return [d, ...(T ? [t] : []), n(size), n(used), n(avail), `${Math.ceil((used / (used + avail)) * 100)}%`, at];
  });
  rows.unshift(["Filesystem", ...(T ? ["Type"] : []), h ? "Size" : "1K-blocks", "Used", h ? "Avail" : "Available", "Use%", "Mounted on"]);
  const w = rows[0].map((_, i) => Math.max(...rows.map((r) => r[i].length)));
  const left = T ? 2 : 1;
  for (const r of rows) c.out(`${r.map((x, i) => (i === r.length - 1 ? x : i < left ? x.padEnd(i ? w[i] : Math.max(14, w[i])) : x.padStart(Math.max(w[i], h && i < r.length - 2 ? 5 : 0)))).join(" ")}\n`);
};
sys.lsblk = (c, args) => {
  const f = args.includes("-f");
  c.out(
    f
      ? "NAME   FSTYPE  LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS\nsda\n├─sda1 vfat          2C1A-9B7E                                 1G     1% /boot/efi\n└─sda2 ext4          7d1f0c52-3c8e-4d5b-9b1a-6f0e2a8c4d11   11.9G    45% /\nsr0\n"
      : "NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0   25G  0 disk\n├─sda1   8:1    0    1G  0 part /boot/efi\n└─sda2   8:2    0   24G  0 part /\nsr0     11:0    1 1024M  0 rom\n",
  );
};
sys.mount = (c, args) => {
  if (args.length) return c.err(`mount: ${args[args.length - 1]}: must be superuser to use mount.\n       dmesg(1) may have more information after failed mount system call.\n`), 32;
  c.out("sysfs on /sys type sysfs (rw,nosuid,nodev,noexec,relatime)\nproc on /proc type proc (rw,nosuid,nodev,noexec,relatime)\nudev on /dev type devtmpfs (rw,nosuid,relatime,size=1960044k,nr_inodes=490011,mode=755,inode64)\n/dev/sda2 on / type ext4 (rw,relatime)\n/dev/sda1 on /boot/efi type vfat (rw,relatime,fmask=0077,dmask=0077)\ntmpfs on /run type tmpfs (rw,nosuid,nodev,noexec,relatime,size=400968k,mode=755,inode64)\n");
};
sys.findmnt = (c) => c.out("TARGET        SOURCE    FSTYPE OPTIONS\n/             /dev/sda2 ext4   rw,relatime\n├─/boot/efi   /dev/sda1 vfat   rw,relatime\n├─/proc       proc      proc   rw,nosuid,nodev,noexec,relatime\n├─/sys        sysfs     sysfs  rw,nosuid,nodev,noexec,relatime\n└─/run        tmpfs     tmpfs  rw,nosuid,nodev,noexec,relatime\n");
sys.tty = (c) => c.out(c.fds[0].tty ? "/dev/pts/0\n" : "not a tty\n");

/* Help and screens */

sys.which = (c, args) => {
  const o = getopt(args, "as");
  let s = 0;
  for (const a of o.rest) {
    const p = a.includes("/") ? a : c.sh.which(a);
    if (p) c.out(`${p}\n${o.on.has("a") && p.startsWith("/usr/bin/") ? `${p.slice(4)}\n` : ""}`);
    else s = 1;
  }
  return s;
};
sys.whereis = (c, args) => {
  for (const a of args) {
    const p = c.sh.which(a);
    c.out(`${a}:${p ? ` ${p} /usr/share/man/man1/${a}.1.gz` : ""}\n`);
  }
};
sys.man = function* (c, args): Gen<number> {
  if (args[0] === "-k") {
    c.out(`Search the command reference of this course for "${args[1] ?? ""}".\n`);
    return 0;
  }
  const names = args.filter((a) => !/^(-.*|[1-9])$/.test(a));
  if (!names.length) {
    c.err("What manual page do you want?\nFor example, try 'man man'.\n");
    return 1;
  }
  const t = c.m.manual(names[0]);
  if (!t) {
    c.err(`No manual entry for ${names[0]}\n`);
    return 16;
  }
  if (c.tty) yield { t: "page", name: `Manual page ${names[0]}(1)`, text: t };
  else c.out(t);
  return 0;
};
sys.whatis = (c, args) => {
  let s = 0;
  for (const a of args) {
    const t = c.m.manual(a)?.match(/NAME\n\s+(.*)/)?.[1];
    if (t) c.out(`${a} (1)${" ".repeat(Math.max(1, 17 - a.length))}- ${t.replace(/^.*? - /, "")}\n`);
    else {
      c.err(`${a}: nothing appropriate.\n`);
      s = 16;
    }
  }
  return s;
};
sys.clear = function* (): Gen<number> {
  yield { t: "clear" };
  return 0;
};
sys.reset = sys.clear;
const editor: Program = function* (c, args): Gen<number> {
  const app = c.name === "nano" || c.name === "pico" ? "nano" : "vim";
  const name = args.find((a) => !/^[-+]./.test(a)) ?? "";
  if (!c.tty) {
    c.err(app === "nano" ? "Error opening terminal: unknown.\n" : "Vim: Warning: Output is not to a terminal\n");
    return 1;
  }
  let body = "";
  let isNew = true;
  if (name) {
    const n = c.fs.peek(name, c.sh.cwd, c.cred);
    if (n) {
      if (n.type === "dir") {
        c.err(app === "nano" ? `"${name}" is a directory\n` : `"${name}" is a directory: vim cannot edit it here\n`);
        return 1;
      }
      if (!c.fs.can(n, "r", c.cred)) {
        c.err(`${app === "nano" ? "Error reading " : ""}${name}: Permission denied\n`);
        return 1;
      }
      body = c.fs.read(n, c.cred);
      isNew = false;
    }
  }
  yield {
    t: "edit",
    app,
    name,
    text: body,
    isNew,
    save: (t, as) => {
      try {
        const f = as || name;
        if (!f) return "No file name";
        c.fs.write(c.fs.openWrite(f, c.sh.cwd, c.cred, c.sh.umask), t);
        return null;
      } catch (e) {
        return why(e);
      }
    },
  };
  return 0;
};
sys.nano = sys.vim = sys.vi = editor;

/* Shells and the environment */

const bash: Program = function* (c, args): Gen<number> {
  const opts: Partial<typeof c.sh.opts> = {};
  let i = 0;
  let cmd: string | null = null;
  for (; i < args.length && /^[-+]./.test(args[i]); i++) {
    if (args[i] === "--version") {
      c.out("GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)\n");
      return 0;
    }
    if (args[i] === "--") {
      i++;
      break;
    }
    for (const f of args[i].slice(1)) {
      if (f === "c") cmd = "";
      else if (f === "n" || f === "x" || f === "e" || f === "u") opts[f] = true;
      else if (f === "o") {
        if (args[i + 1] === "pipefail") opts.pipefail = true;
        i++;
      } else if (!"lisv".includes(f)) {
        c.err(`${c.name}: -${f}: invalid option\n`);
        return 2;
      }
    }
  }
  if (cmd !== null) {
    if (args[i] === undefined) return c.fail("-c: option requires an argument", 2);
    return yield* c.sh.script(args[i + 1] ?? c.name, args[i], args.slice(i + 2), c.fds, opts);
  }
  const file = args[i];
  if (file === undefined) {
    if (!c.fds[0].tty) return yield* c.sh.script(c.name, yield* c.stdin(), [], c.fds, opts);
    const s = c.sh.child("bash", [], c.fds);
    s.interactive = true;
    for (;;) {
      c.out(`${prompt(s.m, s.cwd, s.cred)}`);
      const l = yield* c.line();
      if (l === null || /^\s*exit\b/.test(l)) break;
      yield* s.run(l);
    }
    c.out("exit\n");
    return s.status;
  }
  try {
    const path = c.fs.peek(file, c.sh.cwd, c.cred) || file.includes("/") ? file : (c.sh.which(file) ?? file);
    const n = c.node(path);
    if (n.type === "dir") return c.err(`${file}: ${file}: Is a directory\n`), 126;
    if (n.exe) return c.err(`${path}: ${path}: cannot execute binary file\n`), 126;
    return yield* c.sh.script(file, c.fs.read(n, c.cred), args.slice(i + 1), c.fds, opts);
  } catch (e) {
    if (!(e instanceof FsError)) throw e;
    c.err(`${c.name}: ${file}: ${e.message}\n`);
    return e.code === "ENOENT" ? 127 : 126;
  }
};
sys.bash = sys.sh = sys.dash = bash;

/** student@ubuntu:~$ */
export function prompt(m: Machine, cwd: string, cred: Cred): string {
  const u = m.user(cred.uid);
  const home = u?.home ?? "/";
  const dir = cwd === home || cwd.startsWith(`${home}/`) ? `~${cwd.slice(home.length)}` : cwd;
  return `${u?.name}@${m.host}:${dir}${cred.uid === 0 ? "#" : "$"} `;
}

const exported = (c: Ctx) => [...c.sh.vars].filter(([, v]) => v.exported && !v.items).map(([k, v]) => `${k}=${v.v}`);
sys.env = function* (c, args): Gen<number> {
  let i = 0;
  if (args[0] === "-i") {
    // The search path stays known to find the program, but the program does not see it.
    for (const [k, v] of c.sh.vars) {
      if (k === "PATH") v.exported = false;
      else if (v.exported) c.sh.vars.delete(k);
    }
    i++;
  }
  while (/^\w+=/.test(args[i] ?? "")) {
    const [k, v] = args[i++].split(/=(.*)/s);
    c.sh.set(k, v);
    c.sh.vars.get(k)!.exported = true;
  }
  if (i < args.length) {
    if (!c.sh.which(args[i]) && !args[i].includes("/")) return c.fail(`${q(args[i])}: No such file or directory`, 127);
    return yield* c.sh.invoke(args.slice(i), c.fds, true);
  }
  c.out(`${exported(c).join("\n")}\n`);
  return 0;
};
sys.printenv = (c, args) => {
  if (!args.length) return c.out(`${exported(c).join("\n")}\n`);
  let s = 0;
  for (const a of args) {
    const v = c.sh.vars.get(a);
    if (v?.exported) c.out(`${v.v}\n`);
    else s = 1;
  }
  return s;
};
/** Programs that also exist inside Bash: `which echo`, `/bin/echo`, `sudo kill`. */
for (const n of ["echo", "printf", "test", "[", "pwd", "true", "false", "kill"]) sys[n] = BUILTINS.get(n)!;

export const PROGRAMS: Record<string, Program> = { ...files, ...text, ...sys, sed, awk, mawk: awk };

/* The initial system */

export function setup(m: Machine) {
  const { fs } = m;
  const root: Cred = { uid: 0, gid: 0, groups: [0] };
  m.users = [
    { name: "root", uid: 0, gid: 0, groups: [0], home: "/root" },
    { name: "student", uid: 1000, gid: 1000, groups: [1000, 27], home: "/home/student" },
    { name: "sara", uid: 1001, gid: 1001, groups: [1001, 1100], home: "/home/sara" },
    { name: "omar", uid: 1002, gid: 1002, groups: [1002, 1100], home: "/home/omar" },
  ];
  m.groups = new Map([["root", 0], ["daemon", 1], ["adm", 4], ["shadow", 42], ["sudo", 27], ["users", 100], ["student", 1000], ["sara", 1001], ["omar", 1002], ["developers", 1100], ["nogroup", 65534]]);
  for (const [n, p] of Object.entries(PROGRAMS)) m.programs.set(n, p);
  // Files of the system are older than the student's session.
  const t = m.now();
  const old = new Date(new Date(t).getFullYear(), new Date(t).getMonth() - 2, 14, 9, 12).getTime();
  const real = fs.now;
  fs.now = () => old;
  const dir = (p: string, mode = 0o755, c = root) => fs.mkdir(p, "/", c, 0, mode);
  const file = (p: string, body: string, mode = 0o644, c = root) => {
    const n = fs.openWrite(p, "/", root, 0);
    fs.write(n, body);
    n.mode = mode;
    n.uid = c.uid;
    n.gid = c.gid;
    return n;
  };
  const gen = (p: string, f: () => string) => {
    const n = file(p, "", 0o444);
    n.gen = f;
  };
  const link = (p: string, target: string) => {
    const f = fs.find(p, "/", root, false);
    const l = fs.make("link", 0o777, root);
    l.target = target;
    fs.link(f.parent, f.name, l, root);
  };
  fs.root.mtime = old;
  for (const d of ["boot", "boot/efi", "dev", "etc", "home", "media", "mnt", "opt", "proc", "run", "srv", "sys", "tmp", "usr", "usr/bin", "usr/sbin", "usr/lib", "usr/share", "usr/local", "usr/local/bin", "var", "var/log", "var/tmp", "etc/apt", "etc/ssh"]) dir(`/${d}`);
  dir("/root", 0o700);
  for (const [n, to] of [["bin", "usr/bin"], ["sbin", "usr/sbin"], ["lib", "usr/lib"]]) link(`/${n}`, to);
  for (const p of ["/tmp", "/var/tmp"]) fs.get(p, "/", root).mode = 0o1777;
  for (const n of Object.keys(PROGRAMS)) file(`/usr/bin/${n}`, "", 0o755).exe = n;
  const sudo = fs.get("/usr/bin/sudo", "/", root);
  sudo.mode = 0o4755;
  fs.get("/usr/bin/passwd", "/", root).mode = 0o4755;
  file("/etc/passwd", `root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nnobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin\nstudent:x:1000:1000:Student:/home/student:/bin/bash\nsara:x:1001:1001:Sara:/home/sara:/bin/bash\nomar:x:1002:1002:Omar:/home/omar:/bin/bash\n`);
  file("/etc/group", "root:x:0:\ndaemon:x:1:\nadm:x:4:\nsudo:x:27:student\nshadow:x:42:\nusers:x:100:\nstudent:x:1000:\nsara:x:1001:\nomar:x:1002:\ndevelopers:x:1100:sara,omar\nnogroup:x:65534:\n");
  const shadow = file("/etc/shadow", "root:*:20000:0:99999:7:::\nstudent:*:20000:0:99999:7:::\nsara:*:20000:0:99999:7:::\nomar:*:20000:0:99999:7:::\n", 0o640);
  shadow.gid = 42;
  file("/etc/hostname", `${m.host}\n`);
  file("/etc/hosts", `127.0.0.1 localhost\n127.0.1.1 ${m.host}\n`);
  file("/etc/shells", "# /etc/shells: valid login shells\n/bin/sh\n/usr/bin/sh\n/bin/bash\n/usr/bin/bash\n/bin/dash\n/usr/bin/dash\n");
  file("/etc/os-release", 'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04.1 LTS (Noble Numbat)"\nVERSION_CODENAME=noble\nID=ubuntu\nID_LIKE=debian\nHOME_URL="https://www.ubuntu.com/"\nUBUNTU_CODENAME=noble\n');
  file("/etc/fstab", "# <file system> <mount point>   <type>  <options>       <dump>  <pass>\n/dev/sda2       /               ext4    defaults        0       1\n/dev/sda1       /boot/efi       vfat    umask=0077      0       1\n");
  file("/etc/bash.bashrc", "# System-wide .bashrc file for interactive bash(1) shells.\n");
  file("/etc/profile", "# /etc/profile: system-wide .profile file for the Bourne shell (sh(1))\n");
  file("/etc/ssh/sshd_config", "# This is the sshd server system-wide configuration file.\nPort 22\nPermitRootLogin prohibit-password\nPasswordAuthentication yes\n");
  file("/var/log/syslog", "kernel: Linux version 6.8.0-45-generic\nsystemd[1]: Started cron.service - Regular background program processing daemon.\n", 0o640).gid = 4;
  gen("/proc/uptime", () => `${((m.now() - m.booted) / 1000).toFixed(2)} ${((m.now() - m.booted) / 540).toFixed(2)}\n`);
  gen("/proc/version", () => "Linux version 6.8.0-45-generic (buildd@lcy02-amd64-115) (x86_64-linux-gnu-gcc-13) #45-Ubuntu SMP PREEMPT_DYNAMIC\n");
  gen("/proc/meminfo", () => "MemTotal:        4009676 kB\nMemFree:          862312 kB\nMemAvailable:    2339432 kB\nBuffers:           68124 kB\nCached:          1583508 kB\nSwapTotal:       2097148 kB\nSwapFree:        2097148 kB\n");
  gen("/proc/cpuinfo", () => [0, 1].map((n) => `processor\t: ${n}\nvendor_id\t: GenuineIntel\nmodel name\t: Virtual CPU @ 2.40GHz\ncpu MHz\t\t: 2400.000\ncache size\t: 8192 KB\ncpu cores\t: 2\n\n`).join(""));
  gen("/proc/mounts", () => "/dev/sda2 / ext4 rw,relatime 0 0\nproc /proc proc rw,nosuid,nodev,noexec,relatime 0 0\n/dev/sda1 /boot/efi vfat rw,relatime 0 0\n");
  const dev = (name: string) => {
    const n = fs.make("dev", 0o666, root);
    fs.link(fs.get("/dev", "/", root), name, n, root);
  };
  dev("null");
  for (const u of m.users.slice(1)) {
    const c: Cred = { uid: u.uid, gid: u.gid, groups: u.groups };
    const h = fs.mkdir(u.home, "/", root, 0, 0o750);
    h.uid = u.uid;
    h.gid = u.gid;
    file(`${u.home}/.bash_logout`, "# ~/.bash_logout: executed by bash(1) when login shell exits.\n", 0o644, c);
    file(`${u.home}/.bashrc`, BASHRC, 0o644, c);
    file(`${u.home}/.profile`, "# ~/.profile: executed by the command interpreter for login shells.\nif [ -n \"$BASH_VERSION\" ]; then\n    if [ -f \"$HOME/.bashrc\" ]; then\n        . \"$HOME/.bashrc\"\n    fi\nfi\n", 0o644, c);
    if (u.uid === 1000) for (const d of ["Desktop", "Documents", "Downloads", "Music", "Pictures", "Public", "Templates", "Videos"]) fs.mkdir(`${u.home}/${d}`, "/", c, 0, 0o755);
  }
  fs.now = real;

  const s = m.shell;
  s.cred = { uid: 1000, gid: 1000, groups: [1000, 27] };
  s.cwd = "/home/student";
  s.umask = 0o022;
  s.name = "bash";
  const env: Record<string, string> = { SHELL: "/bin/bash", PWD: "/home/student", LOGNAME: "student", HOME: "/home/student", LANG: "en_US.UTF-8", TERM: "xterm-256color", USER: "student", SHLVL: "1", PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" };
  for (const [k, v] of Object.entries(env)) s.vars.set(k, { v, exported: true });
}

const BASHRC = `# ~/.bashrc: executed by bash(1) for non-login shells.

# enable color support of ls and grep
alias ls='ls --color=auto'
alias grep='grep --color=auto'

# some more ls aliases
alias ll='ls -alF'
alias la='ls -A'
alias l='ls -CF'
`;
