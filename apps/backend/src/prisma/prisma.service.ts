import { INestApplication, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);
  notificationLog: any;

  async onModuleInit() {
    await this.connectWithRetry();
  }

  async enableShutdownHooks(app: INestApplication) {
    process.on('beforeExit', async () => {
      await app.close();
    });
  }

  private async connectWithRetry(): Promise<void> {
    const maxAttempts = Number(process.env.PRISMA_CONNECT_RETRIES ?? 10);
    const baseDelayMs = Number(process.env.PRISMA_CONNECT_DELAY_MS ?? 2_000);

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await this.$connect();
        if (attempt > 1) {
          this.logger.log(`Connexion Prisma reussie apres ${attempt} tentatives.`);
        }
        return;
      } catch (error) {
        const isLastAttempt = attempt === maxAttempts;
        const message =
          error instanceof Error ? error.message : 'Connexion Prisma impossible';

        if (isLastAttempt) {
          this.logger.error(
            `Echec de connexion a la base apres ${maxAttempts} tentatives.`,
          );
          throw error;
        }

        this.logger.warn(
          `Tentative ${attempt}/${maxAttempts} de connexion Prisma echouee: ${message}`,
        );

        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * attempt));
      }
    }
  }
}
