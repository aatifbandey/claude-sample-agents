import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to the .env file.");
}

const client = new Anthropic({
    apiKey
});

const messages = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 1024,
    system: "You are senior lead and architect, review the code",
    messages:[
        {
            role: "user",
            content: "review this: function add(a,b){return a - b; \n} ;"
        }
    ]
});

for (const block of messages.content) {
    if(block.type === "text") {
        console.log(block.text);
    }

}