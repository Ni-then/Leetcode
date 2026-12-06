import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import { prisma } from "./src/prisma/db.ts";
import {auth} from "./middleware/auth.ts";
const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET!;

app.post("/signup", async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password || password.length < 8) {
        return res.status(400).json({ error: "Username aur 8+ char password do" });
    }
    
    const exists = await prisma.orm.public.User.first({ username });
    if (exists) return res.status(409).json({ error: "Username already exists" });
    
    const hash = await Bun.password.hash(password);
    const user = await prisma.orm.public.User.create({ username, password: hash });
    
    res.status(201).json({ id: user.id, username: user.username });
});

app.post("/signin", async (req, res) => {
    const { username, password } = req.body;
    
    const user = await prisma.orm.public.User.first({ username });
    if (!user || !(await Bun.password.verify(password, user.password))) {
        return res.status(401).json({ error: "Wrong username or password" });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
});

app.use(auth);

app.post("/submission", (req, res) => {
    const userId = res.locals.userId; // token se aaya, body se nahi
    // yahan submission logic
    return res.json({ message: `Submission received for user ${userId}` });
});
// this will protect only some routes jismeh yeh auth lga hoga as middleware
// app.post("/submission", auth, handler);
app.listen(3000, () => console.log("Server is running on port 3000"));