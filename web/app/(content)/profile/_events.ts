export const PROFILE_SNAPSHOT_UPDATED_EVENT = 'profile-snapshot-updated';

export function dispatchProfileSnapshotUpdated() {
  window.dispatchEvent(new Event(PROFILE_SNAPSHOT_UPDATED_EVENT));
}
