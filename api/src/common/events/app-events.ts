export const AppEvents = {
  AUTH: {
    USER_CREATED: 'auth.user.created',
  },
} as const;

type EventGroup = (typeof AppEvents)[keyof typeof AppEvents];

export type AppEventName = EventGroup[keyof EventGroup];

export type AuthUserCreatedEvent = {
  userId: string;
  traceId?: string | undefined;
};

export type AppEventPayloadMap = {
  [AppEvents.AUTH.USER_CREATED]: AuthUserCreatedEvent;
};

export type AppEvent<TName extends AppEventName = AppEventName> = {
  name: TName;
  payload: AppEventPayloadMap[TName];
};

export type CreateAppEvent<TName extends AppEventName> = (
  payload: AppEventPayloadMap[TName],
) => AppEvent<TName>;

export function createAppEvent<TName extends AppEventName>(
  name: TName,
  payload: AppEventPayloadMap[TName],
): AppEvent<TName> {
  return { name, payload };
}
