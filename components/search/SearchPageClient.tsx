"use client";

import { useSearchParams } from "next/navigation";
import { SearchPanel } from "./SearchPanel";

export function SearchPageClient() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  return <SearchPanel key={q} initialQuery={q} autoFocus syncUrl />;
}
