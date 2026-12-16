// Типы контента энциклопедии. Схема frontmatter описана в docs/CONTENT_GUIDE.md.

export type ArticleStatus = "verified" | "partial" | "draft";
export type StyleTag = "shotokan" | "kyokushin" | "general";

export interface Source {
  title: string;
  author?: string;
  year?: number | string;
  publisher?: string;
  url?: string;
  accessed?: string;
  pages?: string;
  note?: string;
}

export interface InfoboxRow {
  label: string;
  value: string | number;
}

export interface ArticleImage {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
  license: string;
  sourceUrl: string;
}

export interface Frontmatter {
  title: string;
  titleJa?: string;
  kana?: string;
  romaji?: string;
  translation?: string;
  summary: string;
  style?: StyleTag[];
  aliases?: string[];
  infobox?: InfoboxRow[];
  related?: string[];
  sources?: Source[];
  updated: string;
  status: ArticleStatus;
  order?: number;
  // ката
  kataStyle?: "shotokan" | "kyokushin" | "both";
  movements?: string;
  level?: string;
  rank?: string;
  family?: string;
  // мастера
  born?: string;
  died?: string;
  birthplace?: string;
  nameJa?: string;
  // организации
  founded?: string | number;
  founder?: string;
  website?: string;
  // книги
  author?: string;
  year?: string | number;
  language?: string;
  bookType?: string;
  image?: ArticleImage;
}

/** Метаданные статьи без тела — то, что нужно для списков, поиска, реестра. */
export interface ArticleMeta extends Frontmatter {
  section: string;
  slug: string;
  /** URL без завершающего слэша: /kata/heian-shodan */
  href: string;
}

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface Article extends ArticleMeta {
  body: string;
}

export interface SectionIntro {
  title?: string;
  summary?: string;
  body: string;
  /** Полный frontmatter _index.mdx (источники, связанные статьи, дата), если он корректен. */
  meta?: Frontmatter;
}

export interface SectionInfo {
  id: string;
  title: string;
  titleJa?: string;
  description: string;
  icon: string;
  order: number;
  /** content — обычный раздел из content/<id>; special — отдельная страница (timeline, sources). */
  kind: "content" | "special";
  href: string;
}

export interface TermSource {
  title: string;
  author?: string;
  year?: number | string;
  url?: string;
}

export interface Term {
  id: string;
  kanji: string;
  kana?: string;
  romaji: string;
  ru: string;
  literal: string;
  meaning: string;
  category: string;
  /** Ключ категории (имя JSON-файла), используется в URL /terminology/category/<key>. */
  categoryKey: string;
  context?: string;
  related?: string[];
  links?: string[];
  sources?: TermSource[];
}

export type Certainty = "fact" | "legend" | "disputed";

export interface TimelineEvent {
  year: number;
  date?: string;
  title: string;
  text: string;
  certainty: Certainty;
  link?: string;
  sources: Source[];
}
