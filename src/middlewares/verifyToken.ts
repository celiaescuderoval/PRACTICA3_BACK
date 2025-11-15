import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { NextFunction, Response, Request } from "express";

dotenv.config();

const SECRET = process.env.SECRET;

export interface AuthRequest extends Request {
  user?: jwt.JwtPayload | string; 
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const headerToken = req.headers["authorization"];
  const token = headerToken && headerToken.split(" ")[1];

  if (!token) {
    return res.status(401).send("Token inválido");
  }

  jwt.verify(token, SECRET as string, (err, decoded: any) => {
    if (err) {
      return res.status(401).send("Token inválido");
    }

    req.user = decoded;
    next();
  });
};
