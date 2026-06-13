import Link from "next/link";
import { Button } from "@/components/ui/button";

export interface QuickLinkItem {
  href: string;
  label: string;
}

interface QuickLinksProps {
  links: QuickLinkItem[];
  className?: string;
}

export function QuickLinks({ links, className }: QuickLinksProps) {
  if (links.length === 0) return null;

  return (
    <div className={className ?? "flex flex-wrap gap-2"}>
      {links.map((link) => (
        <Button key={link.href} asChild variant="secondary" size="sm">
          <Link href={link.href}>{link.label}</Link>
        </Button>
      ))}
    </div>
  );
}
