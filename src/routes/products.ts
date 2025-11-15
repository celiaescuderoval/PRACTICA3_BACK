import { Router } from "express";
import { getDB } from "../mongo";
import { ObjectId } from "mongodb";
import { verifyToken } from "../middlewares/verifyToken";

const router = Router();

type Product = {
  _id?: ObjectId;
  name: string;
  description?: string;
  price: number;
  stock: number;
  createdAt: Date;
};

const coleccionProducts = () => getDB().collection<Product>("products");

// GET /api/products 
router.get("/", async (_req, res) => {
  try {
    const products = await coleccionProducts().find().toArray();
    return res.status(200).json(products);

  } catch (err) {
    console.error("Error en GET PRODUCTS:", err);
  }
});

// POST /api/products 
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock } = req.body as {
      name?: string;
      description?: string;
      price?: number;
      stock?: number;
    };

    const products = coleccionProducts();

    if (!name || price == null || stock == null) {
      return res.status(400).json({ message: "Faltan campos" });
    }

    if (typeof price !== "number" || price <= 0) {
      return res.status(400).json({ message: "El precio debe de ser > 0" });
    }

    if (typeof stock !== "number" || stock < 0) {
      return res.status(400).json({ message: "El precio debe de ser >= 0" });
    }

    const newProduct: Product = {
      name,
      description,
      price,
      stock,
      createdAt: new Date()
    };

    const result = await products.insertOne(newProduct);

    return res.status(201).json({ ...newProduct, _id: result.insertedId });

  } catch (err) {
    console.error("Error en POST DE PRODUCTS:", err);
  }
});

export default router;