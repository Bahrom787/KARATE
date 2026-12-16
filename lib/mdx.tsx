import { evaluate } from "@mdx-js/mdx";
import type { EvaluateOptions } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import type { ReactElement } from "react";
import type { Source, TocItem } from "@/types/content";
import { createMdxComponents } from "@/components/mdx/mdx-components";

// Компиляция MDX при сборке. Оглавление собирается rehype-плагином после
// rehype-slug, поэтому id в оглавлении в точности совпадают с id заголовков
// (rehype-slug использует github-slugger).

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  // Не включаем в оглавление сноски <Ref /> и прочие MDX-элементы.
  if (node.type === "mdxJsxTextElement" || node.type === "mdxJsxFlowElement") return "";
  return (node.children ?? []).map(textOf).join("");
}

function rehypeCollectToc(toc: TocItem[]) {
  return () => (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3")) {
        const id = node.properties?.id;
        const text = textOf(node).trim();
        if (typeof id === "string" && text) toc.push({ id, text, depth: node.tagName === "h2" ? 2 : 3 });
        return;
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export interface CompiledMdx {
  content: ReactElement | null;
  toc: TocItem[];
  error?: string;
}

export async function compileMdx(source: string, sources: Source[] = []): Promise<CompiledMdx> {
  const toc: TocItem[] = [];
  try {
    const options = {
      ...(runtime as unknown as EvaluateOptions),
      remarkPlugins: [remarkGfm],
      rehypePlugins: [rehypeSlug, rehypeCollectToc(toc)],
      development: false,
    } as EvaluateOptions;
    const { default: MDXContent } = await evaluate(source, options);
    const components = createMdxComponents(sources);
    return { content: <MDXContent components={components} />, toc };
  } catch (e) {
    const msg = (e as Error).message.split("\n")[0];
    console.error(`[mdx] ошибка компиляции: ${msg}`);
    return { content: null, toc: [], error: msg };
  }
}
