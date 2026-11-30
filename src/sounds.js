import clickUrl from './assets/mouseclick.mp3';

const base = new Audio(clickUrl);
base.volume = 0.5; // 0 = silent, 1 = full volume

export function playClick() {
  const sound = base.cloneNode();
  sound.volume = base.volume;
  sound.play().catch(() => {});
}