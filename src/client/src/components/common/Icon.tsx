export const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  card: 'M3 6h18v12H3zM3 10h18',
  swap: 'M7 7h13l-4-4M17 17H4l4 4',
  target: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8z',
  repeat: 'M17 3l4 4-4 4M3 11V9a2 2 0 012-2h16M7 21l-4-4 4-4m14 0v2a2 2 0 01-2 2H3',
  chart: 'M5 20V10M12 20V4M19 20v-7',
  sliders: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
  chat: 'M4 5h16v11H9l-5 4z',
  logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  plus: 'M12 5v14M5 12h14',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

interface IconProps {
  path: string;
  size?: number;
  className?: string;
}

export const Icon = ({ path, size = 18, className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={`flex-none ${className ?? ''}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={path} />
  </svg>
);
