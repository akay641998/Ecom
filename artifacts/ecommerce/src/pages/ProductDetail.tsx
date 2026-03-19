import { useParams, Link } from "wouter";
import { useState } from "react";
import { useGetProduct } from "@workspace/api-client-react";
import { useShopCart } from "@/hooks/use-shop";
import { Star, ChevronLeft, Minus, Plus, ShoppingBag, Truck, ShieldCheck } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  const [quantity, setQuantity] = useState(1);
  
  const { data: product, isLoading, isError } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: ["product", productId] }
  });
  
  const { addToCart, isAdding } = useShopCart();

  if (isLoading) {
    return (
      <div className="container max-w-7xl mx-auto px-4 py-20 animate-pulse">
        <div className="h-8 w-24 bg-muted rounded-md mb-8" />
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="aspect-square bg-muted rounded-3xl" />
          <div className="space-y-6 pt-8">
            <div className="h-10 w-3/4 bg-muted rounded-xl" />
            <div className="h-6 w-32 bg-muted rounded-md" />
            <div className="h-32 w-full bg-muted rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container max-w-7xl mx-auto px-4 py-32 text-center">
        <h2 className="text-2xl font-bold text-destructive mb-4">Product not found</h2>
        <Link href="/" className="text-primary hover:underline font-medium">Return to Home</Link>
      </div>
    );
  }

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=800&q=80";
  };

  return (
    <main className="flex-1 container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 pb-24">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-8 transition-colors group">
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Products
      </Link>

      <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-muted border border-border/50">
            <img 
              src={product.imageUrl} 
              alt={product.name}
              onError={handleImageError}
              className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-2">
            <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-semibold rounded-full">
              {product.category}
            </span>
          </div>
          
          <h1 className="font-display font-extrabold text-4xl md:text-5xl tracking-tight text-foreground mt-4 mb-4">
            {product.name}
          </h1>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1.5 text-amber-500">
              <Star className="w-5 h-5 fill-current" />
              <span className="font-bold text-lg">{product.rating.toFixed(1)}</span>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-border" />
            <span className="text-muted-foreground hover:text-foreground cursor-pointer underline underline-offset-4">
              {product.reviewCount} reviews
            </span>
          </div>
          
          <div className="text-4xl font-display font-bold text-foreground mb-8">
            ${product.price.toFixed(2)}
          </div>
          
          <div className="prose prose-gray dark:prose-invert max-w-none mb-10 text-muted-foreground leading-relaxed">
            <p>{product.description}</p>
          </div>
          
          <div className="mt-auto space-y-8 border-t border-border pt-8">
            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center h-14 bg-muted/50 rounded-2xl border border-border/50 p-1 w-full sm:w-36">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background rounded-xl transition-colors disabled:opacity-30"
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="flex-1 text-center font-bold text-foreground">
                  {quantity}
                </span>
                <button 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background rounded-xl transition-colors disabled:opacity-30"
                  disabled={quantity >= product.stock}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <button
                onClick={() => addToCart(product.id, quantity)}
                disabled={isAdding || product.stock === 0}
                className="flex-1 h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-2xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
              >
                <ShoppingBag className="w-5 h-5" />
                {isAdding ? "Adding..." : product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
            
            {/* Features */}
            <div className="grid grid-cols-2 gap-4 py-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground">
                  <Truck className="w-5 h-5" />
                </div>
                <span>Free shipping over $50</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span>1 Year Warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
