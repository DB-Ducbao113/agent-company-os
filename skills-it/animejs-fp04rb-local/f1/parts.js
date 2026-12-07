import { ENGINEERING_PARTS } from '@engineering-parts';

export const partSpecs = new Map(ENGINEERING_PARTS.map((part) => [part.node, part]));

export const families = [
  { label: 'Khung và vỏ', ink: '#a6b7c2' },
  { label: 'Khí động học', ink: '#f5a58b' },
  { label: 'Phanh và bánh', ink: '#86dfd0' },
  { label: 'Cockpit', ink: '#b1c2fd' },
  { label: 'Hệ truyền động', ink: '#f4c675' },
];

export function partFamily(name) {
  if (name.startsWith('STUDY_BRAKE_')) return 2;
  if (name.startsWith('STUDY_V6_')) return 4;
  if (/^(COCKPIT|STEERING)_/.test(name)) return 3;
  const track = partSpecs.get(name)?.track;
  return { aero: 1, corners: 2, core: 4 }[track] ?? 0;
}
