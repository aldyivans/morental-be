import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { format } from 'date-fns';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();

    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.originalUrl || request.url;
    const user = request.user || {}; // pastikan kamu sudah ada JWT guard yang inject user

    const username = user?.email || user?.username || 'Unknown';

    if (url.includes('/api/v1/admin/')) {
      return next.handle().pipe(
        tap(() => {
          const ms = Date.now() - now;
          this.logger.log(
            `[${format(new Date(), "dd MMM yyyy, HH:mm:ss")}] ${method} ${url} - ${ms}ms - ${username}`,
          );
        }),
      );
    }

    return next.handle();
  }
}
