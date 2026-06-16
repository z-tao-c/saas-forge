import { MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AccessContextMiddleware } from './common/middleware/access-context.middleware.js';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware.js';
import { AppExceptionFilter } from './common/errors/app-exception.filter.js';
import { AccessModule } from './modules/access/access.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CacheModule } from './modules/cache/cache.module.js';
import { NotificationModule } from './modules/notification/notification.module.js';
import { AuditModule } from './modules/audit/audit.module.js';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { StorageModule } from './modules/storage/storage.module.js';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    CacheModule.forRoot(),
    AccessModule,
    AuthModule,
    NotificationModule,
    AuditModule,
    StorageModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AppExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestContextMiddleware, AccessContextMiddleware)
      .forRoutes('*path');
  }
}
