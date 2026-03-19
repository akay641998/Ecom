import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetCart, 
  useAddToCart, 
  useRemoveFromCart, 
  useClearCart,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useCartSession } from "./use-cart-session";
import { useToast } from "@/hooks/use-toast";

export function useShopCart() {
  const { sessionId, isInitializing } = useCartSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const cartQuery = useGetCart(
    { sessionId: sessionId! },
    { query: { enabled: !!sessionId, staleTime: 1000 * 60 * 5, queryKey: ["cart", sessionId] } }
  );

  const invalidateCart = () => {
    if (sessionId) {
      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
    }
  };

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        invalidateCart();
        toast({
          title: "Added to cart",
          description: "Item successfully added to your cart.",
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error?.message || "Failed to add item to cart.",
          variant: "destructive",
        });
      }
    }
  });

  const removeFromCartMutation = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        invalidateCart();
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to remove item.",
          variant: "destructive",
        });
      }
    }
  });

  const clearCartMutation = useClearCart({
    mutation: {
      onSuccess: () => {
        invalidateCart();
      }
    }
  });

  const addToCart = (productId: number, quantity: number = 1) => {
    if (!sessionId) return;
    addToCartMutation.mutate({
      data: { sessionId, productId, quantity }
    });
  };

  const removeFromCart = (productId: number) => {
    if (!sessionId) return;
    removeFromCartMutation.mutate({
      productId,
      params: { sessionId }
    });
  };

  const clearCart = () => {
    if (!sessionId) return;
    clearCartMutation.mutate({
      params: { sessionId }
    });
  };

  return {
    cart: cartQuery.data,
    isLoading: cartQuery.isLoading || isInitializing,
    isAdding: addToCartMutation.isPending,
    isRemoving: removeFromCartMutation.isPending,
    isClearing: clearCartMutation.isPending,
    addToCart,
    removeFromCart,
    clearCart
  };
}
