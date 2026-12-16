import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to the .env file.");
}

const client = new Anthropic({
    apiKey
});

const tools: Anthropic.Tool[] = [
    {
        "name": "get_weather",
        description: "Get the weather for a city",
        input_schema: {
            type: "object",
            properties : {
                city: {type: "string"},
            },
             required: ["city"]
        },
       
    }
];

const weather: Record<string , unknown>= {
    "delhi": {
        temp_c: 22,
        conditions: "cloudy"
    },
    "pune": {
        temp_c: 40,
        conditions: "sunny"
    }
};


function runTool(name:string, input: Record<string , unknown>){
    if(name === "get_weather") {
        const city = String(input.city ?? "").toLowerCase();
        return weather[city] ?? {error: "unknown city"+input.city}
    }
     return {error: "unknown tool "+name}
}

const messages:Anthropic.MessageParam[] = [
    {
        role: "user",
        content: "What should I wear in pune?"        
    }
];

let turn = 0;
while(true){
    turn++
    const response = await client.messages.create({
        model: "claude-sonnet-5-5",
        max_tokens:1024,
        tools,
        messages
    })
    console.log(`\n --- ${turn} -- ${response.stop_reason}\n`)
    messages.push({
        role:"assistant",
        content: response.content
    })
    if(response.stop_reason === 'end_turn') {
        for (const block of response.content) {
            if(block?.type == 'text'){
                console.log(`Final text ${block?.text}`)
                break;  
            }
        }
        break;
    }
    if(response.stop_reason === 'tool_use') {
        const results: Anthropic.ToolResultBlockParam[] = [];
        for (const block of response.content) {
            if(block.type !== 'tool_use') continue;

            const output = runTool(block.name, block.input as Record<string, unknown>);
            results.push({type: "tool_result", tool_use_id: block.id,
                content: JSON.stringify(output)
            })
        }
        messages.push({
            role:"user",
            content: results
        })
    }
    
}