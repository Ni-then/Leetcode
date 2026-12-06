import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export function auth(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) return res.status(401).json({ error: "Token missing" });

    try {
        const data = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        res.locals.userId = data.userId;
        next();
    } catch {
        res.status(401).json({ error: "Invalid or expired token" });
    }
}