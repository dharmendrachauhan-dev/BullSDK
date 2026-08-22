import { tools } from "../core/tools.js";

export interface Provider {
    name: string;
    generate(messages: any[]): Promise<any>;
}


interface OpenAICompatibleConfig {
    name: string,
    url: string,
    apikey: string | undefined;
    model: string
}


export function createOpenAICompatibleProvider({name, url, apikey, model}: OpenAICompatibleConfig): Provider {
    return {
        name,
        async generate(messages){
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apikey}`
                },
                body: JSON.stringify({model, messages, tools})
            })

            const data = await response.json();

            if(!response.ok){
                console.log("Provider error response:", data)
                throw new Error(data.error?.message || "Provider API error")
            }

             return { role: "assistant" , ...data.choices[0].message };
        }
    }
}