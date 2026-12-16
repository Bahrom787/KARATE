import type { Certainty } from "@/types/content";

export const CERTAINTY_LABEL: Record<Certainty, string> = {
  fact: "Факт",
  legend: "Легенда",
  disputed: "Спорно",
};
const HINT: Record<Certainty, string> = {
  fact: "Подтверждено документами или несколькими независимыми источниками.",
  legend: "Предание: сообщается в литературе, но документально не подтверждено.",
  disputed: "Источники расходятся в датах или деталях.",
};

export function CertaintyBadge({ c }: { c: Certainty }) {
  return (
    <span className={`badge badge-${c}`} title={HINT[c]}>
      {CERTAINTY_LABEL[c]}
    </span>
  );
}
