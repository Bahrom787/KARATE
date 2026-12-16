// Таблица вариантов написания для поиска и чистая логика расширения запроса.
//
// Файл написан на «стираемом» TypeScript (только аннотации типов), поэтому его
// напрямую импортируют и Next.js, и тесты Node (`node --test`, type stripping).
//
// Как расширять: добавьте новую группу в SYNONYM_GROUPS. Первые элементы
// группы — самые «канонические» формы (как пишут в статьях), их ищем в первую
// очередь. Иероглифы тоже можно добавлять.

export interface SynonymGroup {
  id: string;
  variants: string[];
}

export const SYNONYM_GROUPS: SynonymGroup[] = [
  { id: "shotokan", variants: ["Сётокан", "Shotokan", "松濤館", "Шотокан", "Шётокан", "Сетокан", "Shōtōkan", "shoto-kan", "Шото-кан", "松涛館"] },
  { id: "kyokushin", variants: ["Кёкусинкай", "Kyokushinkai", "極真会", "Кёкусин", "Kyokushin", "極真", "Киокушинкай", "Киокушин", "Кекусинкай", "Киокусинкай", "Кекусин", "Кёкушин", "Kyokushinkaikan", "極真会館"] },
  { id: "funakoshi", variants: ["Фунакоси", "Funakoshi", "船越", "Фунакоши"] },
  { id: "gichin", variants: ["Гитин", "Gichin", "義珍", "Гичин"] },
  { id: "oyama", variants: ["Ояма", "Oyama", "大山", "Ōyama", "Оойама"] },
  { id: "masutatsu", variants: ["Масутацу", "Masutatsu", "倍達", "Масутатсу", "Мас Ояма"] },
  { id: "heian", variants: ["Хэйан", "Heian", "平安", "Хейан", "Пинан", "Pinan", "Пин-ан", "Хеян"] },
  { id: "karate", variants: ["каратэ", "karate", "空手", "карате", "каратэ-до", "karate-do", "空手道", "karatedo", "карате-до"] },
  { id: "kata", variants: ["ката", "kata", "型", "形"] },
  { id: "kumite", variants: ["кумитэ", "kumite", "組手", "кумите"] },
  { id: "kihon", variants: ["кихон", "kihon", "基本"] },
  { id: "bunkai", variants: ["бункай", "bunkai", "分解"] },
  { id: "dojo", variants: ["додзё", "dojo", "道場", "доджо", "додзе", "дойо"] },
  { id: "osu", variants: ["осу", "osu", "押忍", "ос", "оссу"] },
  { id: "sensei", variants: ["сэнсэй", "sensei", "先生", "сенсей"] },
  { id: "senpai", variants: ["сэмпай", "senpai", "先輩", "семпай", "sempai", "сенпай"] },
  { id: "tekki", variants: ["Тэкки", "Tekki", "鉄騎", "Текки", "Найханти", "Naihanchi", "Найфанчи"] },
  { id: "kanku", variants: ["Канку", "Kanku", "観空", "Кусянку", "Kushanku", "Kosokun", "Косокун"] },
  { id: "bassai", variants: ["Бассай", "Bassai", "抜塞", "Пассай", "Passai"] },
  { id: "enpi", variants: ["Эмпи", "Enpi", "燕飛", "Энпи", "Empi", "Wanshu", "Вансу"] },
  { id: "sanchin", variants: ["Сантин", "Sanchin", "三戦", "Санчин"] },
  { id: "tensho", variants: ["Тэнсё", "Tensho", "転掌", "Тенсё", "Тенсе"] },
  { id: "taikyoku", variants: ["Тайкёку", "Taikyoku", "太極", "Тайкеку", "Тайкиоку"] },
  { id: "nakayama", variants: ["Накаяма", "Nakayama", "中山"] },
  { id: "okinawa", variants: ["Окинава", "Okinawa", "沖縄"] },
  { id: "ryukyu", variants: ["Рюкю", "Ryukyu", "琉球", "Рюкю", "Ryūkyū"] },
  { id: "budo", variants: ["будо", "budo", "武道"] },
  { id: "bushido", variants: ["бусидо", "bushido", "武士道", "бушидо"] },
  { id: "dojokun", variants: ["додзё-кун", "dojo kun", "道場訓", "dojo-kun", "доджо кун"] },
  { id: "jka", variants: ["JKA", "Japan Karate Association", "日本空手協会", "ЯКА"] },
  { id: "wkf", variants: ["WKF", "World Karate Federation", "世界空手連盟", "ВКФ"] },
];

