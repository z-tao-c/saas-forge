import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { setAccessContext } from '../../../common/context/access-context';
import { AuthService } from '../../auth/auth.service';

@Injectable()
export class AccessContextGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
    }>();

    try {
      const session = await this.authService.getSession(request.headers);
      const userId = session?.user?.id;

      if (userId) {
        setAccessContext({
          userId,
        });
      }
    } catch {
      // Authentication and permission guards decide whether a route must reject.
    }

    return true;
  }
}
