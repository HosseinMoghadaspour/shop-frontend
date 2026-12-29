import type { Product } from "@/services/products.api";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: Product[];
  horizontal?: boolean;
}

export function ProductGrid({ products, horizontal = false }: ProductGridProps) {
  if (horizontal) {
    return (
      <div className="scrollbar-soft -mx-1 flex w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-4 sm:gap-4">
        {products.map((product) => (
          <div
            key={product.id}
            dir="rtl"
            className="w-[167px] shrink-0 snap-start sm:w-[210px] lg:w-[224px]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
