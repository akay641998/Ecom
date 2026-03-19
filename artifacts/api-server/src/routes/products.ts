import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db/schema";
import { ilike, eq, and, type SQL } from "drizzle-orm";
import {
  ListProductsResponse,
  GetProductParams,
  GetProductResponse,
  ListProductsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res) => {
  const query = ListProductsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Bad Request", message: query.error.message });
    return;
  }
  const { category, search } = query.data;
  const conditions: SQL[] = [];
  if (category) {
    conditions.push(ilike(productsTable.category, category));
  }
  if (search) {
    conditions.push(ilike(productsTable.name, `%${search}%`));
  }
  const rows =
    conditions.length > 0
      ? await db.select().from(productsTable).where(and(...conditions))
      : await db.select().from(productsTable);

  const products = rows.map((p) => ({
    ...p,
    price: parseFloat(p.price),
  }));

  const data = ListProductsResponse.parse(products);
  res.json(data);
});

router.get("/products/:id", async (req, res) => {
  const params = GetProductParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Bad Request", message: params.error.message });
    return;
  }
  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));
  if (!product) {
    res.status(404).json({ error: "Not Found", message: "Product not found" });
    return;
  }
  const data = GetProductResponse.parse({
    ...product,
    price: parseFloat(product.price),
  });
  res.json(data);
});

export default router;
