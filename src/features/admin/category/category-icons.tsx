import {
  Apple,
  Baby,
  Bike,
  BookOpen,
  Cake,
  Carrot,
  Cherry,
  ClipboardList,
  Coffee,
  CookingPot,
  Cookie,
  CupSoda,
  Dumbbell,
  Fish,
  Flower2,
  Gift,
  Heart,
  House,
  Leaf,
  Milk,
  Monitor,
  Package,
  PawPrint,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sprout,
  Stethoscope,
  Trees,
  Utensils,
  Wheat,
  type LucideIcon,
} from "lucide-react";

export interface CategoryIconOption {
  name: string;
  label: string;
  icon: LucideIcon;
}

/**
 * Keep this list in sync with ALLOWED_CATEGORY_ICONS in the backend
 * (`src/modules/category/admin-category.controller.ts`).
 */
export const CATEGORY_ICONS: readonly CategoryIconOption[] = [
  { name: "ShoppingBasket", label: "سبد خرید", icon: ShoppingBasket },
  { name: "Sprout", label: "جوانه و نشاء", icon: Sprout },
  { name: "Leaf", label: "برگ", icon: Leaf },
  { name: "Flower2", label: "گل", icon: Flower2 },
  { name: "Trees", label: "درخت", icon: Trees },
  { name: "Carrot", label: "سبزیجات", icon: Carrot },
  { name: "Apple", label: "میوه", icon: Apple },
  { name: "Cherry", label: "گیلاس", icon: Cherry },
  { name: "Wheat", label: "غلات", icon: Wheat },
  { name: "Milk", label: "لبنیات", icon: Milk },
  { name: "Fish", label: "ماهی", icon: Fish },
  { name: "Coffee", label: "قهوه", icon: Coffee },
  { name: "Cake", label: "شیرینی و کیک", icon: Cake },
  { name: "Cookie", label: "بیسکویت", icon: Cookie },
  { name: "Utensils", label: "ظروف و خوراک", icon: Utensils },
  { name: "CookingPot", label: "لوازم آشپزخانه", icon: CookingPot },
  { name: "CupSoda", label: "نوشیدنی", icon: CupSoda },
  { name: "Package", label: "کالا و بسته", icon: Package },
  { name: "Shirt", label: "پوشاک", icon: Shirt },
  { name: "Smartphone", label: "موبایل", icon: Smartphone },
  { name: "Monitor", label: "کامپیوتر", icon: Monitor },
  { name: "BookOpen", label: "کتاب", icon: BookOpen },
  { name: "PawPrint", label: "حیوانات", icon: PawPrint },
  { name: "Dumbbell", label: "ورزش", icon: Dumbbell },
  { name: "Bike", label: "دوچرخه", icon: Bike },
  { name: "Baby", label: "کودک", icon: Baby },
  { name: "Heart", label: "سلامت و مراقبت", icon: Heart },
  { name: "Gift", label: "هدیه", icon: Gift },
  { name: "House", label: "خانه", icon: House },
  { name: "ClipboardList", label: "عمومی و فهرست", icon: ClipboardList },
  { name: "Stethoscope", label: "پزشکی", icon: Stethoscope },
];
