import type { ReactNode } from "react";
import { CircleAlert, Feather, Info, PenLine, TriangleAlert } from "lucide-react";

export type CalloutType = "info" | "legend" | "disputed" | "warning" | "todo";

const META: Record<CalloutType, { label: string; Icon: typeof Info }> = {
  info: { label: "Справка", Icon: Info },
  legend: { label: "Легенда", Icon: Feather },
  disputed: { label: "Спорные сведения", Icon: CircleAlert },
  warning: { label: "Внимание", Icon: TriangleAlert },
  todo: { label: "Требует проверки", Icon: PenLine },
};

export function Callout({ type = "info", title, children }: { type?: CalloutType; title?: string; children?: ReactNode }) {
  const t: CalloutType = type in META ? type : "info";
  const { label, Icon } = META[t];
  return (
    <aside className={`callout callout-${t} not-prose`} role="note" aria-label={title ?? label}>
      <div className="callout-head">
        <Icon aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        <span className="callout-label">{label}</span>
        {title ? <span className="callout-title">{title}</span> : null}
      </div>
      <div className="callout-body prose-callout">{children}</div>
    </aside>
  );
}