/** Нормализация только для сопоставления: регистр, ё/э → е, макроны, дефисы, пробелы. */
export function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/э/g, "е")
    .replace(/[āâ]/g, "a")
    .replace(/[ōô]/g, "o")
    .replace(/[ūû]/g, "u")
    .replace(/[ēê]/g, "e")
    .replace(/[īî]/g, "i")
    .replace(/[\s\-‐–—_'’.]+/g, "");
}

const CJK = /[぀-ヿ㐀-鿿豈-﫿]/;

/**
 * Насколько хорошо токен совпадает с вариантом: 0 — нет совпадения.
 * Точное совпадение важнее совпадения по началу слова, длинный вариант — короткого.
 */
function matchScore(token: string, variant: string, exactOnly: boolean): number {
  if (!variant) return 0;
  if (CJK.test(variant)) return token.includes(variant) ? 1000 + variant.length : 0;
  if (token === variant) return 1000 + variant.length;
  if (exactOnly) return 0;
  // Падежные окончания: «Сётокана», «Оямы» — совпадение по началу слова.
  if (variant.length >= 4 && token.startsWith(variant) && token.length - variant.length <= 3) return variant.length;
  // Кириллица на гласную: «Ояма» → «Оямы», «Ояме»; «Окинава» → «Окинаве».
  if (variant.length >= 4 && /[аяоеиыуь]$/.test(variant)) {
    const stem = variant.slice(0, -1);
    if (token.startsWith(stem) && token.length >= variant.length && token.length - stem.length <= 3) return stem.length - 0.5;
  }
  return 0;
}

export interface Expansion {
  /** Все запросы для Pagefind; первым всегда идёт исходный. */
  queries: string[];
  /** id групп синонимов, которые сработали. */
  groups: string[];
}

interface Hit {
  group: SynonymGroup;
  /** Индексы токенов исходного запроса, которые заменяются. */
  from: number;
  to: number;
}

/**
 * Расширяет поисковый запрос вариантами написания.
 * «Шотокан ката» → ["Шотокан ката", "Сётокан ката", "Shotokan ката", "松濤館 ката", …].
 */
export function expandQuery(query: string, maxQueries = 10, groups: SynonymGroup[] = SYNONYM_GROUPS): Expansion {
  const original = query.trim().replace(/\s+/g, " ");
  if (!original) return { queries: [], groups: [] };
  const tokens = original.split(" ");
  const norm = tokens.map(normalizeForMatch);
  const normalizedGroups = groups.map((g) => ({ group: g, forms: g.variants.map(normalizeForMatch) }));

  const hits: Hit[] = [];
  const used = new Set<number>();
  // Сначала биграммы («shoto kan», «dojo kun»), затем одиночные токены.
  for (const width of [2, 1]) {
    for (let i = 0; i + width <= tokens.length; i++) {
      if (used.has(i) || (width === 2 && used.has(i + 1))) continue;
      const joined = norm.slice(i, i + width).join("");
      let best: SynonymGroup | null = null;
      let bestScore = 0;
      for (const { group, forms } of normalizedGroups) {
        for (const f of forms) {
          const sc = matchScore(joined, f, width > 1);
          if (sc > bestScore) {
            bestScore = sc;
            best = group;
          }
        }
      }
      if (best) {
        hits.push({ group: best, from: i, to: i + width });
        for (let k = i; k < i + width; k++) used.add(k);
      }
    }
  }
  hits.sort((a, b) => a.from - b.from);

  const out: string[] = [original];
  const seen = new Set([original.toLowerCase()]);
  const push = (q: string) => {
    const key = q.toLowerCase();
    if (!seen.has(key) && out.length < maxQueries) {
      seen.add(key);
      out.push(q);
    }
  };
  const build = (replace: Map<Hit, string>) => {
    const parts: string[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const hit = hits.find((h) => h.from === i);
      if (hit && replace.has(hit)) {
        parts.push(replace.get(hit)!);
        i = hit.to - 1;
      } else parts.push(tokens[i]);
    }
    return parts.join(" ");
  };

  if (hits.length) {
    // Все совпавшие группы в канонической форме (1-й, 2-й, 3-й вариант).
    for (let v = 0; v < 3; v++) {
      const m = new Map<Hit, string>();
      for (const h of hits) m.set(h, h.group.variants[Math.min(v, h.group.variants.length - 1)]);
      push(build(m));
    }
    // Затем по очереди все варианты каждой группы.
    const maxLen = Math.max(...hits.map((h) => h.group.variants.length));
    for (let v = 3; v < maxLen; v++) {
      for (const h of hits) {
        if (v < h.group.variants.length) push(build(new Map([[h, h.group.variants[v]]])));
      }
    }
  }
  return { queries: out, groups: [...new Set(hits.map((h) => h.group.id))] };
}
