export type GuardrailType = "input" | "output"


// === Base Guardrail class 
export class Guardrail {
    type: GuardrailType

    constructor(type: GuardrailType){
        this.type = type; // input or output
    }

    async validate(content: string): Promise<boolean>{
        throw new Error("Validate must be implemented by subclass")
    }
}

// === PII Guardrail (input) =====

export class PIIGuardrail extends Guardrail {
    constructor(){
        super("input");
    }

    async validate(content: string): Promise<boolean>{
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
        const phoneRegex = /\b\d{10}\b/;

        if(emailRegex.test(content) || phoneRegex.test(content)){
            return false
        }

        return true
    }
}

// === Profanity Gaurdrail (input) ======

export class ProfanityGuardrail extends Guardrail{

    bannedWords: string[];

    constructor (bannedWords: string[] = ["badwords1", "badword2"]){
        super("input");
        this.bannedWords = bannedWords;
    }

    async validate(content: string): Promise<boolean>{
        const lower = content.toLowerCase();
        return !this.bannedWords.some((word)=> lower.includes(word))
    }
}


// ===== Output length Guardrail (output) ==========
export class MaxLengthGuardrail extends Guardrail {

    maxChars: number;

    constructor(maxChars: number = 2000) {
        super("output");
        this.maxChars = maxChars;
    }

    async validate(content: string): Promise<boolean>{
        return content.length <= this.maxChars
    }
}


export class GuardrailError extends Error {

    guardrailType: GuardrailType;

    constructor(message: string, guardrailType: GuardrailType){
        super(message);
        this.name = "GuardrailError";
        this.guardrailType = guardrailType;
    }
}