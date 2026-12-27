// Interactive visuals of the UNIX Lab modules. Text and numbers come from the
// practice machine, so they are what a real terminal would show.
import type { UnixVisual } from "../../types/content";
import { ChmodVisual, UmaskVisual } from "./PermissionVisuals";
import { EditorTrainer } from "./EditorTrainer";
import { LayersVisual, LinksVisual, TreeVisual } from "./SystemVisuals";
import { PipelineVisual, ScriptVisual, StreamsVisual } from "./FlowVisuals";

export function UnixVisualView({ visual: v }: { visual: UnixVisual }) {
  switch (v.kind) {
    case "layers":
      return <LayersVisual />;
    case "tree":
      return <TreeVisual />;
    case "links":
      return <LinksVisual />;
    case "chmod":
      return (
        <div className="space-y-6">
          <ChmodVisual />
          <UmaskVisual />
        </div>
      );
    case "umask":
      return (
        <div className="space-y-6">
          <UmaskVisual />
          <ChmodVisual />
        </div>
      );
    case "vim":
      return <EditorTrainer />;
    case "streams":
      return <StreamsVisual />;
    case "pipeline":
      return <PipelineVisual setup={v.setup} examples={v.examples} />;
    case "script":
      return <ScriptVisual examples={v.examples} />;
  }
}
