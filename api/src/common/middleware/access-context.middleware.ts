import { Injectable, type NestMiddleware } from '@nestjs/common';
import { runAccessContext } from '../context/access-context';

@Injectable()
export class AccessContextMiddleware implements NestMiddleware {
  use(_request: unknown, _response: unknown, next: () => void) {
    runAccessContext(next);
  }
}
