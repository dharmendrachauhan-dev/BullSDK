async function callOpenAI(messages) {
    const response = await fetch('https://api.openai.com/v1/chat/completions',
        {
            method: 'POST',
            headers: {
                "Content-Type": "application/json",
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini', // sasta aur fast model testing ke liye
                messages,
                tools,
            }),
        }
    )

    const data = await response.json();

    if (!response.ok) {
        console.log("OpenAI error response:", data);
        throw new Error(data.error?.message || "Open api error");
    }

    return data.choices[0].message;
}


async function callGroqFunc(messages) {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization":  `Bearer ${process.env.GROQ_API_KEY}`,
            },
            body: JSON.stringify({
                model: "openai/gpt-oss-120b",
                messages,
                tools
            }),
        });

        const data = await response.json();

        if(!response.ok){
            console.log("Groq error response:", data)
            throw new Error(data.error?.message || "Groq API error");
        }

        return data.choices[0].message;
}


export async function runAgent(userMessage, provider) {
    const messages = [
        {role: "system", content: SYSTEM_PROMPT},
        {role: "user", content: userMessage}
    ]

    let maxSteps = 5  // safety

    while(maxSteps > 0){
        const response = await provider.generate(messages);
        console.log("Round", JSON.stringify(response))

        if(!response.tool_calls){
            return {reply: response.content, provider: provider.name};
        }

        messages.push(response);

        for(const toolCall of response.tool_calls){
            const {name, arguments: argsString} = toolCall.function
            const args = JSON.parse(argsString)

        const result = await executeTool(name, args)
       
        console.log(result)

            messages.push({
                role: "tool",
                tool_call_id: toolCall.id,
                name,
                content: String(result),
            })
        }

      maxSteps--;  
    }
    return "Max steps reached, something went wrong"
}