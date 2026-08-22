import { z } from "zod"
import { zodToJsonSchema } from "zod-to-json-schema"


export function add(a: number, b: number): number {
    return a + b;
}

export async function getWeather(cityName: string): Promise<string> {
 try {
       const response = await fetch(
         `https://wttr.in/${encodeURIComponent(cityName)}?format=j1`
       );
   
       if (!response.ok) {
            return `Could not fetch weather for ${cityName}`;
        }

       const data= await response.json();
       return data.current_condition[0].temp_C;
 } catch (error) {
    return `Weather service unavailable right now for ${cityName}`
 }
}


export async function getQuote(): Promise<string>{
    const res = await fetch("https://zenquotes.io/api/random");
    const data = await res.json();
    return  `"${data[0].q}"- ${data[0].a}`
}


// Zod Schemas (validation + description dono ke liye)====


const addSchema = z.object({
    a: z.number().describe('First number'),
    b: z.number().describe("Second number"),
})

const weatherSchema = z.object({
    cityName: z.string().describe("The name of the city, for example Mumbai or london")
})


const getQuoteSchema = z.object({});

// === Tool registry ====

// type
interface ToolEntry {
    fn: (...args: any[]) => Promise<any> | any;
    schema: z.ZodObject<any>;
    description: string;
}


export const toolRegistry: Record<string, ToolEntry> = {
    add: {
        fn: add,
        schema: addSchema,
        description: "Add two numbers"
    },
    getWeather: {
        fn: getWeather,
        schema: weatherSchema,
        description: "Give the weather report",
    },
    getQuote: {
        fn: getQuote,
        schema: getQuoteSchema,
        description: "Get qoute for inspiration"
    }
}

// === this function execute tool safely act as helper ====


// Type check

export const tools = Object.entries(toolRegistry).map(([name, tool]) => ({
    type: "function" as const,
    function: {
        name,
        description: tool.description,
        parameters: zodToJsonSchema(tool.schema),
    }
}))



export async function executeTool(name: string, rawArgs: unknown): Promise<any> {
    const tool = toolRegistry[name];

    if(!tool){
        return `Unknown tool: ${name}`;
    }

    const parsed = tool.schema.safeParse(rawArgs);

    if(!parsed.success) {
        return `Invalid arguments for ${name}: ${parsed.error.message}`;
    }

    const orderedArgs = Object.values(parsed.data)
    return await tool.fn(...orderedArgs)
}

