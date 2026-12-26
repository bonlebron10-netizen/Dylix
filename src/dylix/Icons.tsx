/* Dylix's own icon set: one stroke weight, angled corners like the logo. */
const PATHS = {
  play: 'M7 4.5 19 12 7 19.5Z',
  servers: 'M4 5h16v5H4zM4 14h16v5H4zM7.5 7.5h.01M7.5 16.5h.01M12 7.5h5M12 16.5h5',
  mods: 'M4 8.5 12 4l8 4.5v7L12 20l-8-4.5zM4 8.5l8 4.5 8-4.5M12 13v7',
  files: 'M3.5 6h6l2 2.5h9V19h-17zM9 14l2.2 2.2L15.5 12',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20',
  star: 'm12 4 2.4 5.1 5.6.7-4.1 3.9 1 5.6-4.9-2.7-4.9 2.7 1-5.6L4 9.8l5.6-.7z',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  refresh: 'M19 6v4.5h-4.5M5 18v-4.5h4.5M18.4 10.5A7 7 0 0 0 6 8.6M5.6 13.5A7 7 0 0 0 18 15.4',
  trash: 'M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v5.5M13.5 10.5v5.5',
  check: 'M5 12.5 10 17.5 19.5 7',
  bolt: 'M14 3 6 13.5h5L9.5 21 18 10.5h-5z',
  Vehicles: 'M3.5 15.5v-3l2.5-.8L8.5 8h7l3 3.7 2 .8v3H3.5ZM7.5 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM16.5 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  Maps: 'M4 6.5 9.5 4.5l5 2L20 4.5v13l-5.5 2-5-2L4 19.5zM9.5 4.5v13M14.5 6.5v13',
  Textures: 'M4.5 4.5h15v15h-15zM4.5 12 12 4.5M4.5 19.5l15-15M12 19.5l7.5-7.5',
  Characters: 'M12 11.5a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4ZM5 20c.6-4 3.2-6 7-6s6.4 2 7 6',
  Clothing: 'M8.5 4.5 4 7.5l2 4 2-1v9h8v-9l2 1 2-4-4.5-3c-.7 1.5-1.8 2.2-3.5 2.2S9.200 6 8.500 4.500Z',
  Sounds: 'M4.500 10v4h3.500l4.500 4V6L8 10zM16 9.500c1.300 1.500 1.300 3.500 0 5M18.500 7c2.700 3 2.700 7 0 10',
  Graphics: 'M12 4v3M12 17v3M4 12h3M17 12h3M6.500 6.500l2 2M15.500 15.500l2 2M17.500 6.500l-2 2M8.500 15.500l-2 2M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  Other: 'M5 5h5.500v5.500H5zM13.500 5H19v5.500h-5.500zM5 13.500h5.500V19H5zM13.500 13.500H19V19h-5.500z',
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 22, filled = false }: { name: IconName; size?: number; filled?: boolean }): React.JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
      strokeWidth="1.7" strokeLinejoin="miter" strokeLinecap="square" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
