import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { isDevelopment } from './security.module';

/**
 * ThrottlerGuard yang dilewati (skip) seluruh pembatasan rate
 * ketika berjalan di mode development, sehingga tidak mengganggu
 * proses pengembangan lokal.
 */
@Injectable()
export class DevAwareThrottlerGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    if (isDevelopment()) {
      return true;
    }
    return super.shouldSkip(context);
  }
}
