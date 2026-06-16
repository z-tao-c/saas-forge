import type { AppError } from './app-error.type';

type ErrorCodeDefinition = Omit<AppError, 'key'> & { key: `error.${string}` };

function defineErrorCodes<const T extends Record<string, ErrorCodeDefinition>>(
  codes: T,
): T {
  return codes;
}

export const ERROR_CODES = defineErrorCodes({
  UNKNOWN_ERROR: {
    code: 'SYSTEM_UNKNOWN_ERROR',
    key: 'error.system.unknown_error',
    message: 'Unknown error occurred',
  },
  INVALID_REQUEST: {
    code: 'SYSTEM_INVALID_REQUEST',
    key: 'error.system.invalid_request',
    message: 'Invalid request',
  },
  INTERNAL_SERVER_ERROR: {
    code: 'SYSTEM_INTERNAL_SERVER_ERROR',
    key: 'error.system.internal_server_error',
    message: 'Internal server error',
  },
  NETWORK_ERROR: {
    code: 'SYSTEM_NETWORK_ERROR',
    key: 'error.system.network_error',
    message: 'Network error',
  },
  UNAUTHORIZED: {
    code: 'AUTH_UNAUTHORIZED',
    key: 'error.auth.unauthorized',
    message: 'Unauthorized',
  },
  INVALID_CREDENTIALS: {
    code: 'AUTH_INVALID_CREDENTIALS',
    key: 'error.auth.invalid_credentials',
    message: 'Invalid credentials',
  },
  SESSION_EXPIRED: {
    code: 'AUTH_SESSION_EXPIRED',
    key: 'error.auth.session_expired',
    message: 'Session expired',
  },
  USER_NOT_FOUND: {
    code: 'USER_NOT_FOUND',
    key: 'error.auth.user_not_found',
    message: 'User not found',
  },
  FORBIDDEN: {
    code: 'PERMISSION_FORBIDDEN',
    key: 'error.permission.forbidden',
    message: 'Permission denied',
  },
  PERMISSION_DENIED: {
    code: 'PERMISSION_DENIED',
    key: 'error.permission.denied',
    message: 'Permission denied',
  },
  RESOURCE_NOT_FOUND: {
    code: 'RESOURCE_NOT_FOUND',
    key: 'error.resource.not_found',
    message: 'Resource not found',
  },
  ROLE_NOT_FOUND: {
    code: 'ROLE_NOT_FOUND',
    key: 'error.role.not_found',
    message: 'Role not found',
  },
  ROLE_CODE_EXISTS: {
    code: 'ROLE_CODE_EXISTS',
    key: 'error.role.code_exists',
    message: 'Role code already exists',
  },
  ROLE_PARENT_NOT_FOUND: {
    code: 'ROLE_PARENT_NOT_FOUND',
    key: 'error.role.parent_not_found',
    message: 'Parent role not found',
  },
  SYSTEM_ROLE_UPDATE_FORBIDDEN: {
    code: 'ROLE_SYSTEM_UPDATE_FORBIDDEN',
    key: 'error.role.system_update_forbidden',
    message: 'System roles cannot be updated',
  },
  ROLE_PARENT_SELF: {
    code: 'ROLE_PARENT_SELF',
    key: 'error.role.parent_self',
    message: 'A role cannot become its own parent',
  },
  ROLE_CIRCULAR_RELATIONSHIP: {
    code: 'ROLE_CIRCULAR_RELATIONSHIP',
    key: 'error.role.circular_relationship',
    message: 'Circular role relationships are not allowed',
  },
  ROLE_CREATE_FAILED: {
    code: 'ROLE_CREATE_FAILED',
    key: 'error.role.create_failed',
    message: 'Role creation failed',
  },
  ROLE_UPDATE_FAILED: {
    code: 'ROLE_UPDATE_FAILED',
    key: 'error.role.update_failed',
    message: 'Role update failed',
  },
  ROLE_RANK_EXCEEDS_CALLER: {
    code: 'ROLE_RANK_EXCEEDS_CALLER',
    key: 'error.role.rank_exceeds_caller',
    message: 'Role rank cannot exceed caller max role rank',
  },
  CALLER_ROLE_RANK_NOT_FOUND: {
    code: 'ROLE_CALLER_RANK_NOT_FOUND',
    key: 'error.role.caller_role_rank_not_found',
    message: 'Caller role rank was not found',
  },
  SYSTEM_ROLE_DELETE_FORBIDDEN: {
    code: 'ROLE_SYSTEM_DELETE_FORBIDDEN',
    key: 'error.role.system_delete_forbidden',
    message: 'System roles cannot be deleted',
  },
  ROLE_HAS_CHILDREN: {
    code: 'ROLE_HAS_CHILDREN',
    key: 'error.role.has_children',
    message: 'Only leaf roles can be deleted',
  },
  ROLE_HAS_PERMISSIONS: {
    code: 'ROLE_HAS_PERMISSIONS',
    key: 'error.role.has_permissions',
    message: 'Role has permissions bound and cannot be deleted',
  },
  ROLE_BOUND_TO_USERS: {
    code: 'ROLE_BOUND_TO_USERS',
    key: 'error.role.bound_to_users',
    message: 'Role is bound to users and cannot be deleted',
  },
  ROLE_DELETE_FAILED: {
    code: 'ROLE_DELETE_FAILED',
    key: 'error.role.delete_failed',
    message: 'Role deletion failed',
  },
  ROLE_REORDER_PARENT_MISMATCH: {
    code: 'ROLE_REORDER_PARENT_MISMATCH',
    key: 'error.role.reorder_parent_mismatch',
    message: 'Roles from different parents cannot be reordered together',
  },
  ROLE_REORDER_MISSING_SIBLING: {
    code: 'ROLE_REORDER_MISSING_SIBLING',
    key: 'error.role.reorder_missing_sibling',
    message: 'Reorder request must include every sibling under the parent',
  },
  ROLE_REORDER_FAILED: {
    code: 'ROLE_REORDER_FAILED',
    key: 'error.role.reorder_failed',
    message: 'Role reorder failed',
  },
  ROLE_REORDER_DUPLICATE_ID: {
    code: 'ROLE_REORDER_DUPLICATE_ID',
    key: 'error.role.reorder_duplicate_id',
    message: 'Reorder role ids must be unique',
  },
  PERMISSION_NOT_FOUND: {
    code: 'PERMISSION_NOT_FOUND',
    key: 'error.permission.not_found',
    message: 'Permission not found',
  },
  PERMISSION_DUPLICATE_ID: {
    code: 'PERMISSION_DUPLICATE_ID',
    key: 'error.permission.duplicate_id',
    message: 'Permission ids must be unique',
  },
  ROLE_PERMISSION_PROTECTED: {
    code: 'ROLE_PERMISSION_PROTECTED',
    key: 'error.permission.role_permission_protected',
    message: 'Protected role permissions cannot be removed',
  },
  ROLE_PERMISSION_REPLACE_FAILED: {
    code: 'ROLE_PERMISSION_REPLACE_FAILED',
    key: 'error.permission.role_permission_replace_failed',
    message: 'Role permission replacement failed',
  },
  USER_ROLE_DUPLICATE_ID: {
    code: 'USER_ROLE_DUPLICATE_ID',
    key: 'error.user_role.duplicate_id',
    message: 'Role ids must be unique',
  },
  USER_ROLE_TARGET_RANK_EXCEEDS_CALLER: {
    code: 'USER_ROLE_TARGET_RANK_EXCEEDS_CALLER',
    key: 'error.user_role.target_rank_exceeds_caller',
    message: 'Target user role rank exceeds caller max role rank',
  },
  USER_ROLE_REPLACE_FAILED: {
    code: 'USER_ROLE_REPLACE_FAILED',
    key: 'error.user_role.replace_failed',
    message: 'User role replacement failed',
  },
  SUPER_ADMIN_ROLE_LAST_ONE: {
    code: 'USER_ROLE_SUPER_ADMIN_LAST_ONE',
    key: 'error.user_role.super_admin_role_last_one',
    message: 'Cannot remove the last Super Admin role assignment',
  },
  USER_STATUS_INVALID_TRANSITION: {
    code: 'USER_STATUS_INVALID_TRANSITION',
    key: 'error.user_status.invalid_transition',
    message: 'Invalid user status transition',
  },
  USER_STATUS_UPDATE_FAILED: {
    code: 'USER_STATUS_UPDATE_FAILED',
    key: 'error.user_status.update_failed',
    message: 'User status update failed',
  },
  USER_STATUS_DUPLICATE_ID: {
    code: 'USER_STATUS_DUPLICATE_ID',
    key: 'error.user_status.duplicate_id',
    message: 'User ids must be unique',
  },
  USER_STATUS_SELF_UNAVAILABLE_ACTION: {
    code: 'USER_STATUS_SELF_UNAVAILABLE_ACTION',
    key: 'error.user_status.self_unavailable_action',
    message: 'Users cannot disable or lock themselves',
  },
  USER_STATUS_DISABLED_USER_CANNOT_BE_LOCKED: {
    code: 'USER_STATUS_DISABLED_USER_CANNOT_BE_LOCKED',
    key: 'error.user_status.disabled_user_cannot_be_locked',
    message: 'Disabled users cannot be locked',
  },
  USER_STATUS_LOCK_EXPIRATION_REQUIRED: {
    code: 'USER_STATUS_LOCK_EXPIRATION_REQUIRED',
    key: 'error.user_status.lock_expiration_required',
    message: 'Lock expiration is required',
  },
  USER_STATUS_LOCK_EXPIRATION_INVALID: {
    code: 'USER_STATUS_LOCK_EXPIRATION_INVALID',
    key: 'error.user_status.lock_expiration_invalid',
    message: 'Lock expiration is invalid',
  },
  USER_STATUS_LOCK_EXPIRATION_MUST_BE_FUTURE: {
    code: 'USER_STATUS_LOCK_EXPIRATION_MUST_BE_FUTURE',
    key: 'error.user_status.lock_expiration_must_be_future',
    message: 'Lock expiration must be in the future',
  },
  USER_STATUS_LAST_USABLE_SUPER_ADMIN: {
    code: 'USER_STATUS_LAST_USABLE_SUPER_ADMIN',
    key: 'error.user_status.last_usable_super_admin',
    message: 'Cannot disable or lock the last usable Super Admin',
  },
  AUDIT_LOG_CREATE_FAILED: {
    code: 'AUDIT_LOG_CREATE_FAILED',
    key: 'error.audit.log_create_failed',
    message: 'Audit log creation failed',
  },
  VALIDATION_FAILED: {
    code: 'VALIDATION_FAILED',
    key: 'error.validation.failed',
    message: 'Validation failed',
  },
  EMAIL_NOT_BOUNDED: {
    code: 'EMAIL_NOT_BOUNDED',
    key: 'error.auth.email_not_bounded',
    message: 'Email not bounded',
  },
  EMAIL_NOT_ALLOWED: {
    code: 'EMAIL_NOT_ALLOWED',
    key: 'error.auth.email_not_allowed',
    message: 'Email is not allowed',
  },
  USER_DISABLED: {
    code: 'USER_DISABLED',
    key: 'error.auth.user_disabled',
    message: 'User is disabled',
  },
  USER_LOCKED: {
    code: 'USER_LOCKED',
    key: 'error.auth.user_locked',
    message: 'User is locked',
  },
} as const);
