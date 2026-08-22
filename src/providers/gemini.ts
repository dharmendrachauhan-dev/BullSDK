import { tools } from "../core/tools.js"
import type { Provider } from "./openai-compatible.ts"

interface GeminiConfig {
    apikey: string | undefined;
    model: string;
}


export function createGeminiProvider({ apikey, model }: GeminiConfig): Provider {
    return {
        name: "gemini",
        async generate(messages){
            const { systemInstruction, contents } = toGeminiFormat(messages);

            const geminiTools = [
                        {
                            functionDeclarations: tools.map((t) => t.function),
                        }
            ]

            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apikey}`;
            
            const response = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json"},
                    body: JSON.stringify(
                        { 
                          systemInstruction,
                          contents,
                          tools: geminiTools,
                        })
                })

            const data = await response.json();

            if (!response.ok) {
                console.log("Gemini error response:", data);
                throw new Error(data.error?.message || "Gemini API error");
            }

            return fromGeminiResponse(data);
        }
    }
}


function toGeminiFormat(messages: any[]): {systemInstruction: any; contents: any[]}{
    let systemInstruction: any = null;
    const contents = [];

    for (const msg of messages){
        // system
        if(msg.role === "system"){
            systemInstruction = { parts: [{text: msg.content}]}
            continue;
        }

        // user
        if (msg.role === "user"){
            contents.push({
                role: "user",
                parts: [{text: msg.content}]
            })
            continue;
        }

        // assistant

        if(msg.role === "assistant"){
            if(msg.tool_calls){
                contents.push({
                    role: "model",
                    parts: msg.tool_calls.map((tc: any) => ({
                        functionCall : {
                            name: tc.function.name,
                            args: JSON.parse(tc.function.arguments)
                        },
                        thoughtSignature: tc.thoughtSignature, 
                    }))
                })
            } else {
                contents.push({
                    role: "model",
                    parts: [{text: msg.content}],
                })
            }
           continue; 
        }

        // tool
        if(msg.role === "tool"){
            contents.push({
                role: "user",
                parts: [
                    {
                        functionResponse: {
                            name: msg.name,
                            response: {result: msg.content}
                        }
                    }
                ]
            })
            continue;
        }
    }
    return { systemInstruction, contents}
}


function fromGeminiResponse(data: any): any {
    const candidate = data.candidates[0];

    const part = candidate.content.parts[0];

    if(part.functionCall){
        return {
            role: "assistant",
            content: null,
            tool_calls: [
                {
                    id: `call_${Date.now()}`,
                    function: {
                        name: part.functionCall.name,
                        arguments: JSON.stringify(part.functionCall.args)
                    },
                    thoughtSignature: part.thoughtSignature, 
                }
            ]
        }
    }

    return {
        role: "assistant",
        content: part.text,
        tool_calls: undefined,
    }
}