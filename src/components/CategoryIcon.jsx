import { UtensilsCrossed, Shirt, TreePine, HardHat, Box, Recycle, Wrench, Nut, GlassWater } from "lucide-react";

export const CATEGORY_ICONS = {
  food: UtensilsCrossed,
  fabric: Shirt,
  wood: TreePine,
  construction: HardHat,
  paperCardboard: Box,
  plastic: Recycle,
  metal: Wrench,
  organicShell: Nut,
  glass: GlassWater,
};

export default function CategoryIcon({ categoryKey, size = 16, className = "" }) {
  const Icon = CATEGORY_ICONS[categoryKey] || Box;
  return <Icon size={size} className={className} strokeWidth={2} />;
}
