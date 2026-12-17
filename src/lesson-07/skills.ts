import "dotenv/config";
import Anthropic, { toFile } from "@anthropic-ai/sdk";
import { readdirSync, statSync } from "fs";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";



const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to the .env file.");
}

const client = new Anthropic({
    apiKey
});

// Skill folder must have SKILL.md at its root.
const SKILL_DIR = fileURLToPath(new URL("../../skills/status-report", import.meta.url));

// Upload every file under SKILL_DIR, keeping the folder name as the top-level
// directory (all uploaded files must share one top-level directory).
async function loadSkillFiles(dir: string) {
    const folderName = path.basename(dir);
    const relPaths = readdirSync(dir, { recursive: true }) as string[];
    const files = [];
    for (const rel of relPaths) {
        const full = path.join(dir, rel);
        if (!statSync(full).isFile()) continue;
        const name = `${folderName}/${rel.split(path.sep).join("/")}`;
        files.push(await toFile(await readFile(full), name));
    }
    return files;
}

const skill = await client.skills.create({
    display_name: "Status Report Generator",
    files: await loadSkillFiles(SKILL_DIR),
});

const activityLog = `09:12 Refactored proposal sidebar
10:45 Kickoff meeting with Riverside Pavilion stakeholders
14:02 Added fact-check route
15:30 Waiting on legal review of MSA`;

const response = await client.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens: 4096,
    container: {
        skills: [
            {
                type: "custom",
                skill_id: skill.id,
                version: "latest",
            }
        ]
    },
    tools: [{ type: "code_execution_20250825", name: "code_execution" }],
    messages: [
        { role: "user", content: `Create a status report for this week from this activity log: ${activityLog}` }
    ],
});

for (const block of response.content) {
    if (block.type === "text") console.log(block.text);
}
