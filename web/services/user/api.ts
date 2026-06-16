import type {
  ProfileResponseDto,
  UpdateUsernameRequestDto,
} from '@saas-forge/contracts/access/profile';
import { requestClient } from '../../lib/request/client';
import type { RequestOptions } from '../../lib/request/types';

export function getUserProfile(
  options?: RequestOptions,
): Promise<ProfileResponseDto> {
  return requestClient.get<ProfileResponseDto>('/user/profile', options);
}

export function updateUsername(
  payload: UpdateUsernameRequestDto,
  options?: RequestOptions,
): Promise<ProfileResponseDto> {
  return requestClient.patch<ProfileResponseDto>('/user/profile/username', {
    ...options,
    body: payload,
  });
}

export function updateAvatar(
  avatar: Blob,
  options?: RequestOptions,
): Promise<ProfileResponseDto> {
  const formData = new FormData();
  formData.append('avatar', avatar, 'avatar.webp');

  return requestClient.patch<ProfileResponseDto>('/user/profile/avatar', {
    ...options,
    body: formData,
  });
}
