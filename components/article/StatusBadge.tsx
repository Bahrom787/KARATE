import { CircleCheck, CircleDashed, CircleDot } from "lucide-react";
import type { ArticleStatus } from "@/types/content";
import { STATUS_HINT, STATUS_LABEL } from "@/lib/format";

const ICON = { verified: CircleCheck, partial: CircleDot, draft: CircleDashed } as const;

export function StatusBadge({ status }: { status: ArticleStatus }) {
  const Icon = ICON[status];
  return (
    <span className={`tip badge badge-${status} cursor-help`} tabIndex={0} aria-describedby={`status-hint-${status}`}>
      <Icon aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
      {STATUS_LABEL[status]}
      <span role="tooltip" id={`status-hint-${status}`} className="tip-body font-normal">
        {STATUS_HINT[status]}
      </span>
    </span>
  );
}
