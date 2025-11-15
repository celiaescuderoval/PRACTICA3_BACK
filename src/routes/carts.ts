import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../mongo";
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";

const router = Router();

type CartItem = {
  productId: string;   
  quantity: number;
};

type Cart = {
  _id?: ObjectId;
  userId: ObjectId;    
  items: CartItem[];
};

const coleccionCarts = () => getDB().collection<Cart>("carts");
const coleccionProducts = () => getDB().collection("products");


// PUT /api/cart/add 
router.put("/add", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = (req.user as any).id as string;

    const { productId, quantity } = req.body as {
      productId?: string;
      quantity?: number;
    };

    if (!productId || typeof quantity !== "number" || quantity <= 0) {
      return res.status(400).json({ message: "Datos incompletos o cantidad inválida" });
    }

    let productObjectId: ObjectId;
    try {
      productObjectId = new ObjectId(productId);
    } catch {
      return res.status(404).json({ message: "Product not found" });
    }

    const products = coleccionProducts();
    const product = await products.findOne({ _id: productObjectId });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    const carts = coleccionCarts();
    const userObjectId = new ObjectId(userId);

    const cart = await carts.findOne({ userId: userObjectId });

    if (!cart) { 
      const newCart: Cart = {
        userId: userObjectId,
        items: [{ productId, quantity }]
      };

      await carts.insertOne(newCart);

    } else {
      await carts.updateOne(
        { userId: userObjectId },
        { $push: { items: { productId, quantity } } }
      );
    }

    const updatedCart = await carts.findOne({ userId: userObjectId });

    return res.status(200).json(updatedCart);
  } catch (err) {
    console.error("Error en ADD CART:", err);
  }
});


// GET /api/cart   
router.get("/", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = (req.user as any).id as string;
    const userObjectId = new ObjectId(userId);

    const carts = coleccionCarts();
    const cart = await carts.findOne({ userId: userObjectId });

    if (!cart) {
      return res.status(200).json({ items: [] });
    }

    return res.status(200).json(cart);
  } catch (err) {
    console.error("Error en GET CART:", err);
  }
});

export default router;
