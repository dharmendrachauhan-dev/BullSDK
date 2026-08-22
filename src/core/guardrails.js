

export class Guardrail {
    constructor(type){
        this.type = type; // input or output
    }

    async validate(content){
        throw new Error("Validate must be implemented by subclass")
    }
}



export class PIIGuardrail extends Guardrail {
    constructor(){
        super("input");
    }

    async validate(content){
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
        const phoneRegex = /\b\d{10}\b/;

        if(emailRegex.test(content) || phoneRegex.test(content)){
            return false
        }

        return true
    }
}


export class ProfanityGuardrail extends Guardrail{
    constructor (bannedWords = ["badwords1", "badword2"]){
        super("input");
        this.bannedWords = bannedWords;
    }

    async validate(content){
        const lower = content.toLowerCase();
        return !this.bannedWords.some((words)=> lower.includes(word))
    }
}


export class MaxLengthGuardrail extends Guardrail {
    constructor(maxChars = 2000) {
        super("output");
        this.maxChars = maxChars;
    }

    async validate(content){
        return content.length <= this.maxChars
    }
}


export class GuardrailError extends Error {
    constructor(message, guardrailType){
        super(message);
        this.name = "GuardrailError";
        this.guardrailType = guardrailType;
    }
}