import { exec } from "child_process";
import { writeFile, mkdir } from "fs/promises";

const FOLDER = "code-execution-pool";

const commands: Record<string, { file: string; run: string }> = {
    js: { file: "main.js", run: "node main.js" },
    python: { file: "main.py", run: "python main.py" },
    cpp: { file: "main.cpp", run: "g++ main.cpp -o main && main" },
};

export async function runCode(language: string, code: string) {
    const cmd = commands[language];
    if (!cmd) return { ok: false, output: "Unsupported language" };

    await mkdir(FOLDER, { recursive: true });
    await writeFile(`${FOLDER}/${cmd.file}`, code);

    return new Promise<{ ok: boolean; output: string }>((resolve) => {
        exec(cmd.run, { cwd: FOLDER, timeout: 5000 }, (error, stdout, stderr) => {
            resolve({ ok: !error, output: stdout + stderr });
        });
    });
}