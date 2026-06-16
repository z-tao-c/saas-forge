import { AppEvents, AuthUserCreatedEvent } from '@/src/common/events';
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserService } from './user.service';
import { AuditLogService } from '../../audit/services/audit-log.service';
import { AUDIT_ACTION_CONFIG, AuditActions, AuditActorTypes } from '@saas-forge/contracts';

@Injectable()
export class UserListener {
    constructor(
        private readonly userService: UserService,
        private readonly auditLogService: AuditLogService,
    ) { }

    @OnEvent(AppEvents.AUTH.USER_CREATED, { async: true })
    async handleUserCreated(event: AuthUserCreatedEvent) {
        const userId = event.userId;
        const baseAuditLogInput = {
            action: AuditActions.USER.ASSIGN_DEFAULT_ROLE,
            actorType: AuditActorTypes.SYSTEM,
            resourceId: userId,
            resourceType: AUDIT_ACTION_CONFIG[AuditActions.USER.ASSIGN_DEFAULT_ROLE].resourceType,
            traceId: event.traceId,
        }
        try {
            await this.userService.assignDefaultRole(userId);
            await this.auditLogService.log({
                ...baseAuditLogInput,
                outcome: 'success',
            });
        } catch (error) {
            await this.auditLogService.log({
                ...baseAuditLogInput,
                outcome: 'failure',
                message: error instanceof Error ? error.message : String(error)
            });
        }
    }
}
