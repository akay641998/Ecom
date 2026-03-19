import { db } from "@workspace/db";
import { productsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const sampleProducts = [
  {
    name: "Wireless Noise-Cancelling Headphones",
    description: "Premium over-ear headphones with active noise cancellation, 30-hour battery life, and comfortable memory foam ear pads. Perfect for travel, work, and everyday listening.",
    price: "299.99",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    category: "Electronics",
    stock: 45,
    rating: 4.7,
    reviewCount: 1243,
  },
  {
    name: "Slim Leather Laptop Backpack",
    description: "Professional 15.6\" laptop backpack crafted from genuine leather. Features multiple compartments, USB charging port, and padded shoulder straps for all-day comfort.",
    price: "129.99",
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
    category: "Clothing",
    stock: 78,
    rating: 4.5,
    reviewCount: 567,
  },
  {
    name: "Smart Fitness Tracker",
    description: "Advanced fitness band with heart rate monitoring, sleep tracking, GPS, and 7-day battery. Water-resistant to 50m, compatible with iOS and Android.",
    price: "89.99",
    imageUrl: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80",
    category: "Electronics",
    stock: 120,
    rating: 4.3,
    reviewCount: 892,
  },
  {
    name: "Artisan Pour-Over Coffee Set",
    description: "Hand-crafted ceramic pour-over dripper with matching carafe and stand. Brews a clean, rich cup. Includes 50 natural paper filters and a detailed brewing guide.",
    price: "64.99",
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
    category: "Home",
    stock: 34,
    rating: 4.8,
    reviewCount: 312,
  },
  {
    name: "Ultralight Running Shoes",
    description: "Engineered mesh upper with responsive foam midsole for maximum energy return. Breathable, lightweight design ideal for road running, 5Ks, and marathons.",
    price: "149.99",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    category: "Sports",
    stock: 92,
    rating: 4.6,
    reviewCount: 1578,
  },
  {
    name: "Mechanical Keyboard RGB",
    description: "Full-size mechanical gaming keyboard with Cherry MX switches, per-key RGB lighting, N-key rollover, and durable aluminum frame. Type faster and game harder.",
    price: "179.99",
    imageUrl: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&q=80",
    category: "Electronics",
    stock: 60,
    rating: 4.5,
    reviewCount: 743,
  },
  {
    name: "Bamboo Yoga Mat",
    description: "Eco-friendly natural rubber yoga mat with alignment lines. Non-slip surface, excellent grip when dry or wet, 6mm cushioning. Includes carrying strap.",
    price: "59.99",
    imageUrl: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&q=80",
    category: "Sports",
    stock: 156,
    rating: 4.4,
    reviewCount: 428,
  },
  {
    name: "Linen Throw Blanket",
    description: "100% stone-washed linen throw blanket, soft to the touch with a relaxed natural texture. Pre-washed for immediate softness, perfect for couch, bed or travel.",
    price: "79.99",
    imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80",
    category: "Home",
    stock: 83,
    rating: 4.6,
    reviewCount: 219,
  },
  {
    name: "Classic Denim Jacket",
    description: "Timeless denim jacket in a relaxed fit with classic collar, chest pockets, and button-front closure. Made from 100% cotton denim that softens with every wear.",
    price: "89.99",
    imageUrl: "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=600&q=80",
    category: "Clothing",
    stock: 67,
    rating: 4.3,
    reviewCount: 334,
  },
  {
    name: "Portable Bluetooth Speaker",
    description: "360° surround sound speaker with 24-hour battery life, IPX7 waterproofing, and rugged build. Pair two for true stereo. Perfect for outdoor adventures.",
    price: "119.99",
    imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80",
    category: "Electronics",
    stock: 98,
    rating: 4.7,
    reviewCount: 887,
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Triple-insulated 32oz water bottle keeps drinks cold 48h or hot 24h. BPA-free, leak-proof lid, wide mouth for ice. Includes cleaning brush and carrying loop.",
    price: "39.99",
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80",
    category: "Sports",
    stock: 210,
    rating: 4.8,
    reviewCount: 2103,
  },
  {
    name: "Essential Oil Diffuser",
    description: "300ml ultrasonic aromatherapy diffuser with 7-color LED ambiance lighting and timer settings. Whisper-quiet operation. Includes a starter set of 6 essential oils.",
    price: "44.99",
    imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&q=80",
    category: "Home",
    stock: 72,
    rating: 4.5,
    reviewCount: 654,
  },
];

async function seed() {
  console.log("Seeding products...");
  for (const product of sampleProducts) {
    const [existing] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.name, product.name));
    if (!existing) {
      await db.insert(productsTable).values(product);
      console.log(`  ✓ Inserted: ${product.name}`);
    } else {
      console.log(`  - Skipped (exists): ${product.name}`);
    }
  }
  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
