import {
  Archive,
  Award,
  BookOpen,
  Brush,
  Building2,
  Circle,
  Clock,
  Columns2,
  Film,
  Footprints,
  Hand,
  Landmark,
  Languages,
  Library,
  Map,
  PersonStanding,
  Scale,
  Split,
  Swords,
  User,
  Waves,
} from "lucide-react";

const ICONS = {
  landmark: Landmark,
  wave: Waves,
  circle: Circle,
  footprints: Footprints,
  split: Split,
  hand: Hand,
  swords: Swords,
  stance: PersonStanding,
  languages: Languages,
  user: User,
  belt: Award,
  brush: Brush,
  building: Building2,
  scale: Scale,
  archive: Archive,
  book: BookOpen,
  film: Film,
  columns: Columns2,
  map: Map,
  library: Library,
  clock: Clock,
} as const;

export function SectionIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? BookOpen;
  return <Icon aria-hidden="true" className={className} strokeWidth={1.5} />;
}
