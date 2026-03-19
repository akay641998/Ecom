import { Link } from "wouter";
import { ShoppingCart, Search, Menu, Package2 } from "lucide-react";
import { useShopCart } from "@/hooks/use-shop";

export function Navbar() {
  const { cart } = useShopCart();
  const itemCount = cart?.itemCount || 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/25 group-hover:scale-105 transition-transform duration-300">
              <Package2 className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight hidden sm:block">
              Shop<span className="text-primary">Now</span>
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link href="/?category=Electronics" className="hover:text-foreground transition-colors">Electronics</Link>
            <Link href="/?category=Clothing" className="hover:text-foreground transition-colors">Clothing</Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full transition-colors hidden sm:block">
            <Search className="w-5 h-5" />
          </button>
          
          <Link href="/cart" className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full transition-colors group">
            <ShoppingCart className="w-6 h-6 group-hover:scale-110 transition-transform" />
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center rounded-full shadow-sm border-2 border-background animate-in zoom-in-50 duration-300">
                {itemCount}
              </span>
            )}
          </Link>
          
          <button className="md:hidden p-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full transition-colors">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
