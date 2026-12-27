// Shared helpers for the GNU-style programs.
import type { Ctx, Gen } from "./shell";
import { FsError } from "./vfs";

export interface Opts {
  on: Set<string>;
  val: Record<string, string>;
  all: Record<string, string[]>;
  /** Options in the order they were given. */
  list: [string, string][];
  rest: string[];
}

/** Prints the GNU message for a bad option. Thrown so programs can stay short. */
export class UsageErr extends Error {
  constructor(
    message: string,
    public code: number,
    public usage?: string,
  ) {
    super(message);
  }
}

/**
 * GNU option parsing: "-la", "-n5", "-n 5", "--lines=5", options after names.
 * `spec` is like "al" with ":" after options that take a value.
 */
export function getopt(args: string[], spec: string, long: Record<string, string> = {}, o: { code?: number; ordered?: boolean } = {}): Opts {
  const out: Opts = { on: new Set(), val: {}, all: {}, list: [], rest: [] };
  const add = (k: string, v = "") => {
    out.on.add(k);
    out.val[k] = v;
    (out.all[k] ??= []).push(v);
    out.list.push([k, v]);
  };
  const code = o.code ?? 1;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--") {
      out.rest.push(...args.slice(i + 1));
      break;
    }
    if (a.startsWith("--")) {
      const [name, v] = a.slice(2).split(/=(.*)/s);
      const hits = Object.keys(long).filter((k) => k.replace(/[?:]$/, "") === name);
      const near = hits.length ? hits : Object.keys(long).filter((k) => k.startsWith(name));
      if (near.length !== 1 && new Set(near.map((k) => long[k])).size !== 1) throw new UsageErr(`unrecognized option '--${name}'`, code);
      const key = near[0];
      if (key.endsWith(":")) {
        const value = v ?? args[++i];
        if (value === undefined) throw new UsageErr(`option '--${key.slice(0, -1)}' requires an argument`, code);
        add(long[key], value);
      } else add(long[key], v ?? "");
      continue;
    }
    if (/^-./.test(a)) {
      for (let k = 1; k < a.length; k++) {
        const at = spec.indexOf(a[k]);
        if (at < 0 || a[k] === ":") throw new UsageErr(`invalid option -- '${a[k]}'`, code);
        if (spec[at + 1] === ":") {
          const v = a.slice(k + 1) || args[++i];
          if (v === undefined) throw new UsageErr(`option requires an argument -- '${a[k]}'`, code);
          add(a[k], v);
          break;
        }
        add(a[k]);
      }
      continue;
    }
    out.rest.push(a);
    if (o.ordered) {
      out.rest.push(...args.slice(i + 1));
      break;
    }
  }
  return out;
}

/** GNU quotes file names with '…' and other values with ‘…’. */
export const q = (s: string) => `'${s}'`;
export const uq = (s: string) => `‘${s}’`;
export const why = (e: unknown): string => {
  if (e instanceof FsError) return e.message;
  throw e;
};

/** Text to lines, without a phantom last line. */
export const lines = (s: string): string[] => (s === "" ? [] : s.replace(/\n$/, "").split("\n"));
export const join = (l: string[]): string => (l.length ? `${l.join("\n")}\n` : "");

/** Reads every named file (or standard input) and reports the ones that fail. */
export function* inputs(c: Ctx, names: string[]): Gen<{ list: { name: string; text: string }[]; status: number }> {
  const list: { name: string; text: string }[] = [];
  let status = 0;
  for (const name of names.length ? names : ["-"])
    try {
      list.push({ name, text: yield* c.read(name) });
    } catch (e) {
      status = c.fail(`${name}: ${why(e)}`);
    }
  return { list, status };
}

export const human = (n: number): string => {
  if (n < 1024) return String(n);
  let u = -1;
  let x = n;
  while (x >= 1024 && u < 4) {
    x /= 1024;
    u++;
  }
  const r = x < 10 ? Math.ceil(x * 10) / 10 : Math.ceil(x);
  return `${x < 10 && r < 10 ? r.toFixed(1) : Math.round(r)}${"KMGTP"[u]}`;
};

/** Real commands that this practice terminal does not have. */
const MISSING = new Set(
  "useradd adduser usermod userdel deluser groupadd addgroup groupdel gpasswd ssh scp sftp ssh-keygen ssh-copy-id rsync tar gzip gunzip zip unzip bzip2 xz apt apt-get dpkg snap yum dnf systemctl service journalctl crontab at ping curl wget ip ifconfig netstat ss dig nslookup traceroute python python3 perl gcc g++ make java node git emacs gedit tmux screen lsblk fdisk mount umount fsck dd dmesg lsof strace reboot shutdown poweroff vmstat iostat ufw iptables docker".split(" "),
);
export const notHere = (name: string): string => (MISSING.has(name) ? `(${name} is a real Linux command, but this practice terminal does not have it. Try it on your own Ubuntu.)\n` : "");
