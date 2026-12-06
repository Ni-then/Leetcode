import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import { prisma } from "./src/prisma/db.ts";
import {auth} from "./middleware/auth.ts";
const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET!;
// redis connection 
import { createClient } from "redis";

export const redis = createClient({ url: process.env.REDIS_URL!});
redis.on("error", (err) => console.error("Redis error : connection failed!", err));
await redis.connect();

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

app.post("/submission", async(req, res) => {
    const userId = res.locals.userId; 
    const {code,language} = req.body;
    const submission = await prisma.orm.public.Submission.create({ userId, code, language });
    await redis.lPush(`problems`,JSON.stringify({
        submissionId:submission.id,
        code,
        language
    }))
    res.status(201).json({ submissionId: submission.id, status: submission.status });
});
// NOTE : this submission pick & process by the worker , then output will be show  
app.get("/submission/:submissionId", async (req, res) => {
    const userId = res.locals.userId;
    const { submissionId } = req.params;

    const submission = await prisma.orm.public.Submission.first({ id: submissionId });

    if (!submission || submission.userId !== userId) {
        return res.status(404).json({ error: "Submission not found" });
    }

    res.json({
        submissionId: submission.id,
        status: submission.status,
        output: submission.output,
    });
});

// this will protect only some routes jismeh yeh auth lga hoga as middleware
// app.post("/submission", auth, handler);
app.listen(3000, () => console.log("Server is running on port 3000"));