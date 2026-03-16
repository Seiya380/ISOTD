let counter = 0;
export function uid() {
  return `id_${++counter}_${Math.random().toString(36).slice(2, 7)}`;
}
