import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to the .env file.");
}

const client = new Anthropic({
    apiKey
});

const webSearchReponse = await client.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens:1024,
    tools:[{"type": "web_search_20260209","name": "web_search"}],
    messages: [
        {"role": "user", "content": "Who is Aatif Bandey? Answer in one sentence."}
    ],
})


for (const block of webSearchReponse.content) {
    if(block.type === 'server_tool_use' && block.name === 'web_search'){
         console.log("search query", block.input);
    }

    if (block.type === "text") console.log(block.text);

}

const codeResponseReponse = await client.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens:1024,
    tools:[{"type": "code_execution_20260120", "name": "code_execution"}],
    messages: [
        {"role": "user", "content": "Calculate the mean and standard deviation of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]"}
    ],
})

for (const block of codeResponseReponse.content) {
    if(block.type === 'server_tool_use' && block.name === 'code_execution'){
         console.log("input code", (block.input as { code?: string }).code);
    }
    if(block.type === 'code_execution_tool_result' ){
        if(block.content.type === 'code_execution_result') {
            console.log(block.content.stdout);
        }
         
    }
    if (block.type === "text") console.log(block.text);

}
