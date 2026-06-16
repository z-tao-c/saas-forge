import { Injectable } from '@nestjs/common';
import { AuthService as BetterAuthService } from '@thallesp/nestjs-better-auth';
import type { IncomingHttpHeaders } from 'node:http';

@Injectable()
export class AuthService {
    constructor(private readonly betterAuthService: BetterAuthService) { }

    async getSession(headers: IncomingHttpHeaders) {
        return await this.betterAuthService.instance.api.getSession({ headers });
    }

    async getConfiguredSocialProviderIds(): Promise<string[]> {
        return Object.keys(
            this.betterAuthService.instance.options.socialProviders ?? {},
        );
    }
}
