import { useSearchParams } from "react-router-dom";
import { Binary, Flag, MapPin, Monitor, SquareStack } from "lucide-react";
import { FlagsSandbox, NumberConverter } from "../components/asm/tools";
import { AsmVisualView } from "../components/asm/visuals";
import { Tabs } from "../components/common/ui";

type Tab = "convert" | "flags" | "address" | "modes" | "pixels";

export default function AsmToolsPage() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) || "convert";
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Assembly Tools</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Small calculators to check your work on paper.</p>
      </header>
      <Tabs<Tab>
        tabs={[
          { id: "convert", label: "Number converter", icon: <Binary size={16} /> },
          { id: "flags", label: "Flags & registers", icon: <Flag size={16} /> },
          { id: "address", label: "Physical address", icon: <MapPin size={16} /> },
          { id: "modes", label: "Addressing modes", icon: <SquareStack size={16} /> },
          { id: "pixels", label: "Pixel address", icon: <Monitor size={16} /> },
        ]}
        active={tab}
        onChange={(t) => setParams(t === "convert" ? {} : { tab: t }, { replace: true })}
      />
      {tab === "convert" && <NumberConverter />}
      {tab === "flags" && <FlagsSandbox />}
      {tab === "address" && <AsmVisualView visual={{ kind: "segments" }} />}
      {tab === "modes" && <AsmVisualView visual={{ kind: "addressing" }} />}
      {tab === "pixels" && <AsmVisualView visual={{ kind: "pixels" }} />}
    </div>
  );
}
