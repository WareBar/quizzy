import { FastifyInstance } from "fastify"
import fp from "fastify-plugin"
import {Redis} from "ioredis"

declare module 'fastify' {
    interface FastifyInstance {
        redis: Redis
    }
}

export default fp(async(fastify: FastifyInstance)=>{
    const redis = new Redis(fastify.config.REDIS_URL,{
        maxRetriesPerRequest: 2,
        connectTimeout:2000,
        commandTimeout:250,
        enableOfflineQueue:false
    })

    redis.on('error', (err) => fastify.log.error(err, 'redis-error'))

    fastify.decorate('redis', redis)
    fastify.addHook('onClose', async () => { await redis.quit() })
}, {name:'redis', dependencies:['env']})
