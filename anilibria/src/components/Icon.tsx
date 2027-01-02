const PATHS = {
  home: 'M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 20.5 20.5',
  close: 'M6 6l12 12M18 6L6 18',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  calendar: 'M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4',
  shelf: 'M5 4h4v16H5zM9 7h4v13H9zM14 7.5l3.8-1 3.2 12.3-3.8 1z',
  heart: 'M12 20C5 15.5 3 12 3 8.8 3 6 5.1 4.2 7.5 4.2c1.9 0 3.5 1 4.5 2.8 1-1.8 2.6-2.8 4.5-2.8C18.9 4.2 21 6 21 8.800c0 3.2-2 6.7-9 11.200Z',
  play: 'M7 4.500v15l12.5-7.500z',
  pause: 'M7 5h3.500v14H7zM13.5 5H17v14h-3.500z',
  next: 'M5 5v14l10-7zM18 5v14',
  prev: 'M19 5v14L9 12zM6 5v14',
  volume: 'M4 9.500v5h3.500L12 19V5L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  mute: 'M4 9.500v5h3.500L12 19V5L7.5 9.500zM16 9.500l5 5M21 9.500l-5 5',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  pip: 'M3 5h18v14H3zM12 12h6.500v4.500H12z',
  filter: 'M4 7h16M7 12h10M10 17h4',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
  camera: 'M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4zM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z',
  stats: 'M5 19v-7M12 19V5M19 19v-10',
  reload: 'M19 12a7 7 0 1 1-2.300-5.200M19.500 4v4.500H15',
  theater: 'M3 7h18v10H3zM8 20.500h8',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  trash: 'M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13',
  check: 'M5 12.500l4.5 4.500L19 7.5',
} as const;

const SOLID = new Set(['play', 'pause']);

export function Icon({ name, size = 20, fill }: { name: keyof typeof PATHS; size?: number; fill?: boolean }) {
  const solid = fill || SOLID.has(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={solid ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
