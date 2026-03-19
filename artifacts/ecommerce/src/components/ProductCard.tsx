import { Link } from "wouter";
import { Star, ShoppingCart } from "lucide-react";
import type { Product } from "@workspace/api-client-react";
import { useShopCart } from "@/hooks/use-shop";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, isAdding } = useShopCart();

  // Fallback to Unsplash if imageUrl is missing or broken
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=500&q=80";
  };

  return (
    <div className="group relative bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-black/5 hover:border-primary/20 transition-all duration-300 flex flex-col h-full">
      <Link href={`/products/${product.id}`} className="block relative aspect-square overflow-hidden bg-muted/20">
        <img
          src={product.imageUrl}
          alt={product.name}
          onError={handleImageError}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        {product.stock < 5 && product.stock > 0 && (
          <div className="absolute top-3 left-3 px-2.5 py-1 bg-destructive/10 text-destructive text-xs font-bold rounded-full backdrop-blur-md">
            Only {product.stock} left
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-4 py-2 bg-background border border-border rounded-lg font-bold text-sm shadow-lg">
              Out of Stock
            </span>
          </div>
        )}
      </Link>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-xs font-medium text-amber-500">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({product.reviewCount})</span>
          </div>
        </div>
        
        <Link href={`/products/${product.id}`} className="block mt-1 mb-1">
          <h3 className="font-display font-semibold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-grow">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/40">
          <span className="font-display font-bold text-xl text-foreground">
            ${product.price.toFixed(2)}
          </span>
          
          <button
            onClick={(e) => {
              e.preventDefault();
              addToCart(product.id, 1);
            }}
            disabled={isAdding || product.stock === 0}
            className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground hover:scale-110 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all duration-200"
            aria-label="Add to cart"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
