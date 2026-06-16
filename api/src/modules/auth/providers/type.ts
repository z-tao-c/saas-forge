import type { BetterAuthOptions } from '../type';

export type SocialProviders = NonNullable<BetterAuthOptions['socialProviders']>;
export type SocialProviderEntry = Partial<SocialProviders>;
