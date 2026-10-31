import { PrismaClient } from "../../generated/prisma/client.js";


export class ChoiceService {
    constructor(private prisma: PrismaClient){}

    
    //findChoice by choiceText
    async findChoice(choiceText:string){
        return;
    }
}

