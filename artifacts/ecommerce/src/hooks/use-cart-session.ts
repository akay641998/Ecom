import { useState, useEffect } from "react";
import { useCreateCart } from "@workspace/api-client-react";

const SESSION_KEY = "cart_session_id";

export function useCartSession() {
  const [sessionId, setSessionId] = useState<string | null>(() => {
    return localStorage.getItem(SESSION_KEY);
  });

  const { mutate: createCart, isPending } = useCreateCart();

  useEffect(() => {
    if (!sessionId && !isPending) {
      createCart(undefined, {
        onSuccess: (cart) => {
          localStorage.setItem(SESSION_KEY, cart.sessionId);
          setSessionId(cart.sessionId);
        },
        onError: (err) => {
          console.error("Failed to initialize cart session", err);
        }
      });
    }
  }, [sessionId, createCart, isPending]);

  return { sessionId, isInitializing: !sessionId };
}
