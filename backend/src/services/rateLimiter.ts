import { connection } from '../queue/emailQueue';
import { config } from '../config';

export class RateLimiter {
  private redis = connection;
  private maxEmailsPerHour = config.worker.maxEmailsPerHour;

  private getHourKey(sender: string): string {
    const now = new Date();
    const hourKey = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}-${now.getUTCHours()}`;
    return `rate_limit:${sender}:${hourKey}`;
  }

  async canSendEmail(sender: string): Promise<boolean> {
    const key = this.getHourKey(sender);
    const count = await this.redis.get(key);
    
    if (!count) {
      return true;
    }

    return parseInt(count) < this.maxEmailsPerHour;
  }

  async incrementEmailCount(sender: string): Promise<number> {
    const key = this.getHourKey(sender);
    const count = await this.redis.incr(key);
    
    if (count === 1) {
      await this.redis.expire(key, 3600);
    }

    return count;
  }

  async getCurrentCount(sender: string): Promise<number> {
    const key = this.getHourKey(sender);
    const count = await this.redis.get(key);
    return count ? parseInt(count) : 0;
  }

  async getNextAvailableSlot(sender: string): Promise<Date> {
    const now = new Date();
    const nextHour = new Date(now);
    nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
    return nextHour;
  }
}

export const rateLimiter = new RateLimiter();
