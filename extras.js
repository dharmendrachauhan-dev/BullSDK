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