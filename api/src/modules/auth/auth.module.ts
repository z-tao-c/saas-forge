import { Module } from '@nestjs/common';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { NotificationModule } from '../notification/notification.module.js';
import { AuthServerFactory } from './auth-server.js';
import { AuditModule } from '../audit/audit.module.js';
import { AuthService } from './auth.service.js';
import { runHttpRequestContext } from '../../common/middleware/request-context.middleware.js';

@Module({
  imports: [NotificationModule, AuditModule],
  providers: [AuthServerFactory],
  exports: [AuthServerFactory],
})
class AuthServerFactoryModule {}

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      imports: [AuthServerFactoryModule],
      inject: [AuthServerFactory],
      useFactory: (
        authServerFactory: AuthServerFactory,
      ) => ({
        auth: authServerFactory.getAuthServer(),
        middleware: (request, response, next) => {
          runHttpRequestContext(request, response, () => next());
        },
      }),
    }),
  ],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
