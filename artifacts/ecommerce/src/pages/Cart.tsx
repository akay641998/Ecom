import { Link, useLocation } from "wouter";
import { useShopCart } from "@/hooks/use-shop";
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag } from "lucide-react";

export default function Cart() {
  const { cart, isLoading, removeFromCart, isRemoving } = useShopCart();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="container max-w-5xl mx-auto px-4 py-20 flex justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const hasItems = cart && cart.items && cart.items.length > 0;

  if (!hasItems) {
    return (
      <main className="flex-1 container max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="max-w-md mx-auto">
          <img 
            src={`${import.meta.env.BASE_URL}images/empty-cart.png`} 
            alt="Empty Cart" 
            className="w-64 h-64 mx-auto mb-8 drop-shadow-xl"
          />
          <h1 className="text-3xl font-display font-bold tracking-tight mb-4">Your cart is empty</h1>
          <p className="text-muted-foreground mb-8">
            Looks like you haven't added anything to your cart yet. Discover our premium collection and find something you love.
          </p>
          <Link 
            href="/" 
            className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:-translate-y-1 transition-all duration-300"
          >
            Start Shopping
          </Link>
        </div>
      </main>
    );
  }

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=200&q=80";
  };

  return (
    <main className="flex-1 container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24">
      <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-10">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Cart Items */}
        <div className="flex-1 space-y-6">
          {cart.items.map((item) => (
            <div key={item.id} className="flex gap-4 sm:gap-6 p-4 sm:p-6 bg-card rounded-3xl border border-border shadow-sm">
              <Link href={`/products/${item.product.id}`} className="shrink-0">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-muted">
                  <img 
                    src={item.product.imageUrl} 
                    alt={item.product.name}
                    onError={handleImageError}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>
              </Link>
              
              <div className="flex flex-col flex-1 min-w-0">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <Link href={`/products/${item.product.id}`} className="hover:text-primary transition-colors">
                      <h3 className="font-display font-semibold text-lg line-clamp-1">{item.product.name}</h3>
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">{item.product.category}</p>
                  </div>
                  <p className="font-bold text-lg shrink-0">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
                
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3 bg-muted/50 border border-border rounded-lg px-3 py-1.5 w-fit">
                    <span className="text-sm font-medium text-muted-foreground px-2">Qty: {item.quantity}</span>
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item.product.id)}
                    disabled={isRemoving}
                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-[380px] shrink-0">
          <div className="bg-muted/30 rounded-3xl p-6 sm:p-8 border border-border/50 sticky top-28">
            <h2 className="text-xl font-display font-bold mb-6">Order Summary</h2>
            
            <div className="space-y-4 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                <span className="font-medium">${cart.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium text-primary">Free</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
            </div>
            
            <div className="pt-6 border-t border-border/80 mb-8">
              <div className="flex justify-between items-end">
                <span className="font-semibold text-base">Total</span>
                <div className="text-right">
                  <span className="font-display font-extrabold text-3xl tracking-tight">
                    ${cart.total.toFixed(2)}
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">USD</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setLocation("/checkout")}
              className="w-full h-14 bg-foreground hover:bg-primary text-background hover:text-primary-foreground font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group"
            >
              Proceed to Checkout
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <ShoppingBag className="w-4 h-4" />
              Secure encrypted checkout
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
