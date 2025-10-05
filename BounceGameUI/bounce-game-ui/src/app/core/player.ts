export const DEVICE_KEY = 'bg_deviceId';
export const NICK_KEY = 'bg_nickname';

export function ensureDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function getNickname(): string {
  return localStorage.getItem(NICK_KEY) ?? '';
}

export function setNickname(nick: string) {
  localStorage.setItem(NICK_KEY, (nick || '').trim());
}
