import { createClient, RedisClientType } from "redis";
import { REDIS_URI } from "../config/config";

class RedisConnection {
  private static instance: RedisConnection;
  public client: RedisClientType;

  private constructor() {
    this.client = createClient({
      url: REDIS_URI,
    });

    this.client.on("error", (err) => {
      console.error("Redis Error:", err);
    });
  }

  public static getInstance(): RedisConnection {
    if (!RedisConnection.instance) {
      RedisConnection.instance = new RedisConnection();
    }
    return RedisConnection.instance;
  }

  public async connect(): Promise<void> {
    if (!this.client.isOpen) {
      await this.client.connect();
      console.log("✅ Redis connected");
    }
  }

  public async disconnect(): Promise<void> {
    await this.client.disconnect();
  }
}

export const redisConnection = RedisConnection.getInstance();
export const redisClient = redisConnection.client;