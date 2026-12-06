import { ArrowLeftRight, FileSearch, HelpCircle, Inbox, LayoutDashboard, MapPin, Newspaper, Settings, SplitSquareHorizontal, Wrench, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; badge?: boolean };
export type NavGroup = { label: string; items: NavItem[] };

/** Eine Quelle für Seitenleiste und Seitenkopf („Inhalte / Leistungen“). */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "",
    items: [
      { href: "/admin", label: "Übersicht", icon: LayoutDashboard },
      { href: "/admin/anfragen", label: "Anfragen", icon: Inbox, badge: true },
    ],
  },
  {
    label: "Inhalte",
    items: [
      { href: "/admin/leistungen", label: "Leistungen", icon: Wrench },
      { href: "/admin/blog", label: "Blog", icon: Newspaper },
      { href: "/admin/vorher-nachher", label: "Vorher-Nachher", icon: SplitSquareHorizontal },
      { href: "/admin/standorte", label: "Standorte", icon: MapPin },
      { href: "/admin/faq", label: "FAQ", icon: HelpCircle },
    ],
  },
  {
    label: "SEO",
    items: [
      { href: "/admin/seiten", label: "Seiten & SEO", icon: FileSearch },
      { href: "/admin/weiterleitungen", label: "Weiterleitungen", icon: ArrowLeftRight },
    ],
  },
  { label: "System", items: [{ href: "/admin/einstellungen", label: "Einstellungen", icon: Settings }] },
];

export const isActive = (href: string, pathname: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

export function findNav(pathname: string) {
  for (const g of NAV_GROUPS) {
    const item = g.items.find((n) => isActive(n.href, pathname));
    if (item) return { group: g.label || "Admin", item };
  }
  return null;
}
