'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  createRoleSchema,
  ROLE_CODE_MAX,
  ROLE_DESCRIPTION_MAX,
  ROLE_NAME_MAX,
  ROLE_RANK_MAX,
  ROLE_RANK_MIN,
} from '@saas-forge/contracts/access/role';
import { FormControl, FormField } from '@/components/ui/form';
import { useI18n } from '@/i18n';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type {
  RoleDialogState,
  RoleFormValue,
  RoleNode,
} from '../_types/role-management.types';
import {
  clampRoleRank,
  formatI18nMessage,
  validateRoleForm,
} from '../_utils/role-management-utils';
import { DialogFrame } from './role-management-shared';

export function RoleFormDialog({
  dialog,
  flatRoles,
  submitting,
  onClose,
  onSubmit,
}: {
  dialog: Exclude<RoleDialogState, undefined>;
  flatRoles: RoleNode[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (value: RoleFormValue) => void;
}) {
  const { t } = useI18n();
  const initialRole = dialog.target;
  const { control, handleSubmit, setError } = useForm<RoleFormValue>({
    resolver: zodResolver(createRoleSchema),
    mode: 'onChange',
    defaultValues: {
      name: initialRole?.name ?? '',
      code: initialRole?.code ?? '',
      description: initialRole?.description ?? '',
      rank: clampRoleRank(initialRole?.rank ?? flatRoles.length + 1),
    },
  });
  const [formError, setFormError] = useState<string>();

  const title =
    dialog.mode === 'root'
      ? t('role.form.addRootTitle')
      : dialog.mode === 'child'
        ? t('role.form.addChildTitle', {
            name: dialog.parent?.name ?? '',
          })
        : t('role.form.editTitle', {
            name: dialog.target?.name ?? '',
          });

  function submit(formValue: RoleFormValue) {
    const validation = validateRoleForm({
      formValue,
      mode: dialog.mode,
      target: dialog.target,
      parent: dialog.parent,
      flatRoles,
    });

    if (validation) {
      const message = formatI18nMessage(t, validation);
      if (validation.key.includes('.rank')) {
        setError('rank', {
          message,
          type: 'validate',
        });
      }
      setFormError(message);
      return;
    }

    setFormError(undefined);
    onSubmit(formValue);
  }

  return (
    <DialogFrame title={title} onClose={onClose}>
      <form
        noValidate
        className="grid gap-4"
        onSubmit={handleSubmit(submit, () => setFormError(undefined))}
      >
        {formError ? (
          <p className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {formError}
          </p>
        ) : null}
        <FormField
          control={control}
          label={t('role.name')}
          maxLength={ROLE_NAME_MAX}
          name="name"
        />
        <FormField
          control={control}
          label={t('role.code')}
          maxLength={ROLE_CODE_MAX}
          name="code"
        />
        <FormField
          control={control}
          label={t('role.rank')}
          max={ROLE_RANK_MAX}
          min={ROLE_RANK_MIN}
          name="rank"
          step={1}
          type="number"
          render={({ field, fieldState }) => (
            <RankFormControl
              name={field.name}
              error={Boolean(fieldState.error)}
              value={field.value}
              onBlur={field.onBlur}
              onChange={field.onChange}
              inputRef={field.ref}
            />
          )}
        />
        <FormField
          control={control}
          label={t('role.description')}
          maxLength={ROLE_DESCRIPTION_MAX}
          multiline
          name="description"
          showCharacterCount
        />
        <div className="flex justify-end gap-2">
          <button
            className="theme-button-secondary h-10 rounded-md px-4 text-sm font-semibold transition"
            disabled={submitting}
            type="button"
            onClick={onClose}
          >
            <X className="mr-2 inline h-4 w-4" />
            {t('common.actions.cancel')}
          </button>
          <button
            className="theme-button-primary h-10 rounded-md px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
            disabled={submitting}
            type="submit"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                {t('common.actions.submitting')}
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-2 inline h-4 w-4" />
                {t('common.actions.submit')}
              </>
            )}
          </button>
        </div>
      </form>
    </DialogFrame>
  );
}

function RankFormControl({
  name,
  value,
  error,
  inputRef,
  onBlur,
  onChange,
}: {
  name: string;
  value?: number | null | undefined;
  error: boolean;
  inputRef: (instance: HTMLInputElement | null) => void;
  onBlur: () => void;
  onChange: (value: number | undefined) => void;
}) {
  const [inputValue, setInputValue] = useState(
    typeof value === 'number' && Number.isFinite(value) ? String(value) : '',
  );

  return (
    <FormControl
      error={error}
      id={name}
      max={ROLE_RANK_MAX}
      min={ROLE_RANK_MIN}
      name={name}
      ref={inputRef}
      step={1}
      type="number"
      value={inputValue}
      onBlur={onBlur}
      onChange={(event) => {
        const nextValue = event.target.value;
        setInputValue(nextValue);

        if (!nextValue) {
          onChange(undefined);
          return;
        }

        const nextNumber = Number(nextValue);
        onChange(Number.isFinite(nextNumber) ? nextNumber : undefined);
      }}
    />
  );
}
