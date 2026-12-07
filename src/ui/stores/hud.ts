import { atom } from 'nanostores';

export const $isHudCollapsed = atom<boolean>(false);

export function setHudCollapsed(collapsed: boolean) {
  $isHudCollapsed.set(collapsed);
}

export function toggleHudCollapsed() {
  $isHudCollapsed.set(!$isHudCollapsed.get());
}
