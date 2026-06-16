'use client';

import { SettingsCard } from '@/components/ui';
import { useI18n } from '@/i18n';
import { LanguageSelector } from '@/i18n/language-selector';
import { Languages, LayoutPanelLeft, Palette } from 'lucide-react';
import type { ThemePreference } from '../../../_theme/theme-provider';
import type { MenuMode } from '../../_components/shell-preferences';
import { SelectControl, SettingsRow } from './profile-shared';

export function PreferencesCard({
  menuMode,
  theme,
  onMenuModeChange,
  onThemeChange,
}: {
  menuMode: MenuMode;
  onMenuModeChange: (value: MenuMode) => void;
  onThemeChange: (value: ThemePreference) => void;
  theme: ThemePreference;
}) {
  const { t } = useI18n();
  const themeOptions: Array<{ value: ThemePreference; label: string }> = [
    { value: 'light-pro', label: t('common.theme.lightPro') },
    { value: 'dark-pro', label: t('common.theme.darkPro') },
    { value: 'system', label: t('common.theme.system') },
  ];
  const menuModeOptions: Array<{ value: MenuMode; label: string }> = [
    { value: 'sidebar', label: t('common.menuLayout.sidebar') },
    { value: 'topbar', label: t('common.menuLayout.topbar') },
  ];

  return (
    <SettingsCard
      density="compact"
      description={t('profilePage.preferences.description')}
      overflow="visible"
      title={t('profilePage.preferences.title')}
    >
      <div className="divide-y divide-[var(--border-soft)]">
        <SettingsRow
          description={t('common.theme.description')}
          icon={Palette}
          right={
            <SelectControl
              value={theme}
              onChange={(value) => onThemeChange(value as ThemePreference)}
            >
              {themeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectControl>
          }
          title={t('common.theme.title')}
        />
        <SettingsRow
          description={t('common.menuLayout.description')}
          icon={LayoutPanelLeft}
          right={
            <SelectControl
              value={menuMode}
              onChange={(value) => onMenuModeChange(value as MenuMode)}
            >
              {menuModeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectControl>
          }
          title={t('common.menuLayout.title')}
        />
        <SettingsRow
          description={t('common.language.description')}
          icon={Languages}
          right={<LanguageSelector placement="top" />}
          title={t('common.language.title')}
        />
      </div>
    </SettingsCard>
  );
}
