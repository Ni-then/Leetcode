import { createClient } from "redis";
import { runCode } from "./code-runner";
import {prisma} from "./src/prisma/db"
const redis = createClient({ url: process.env.REDIS_URL!});
redis.on("error", (err) => console.error("Redis error", err));
await redis.connect();


while (true) {
    // 0 = jab tak kuch na aaye, wait karo

    const result = await redis.brPop("problems", 0);
    if (!result) continue;

    const job = JSON.parse(result.element);
    const { ok, output } = await runCode(job.language, job.code);

    await prisma.orm.public.Submission.where({ id: job.submissionId }).update({
        status: ok ? "Success" : "Failure",
        output,
    });
}