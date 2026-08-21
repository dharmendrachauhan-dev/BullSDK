import http from 'http'
import "dotenv/config"
import { Agent } from '../packages/core/agent.js';
import { createOpenAICompatibleProvider } from "../packages/providers/openai-compatible.js"
import { createGeminiProvider } from "../packages/providers/gemini.js"
import { PIIGuardrail, GuardrailError } from '../packages/core/guardrails.js';

const PORT = 3001;

const openaiProvider = createOpenAICompatibleProvider({
    name: "openai",
    url: "https://api.openai.com/v1/chat/completions",
    apikey: process.env.OPENAI_API_KEY,
    model: 'gpt-4o-mini',
})


const groqProvider = createOpenAICompatibleProvider({
    name: "groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    apikey: process.env.GROQ_API_KEY,
    model: "openai/gpt-oss-120b"
})


const geminiProvider = createGeminiProvider({
    apiKey: process.env.GEMINI_API_KEY,
    model:"gemini-3.1-flash-lite",
})

const providerMap = {openai: openaiProvider, groq: groqProvider, gemini: geminiProvider };


const server = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/chat") {
        let body = ''
        req.on("data", (chunk) => {
            body += chunk.toString()
        })

        req.on("end", async () => {
            try {
                const parsedBody = JSON.parse(body)
                const userMessage = parsedBody.message;
                const providerName = parsedBody.provider || "openai" // default open ai

                console.log(parsedBody.provider)

                const providerMap = {openai: openaiProvider, groq: groqProvider, gemini: geminiProvider };
                const selectedProvider = providerMap[providerName]

                if (!selectedProvider) {
                    res.writeHead(400, { "content-type": "application/json" });
                    res.end(JSON.stringify({ error: `Unknown provider: ${providerName}` }));
                    return;
                }

                const agent = new Agent(
                    {
                        provider: selectedProvider,
                        guardrails: [new PIIGuardrail()] // guardrail
                    }
                );
                const result = await agent.run(userMessage)


                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ result }));
            } catch (err) {
                console.log(err)
                // guardrail
                if (err instanceof GuardrailError) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: `Blocked by guardrail: ${err.message}` }));
                    return;
                }
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        })
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
    }
}
)

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});