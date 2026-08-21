import { parse } from "dotenv";
import {registry, z} from "zod"
import {zodToJsonSchema} from "zod-to-json-schema"


export function add(a, b) {
    return a + b;
}

export async function getWeather(cityName) {
 try {
       const resposne = await fetch(
         `https://wttr.in/${encodeURIComponent(cityName)}?format=j1`
       );
   
       if (!res.ok) {
            return `Could not fetch weather for ${cityName}`;
        }

       const data= await res.json();
       return data.current_condition[0].temp_C;
 } catch (error) {
    return `Weather service unavailable right now for ${cityName}`
 }
}


export async function getQuote(){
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
export const toolRegistry = {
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

export async function executeTool(name, rawArgs) {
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




export const tools = [
  {
      type: 'function',
      function: {
          name: 'add',
          description: 'Do numbers ko add kare',
          parameters: {
              type: 'object',
              properties: {
                  a: { type: 'number' , description: 'First number' },
                  b: { type: 'number' , description: 'Second number' },
              },
              required: ['a', 'b'],
          },
      },
  },
  {
      type: 'function',
      function: {
          name: 'getWeather',
          description: 'Give the weather report',
          parameters: {
              type: 'object',
              properties: {
                  cityName: { type: "string", description: "The name of the city, for example Mumbai or London."}
              },
              required: ["cityName"],
          },
      },
  },
  {
      type: 'function',
      function: {
          name: 'getQuote',
          description: 'Give me the motivational quote',
      },
  },

]