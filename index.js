import http from 'http'
import "dotenv/config"

const port = 3000;









async function callOpenAI(userMessage) {
    const response = await fetch('https://api.openai.com/v1/chat/completions',
        {
            method: 'POST',
            headers: {
                "Content-Type": "application/json",
                'Authorization': `Bearer ${process.env.OPEN_API_KEY}`,
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini', // sasta aur fast model testing ke liye
                messages: [
                    { role: 'user', content: userMessage },
                ],
            }),
        }
    )

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error?.message || "Open api error");
    }

    return data.choices[0].message.content;
}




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

                if (!userMessage) {
                    res.writeHead(400, { "content-type": "application/json" });
                    res.end(JSON.stringify({ error: "message field required" }));
                    return;
                }


                const reply = await callOpenAI(userMessage)

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ reply }));
            } catch (err) {
                console.log(err)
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

server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});