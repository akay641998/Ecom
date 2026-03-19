import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { cartsTable, cartItemsTable, productsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import {
  GetCartQueryParams,
  GetCartResponse,
  AddToCartBody,
  AddToCartResponse,
  RemoveFromCartParams,
  RemoveFromCartQueryParams,
  RemoveFromCartResponse,
  ClearCartQueryParams,
  ClearCartResponse,
} from "@workspace/api-zod";
import { v4 as uuidv4 } from "uuid";

const router: IRouter = Router();

async function getCartWithItems(cartId: number) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      cartId: cartItemsTable.cartId,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
      product: {
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        imageUrl: productsTable.imageUrl,
        category: productsTable.category,
        stock: productsTable.stock,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
      },
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.cartId, cartId));

  const mappedItems = items.map((item) => ({
    ...item,
    product: {
      ...item.product,
      price: parseFloat(item.product.price),
    },
  }));

  const total = mappedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const itemCount = mappedItems.reduce((sum, item) => sum + item.quantity, 0);

  return { items: mappedItems, total, itemCount };
}

router.get("/cart", async (req, res) => {
  const query = GetCartQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Bad Request", message: query.error.message });
    return;
  }
  const { sessionId } = query.data;
  let [cart] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.sessionId, sessionId));

  if (!cart) {
    [cart] = await db
      .insert(cartsTable)
      .values({ sessionId })
      .returning();
  }

  const { items, total, itemCount } = await getCartWithItems(cart.id);
  const data = GetCartResponse.parse({ id: cart.id, sessionId: cart.sessionId, items, total, itemCount });
  res.json(data);
});

router.post("/cart", async (_req, res) => {
  const sessionId = uuidv4();
  const [cart] = await db.insert(cartsTable).values({ sessionId }).returning();
  const data = GetCartResponse.parse({ id: cart.id, sessionId: cart.sessionId, items: [], total: 0, itemCount: 0 });
  res.status(201).json(data);
});

router.post("/cart/items", async (req, res) => {
  const body = AddToCartBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Bad Request", message: body.error.message });
    return;
  }
  const { sessionId, productId, quantity } = body.data;

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) {
    res.status(404).json({ error: "Not Found", message: "Product not found" });
    return;
  }

  let [cart] = await db.select().from(cartsTable).where(eq(cartsTable.sessionId, sessionId));
  if (!cart) {
    [cart] = await db.insert(cartsTable).values({ sessionId }).returning();
  }

  const [existingItem] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.cartId, cart.id), eq(cartItemsTable.productId, productId)));

  if (existingItem) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existingItem.quantity + quantity })
      .where(eq(cartItemsTable.id, existingItem.id));
  } else {
    await db.insert(cartItemsTable).values({ cartId: cart.id, productId, quantity });
  }

  const { items, total, itemCount } = await getCartWithItems(cart.id);
  const data = AddToCartResponse.parse({ id: cart.id, sessionId: cart.sessionId, items, total, itemCount });
  res.json(data);
});

router.delete("/cart/items/:productId", async (req, res) => {
  const params = RemoveFromCartParams.safeParse({ productId: Number(req.params.productId) });
  const query = RemoveFromCartQueryParams.safeParse(req.query);
  if (!params.success || !query.success) {
    res.status(400).json({ error: "Bad Request", message: "Invalid params" });
    return;
  }
  const { sessionId } = query.data;
  const { productId } = params.data;

  const [cart] = await db.select().from(cartsTable).where(eq(cartsTable.sessionId, sessionId));
  if (!cart) {
    res.status(404).json({ error: "Not Found", message: "Cart not found" });
    return;
  }

  await db
    .delete(cartItemsTable)
    .where(and(eq(cartItemsTable.cartId, cart.id), eq(cartItemsTable.productId, productId)));

  const { items, total, itemCount } = await getCartWithItems(cart.id);
  const data = RemoveFromCartResponse.parse({ id: cart.id, sessionId: cart.sessionId, items, total, itemCount });
  res.json(data);
});

router.delete("/cart/clear", async (req, res) => {
  const query = ClearCartQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Bad Request", message: query.error.message });
    return;
  }
  const { sessionId } = query.data;

  const [cart] = await db.select().from(cartsTable).where(eq(cartsTable.sessionId, sessionId));
  if (!cart) {
    res.status(404).json({ error: "Not Found", message: "Cart not found" });
    return;
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));

  const data = ClearCartResponse.parse({ id: cart.id, sessionId: cart.sessionId, items: [], total: 0, itemCount: 0 });
  res.json(data);
});

export default router;
