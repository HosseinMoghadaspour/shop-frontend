import { icons, type LucideIcon } from "lucide-react";

export function getCategoryIcon(iconName: string | null): LucideIcon {
  if (!iconName) return icons.Package;

  const normalizedName = iconName
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[-_\s]/g, "")
    .toLowerCase();

  const entry = Object.entries(icons).find(
    ([name]) => name.toLowerCase() === normalizedName,
  );

  return (entry?.[1] as LucideIcon | undefined) ?? icons.Package;
}
