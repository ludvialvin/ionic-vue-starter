import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { DevAwareThrottlerGuard } from './dev-aware-throttler.guard';

export const isDevelopment = (): boolean =>
  process.env.NODE_ENV === 'development' || process.env.NODE_ENV === undefined;

export const SECURITY_ENABLED = !isDevelopment();

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 100,
        },
      ],
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: DevAwareThrottlerGuard,
    },
  ],
})
export class SecurityModule {}
