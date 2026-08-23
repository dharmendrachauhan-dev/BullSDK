# Bull SDK

A lightweight, provider-agnostic AI agent SDK built from scratch in TypeScript — no frameworks, no shortcuts. Supports OpenAI, Groq, and Gemini behind a single unified interface, with tool calling, Zod validation, and guardrails.

[![npm version](https://img.shields.io/npm/v/bull-sdk.svg)](https://www.npmjs.com/package/bull-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Why Bull SDK

Most agent SDKs hide a lot behind abstractions. This one was built bottom-up — raw `fetch` calls to each provider first, then a `Provider` interface only after the duplication became obvious. The goal was to understand every layer, not just wire one together.

## Features

- 🔌 **Provider-agnostic** — swap between OpenAI, Groq, and Gemini with one line
- 🛠️ **Tool calling** — define tools with Zod schemas; JSON schema generation and argument validation happen automatically
- 🛡️ **Guardrails** — pluggable input/output validation (PII detection, profanity filtering, custom rules)
- 📦 **TypeScript-first** — full type safety and autocomplete out of the box
- 🪶 **Zero framework dependencies** — built on native `fetch`, no Express, no LangChain

## Installation

```bash
npm install bull-sdk
```

## Quick Start

```typescript
import { Agent, createOpenAICompatibleProvider } from 'bull-sdk';

const provider = createOpenAICompatibleProvider({
  name: "openai",
  url: "https://api.openai.com/v1/chat/completions",
  apikey: process.env.OPENAI_API_KEY,
  model: "gpt-4o-mini",
});

const agent = new Agent({ provider });

const result = await agent.run("What is 15 plus 27?");
console.log(result);
// { reply: "42", provider: "openai" }
```

## Providers

### OpenAI / Groq (OpenAI-compatible)

Both OpenAI and Groq expose an OpenAI-compatible chat completions API, so they share one factory function:

```typescript
import { createOpenAICompatibleProvider } from 'bull-sdk';

const openaiProvider = createOpenAICompatibleProvider({
  name: "openai",
  url: "https://api.openai.com/v1/chat/completions",
  apikey: process.env.OPENAI_API_KEY,
  model: "gpt-4o-mini",
});

const groqProvider = createOpenAICompatibleProvider({
  name: "groq",
  url: "https://api.groq.com/openai/v1/chat/completions",
  apikey: process.env.GROQ_API_KEY,
  model: "openai/gpt-oss-120b",
});
```

### Gemini (native)

Gemini's native API has a different request/response shape (`contents`/`parts` instead of `messages`, `thoughtSignature` for tool-call continuity). Bull SDK translates between the two formats internally:

```typescript
import { createGeminiProvider } from 'bull-sdk';

const geminiProvider = createGeminiProvider({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-3.1-flash-lite",
});
```

## Tools

Tools live in a central registry, defined once with a Zod schema — the JSON schema sent to the LLM and the runtime argument validation both derive from the same schema:

```typescript
import { toolRegistry } from 'bull-sdk';
```

Built-in tools: `add`, `getWeather`, `getRandomQuote`

## Guardrails

```typescript
import { Agent, PIIGuardrail } from 'bull-sdk';

const agent = new Agent({
  provider,
  guardrails: [new PIIGuardrail()],
});
```

Available guardrails: `PIIGuardrail`, `ProfanityGuardrail`, `MaxLengthGuardrail`

Guardrails are checked before the request goes to the LLM (`type: "input"`) or before the final reply is returned (`type: "output"`). A failed guardrail throws a `GuardrailError`.

Build your own by extending the base class:

```typescript
import { Guardrail } from 'bull-sdk';

class MyGuardrail extends Guardrail {
  constructor() {
    super("input"); // or "output"
  }

  async validate(content: string): Promise<boolean> {
    // return true to pass, false to block
    return true;
  }
}
```

## API Reference

### `new Agent(options)`

| Option | Type | Default | Description |
|---|---|---|---|
| `provider` | `Provider` | required | The LLM provider to use |
| `systemPrompt` | `string` | built-in default | System instructions |
| `maxSteps` | `number` | `5` | Max tool-calling loop iterations (safety limit) |
| `guardrails` | `Guardrail[]` | `[]` | Input/output validators |

### `agent.run(message: string)`

Runs the agent loop — sends the message to the provider, executes any tool calls, and loops until a final text reply is produced (or `maxSteps` is hit).

Returns `Promise<{ reply: string, provider: string }>`

## Architecture

src/
├── core/
│ ├── agent.ts # Agent class — the tool-calling loop
│ ├── tools.ts # Tool registry (Zod schemas + execution)
│ └── guardrails.ts # Guardrail base class + built-ins
├── providers/
│ ├── openai-compatible.ts # OpenAI + Groq
│ └── gemini.ts # Gemini native, with translation layer
└── index.ts # Public exports


Every provider implements the same `Provider` interface (`{ name, generate(messages) }`), so the `Agent` class never needs to know which LLM it's talking to.

## Development

```bash
git clone https://github.com/dharmendrachauhan-dev/bull-sdk.git
cd bull-sdk
npm install
npm run build
```

## License

MIT
