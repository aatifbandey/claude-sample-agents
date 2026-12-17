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

const getWeather = (city: string) => `${city} today: 28F, snow flurries`;

const weatherTool = betaZodTool({
  name: "get_weather",
  description: "Get today's current weather for a city.",
  inputSchema: z.object({
    city: z.string().describe("The city to check"),
  }),
  run: async ({ city }) => getWeather(city),
});



const runner = client.beta.messages.toolRunner({
  model: "claude-sonnet-5",
  max_tokens: 1024,
  thinking:{type:"adaptive", "display": "summarized"},
  output_config:{
    effort:"low"
  },
  messages: [
    {
      role: "user",
      content:"Plan a road trip out of San Francisco with two stops, "+
                   "weighing weather and drive time.",
      
    },
  ],
  tools: [weatherTool],
});

// Await the runner to get the final message after all the tool ping-pong has settled
const finalMessage = await runner;
for (const block of finalMessage.content) {
  if (block.type === "text") console.log(block.text);
}