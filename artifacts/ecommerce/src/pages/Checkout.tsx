import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useShopCart } from "@/hooks/use-shop";
import { CheckCircle2, ShoppingBag, ArrowRight } from "lucide-react";

export default function Checkout() {
  const { clearCart, cart } = useShopCart();
  const [orderTotal, setOrderTotal] = useState(0);
  const [orderId] = useState(() => Math.floor(Math.random() * 1000000).toString().padStart(6, '0'));
  
  useEffect(() => {
    // Capture the total before clearing
    if (cart && cart.total > 0) {
      setOrderTotal(cart.total);
      // Clear the cart on mount to simulate checkout completion
      clearCart();
    }
  }, [cart, clearCart]);

  return (
    <main className="flex-1 flex items-center justify-center py-20 px-4">
      <div className="max-w-md w-full bg-card p-8 sm:p-10 rounded-3xl border border-border shadow-xl shadow-black/5 text-center">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        
        <h1 className="text-3xl font-display font-bold mb-2 text-foreground">Order Confirmed!</h1>
        <p className="text-muted-foreground mb-8">
          Thank you for your purchase. We've received your order and will email you a receipt shortly.
        </p>
        
        <div className="bg-muted/50 rounded-2xl p-6 mb-8 text-left border border-border/50">
          <div className="flex justify-between items-center mb-3">
            <span className="text-muted-foreground text-sm">Order Number</span>
            <span className="font-mono font-medium">#{orderId}</span>
          </div>
          <div className="flex justify-between items-center mb-3">
            <span className="text-muted-foreground text-sm">Date</span>
            <span className="font-medium">{new Date().toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-border/50">
            <span className="font-semibold">Total Paid</span>
            <span className="font-display font-bold text-xl">${orderTotal.toFixed(2)}</span>
          </div>
        </div>
        
        <div className="space-y-3">
          <Link 
            href="/"
            className="w-full flex items-center justify-center gap-2 py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/25 transition-all duration-300"
          >
            <ShoppingBag className="w-5 h-5" />
            Continue Shopping
          </Link>
          <a 
            href="#"
            className="w-full flex items-center justify-center gap-2 py-4 text-muted-foreground hover:text-foreground font-medium rounded-xl hover:bg-muted/50 transition-colors"
          >
            View Order Status
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </main>
  );
}
