// will serve as the connection loop
// or a room manager holding host sockets vs participants sockets


import WebSocket from "ws";
import { ServerEvent } from "@quizzy/shared";


export type SessionRole = "host" | "player"


// the shape of what the client will be sending/holding
export interface SessionClient {
    id: string;
    userId: string;
    participantId?:string
    nickname: string;
    role: SessionRole;
    socket:WebSocket
}

export class SessionHub {
    // the collection of rooms
    /*
    rooms
    ├── "room-1"
    │     ├── "client-a" → SessionClient
    │     └── "client-b" → SessionClient
    └── "room-2"
        └── "client-c" → SessionClient
    */
    // Map is a collection that stores key-value pairs. Unlike a plain object,
    //its keys can be any type(object, numbers, function)
    private rooms = new Map<string, Map<string, SessionClient>>()
    

    add(sessionId: string, client:SessionClient){
        //if no existing room, create a new empty one
        const room = this.rooms.get(sessionId) ?? new Map<string, SessionClient>()
        // add the client in the room
        room.set(client.id, client)
        this.rooms.set(sessionId, room)
    }

    //remove a client from the rooms | or the client leaves
    //if there is not other peple, then remove the room
    remove(sessionId: string, clientId: string) {
        const room = this.rooms.get(sessionId);
        if (!room) return;
        room.delete(clientId);
        if (room.size === 0) this.rooms.delete(sessionId);
    }

    // function to get the clients inside a room
    clients(sessionId:string){
        return [...(this.rooms.get(sessionId)?.values() ?? [])]
    }

    // function to send event to clients/browser
    send(client: SessionClient, event:ServerEvent){
        //only send to those connected and ready
        if (client.socket.readyState === WebSocket.OPEN){
            client.socket.send(JSON.stringify(event))
        }
    }

    // function to broadcast session events to all clients in it
    //exceptId, is the host, meaining send broadcast except me
    broadcast(sessionId: string, event: ServerEvent, exceptId?: string) {
        for (const client of this.clients(sessionId)) {
        if (client.id !== exceptId) this.send(client, event);
        }
    }
}


