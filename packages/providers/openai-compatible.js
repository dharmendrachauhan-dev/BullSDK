import { tools } from "../core/tools.js";



export function createOpenAICompatibleProvider({name, url, apikey, model}) {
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