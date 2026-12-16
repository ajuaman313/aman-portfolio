const paths = {
  Link: 'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  Home: 'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
  Skills: 'M21 5l-5 5-3-3 5-5a6 6 0 0 0-8 7L3 16a3 3 0 0 0 5 5l7-8a6 6 0 0 0 6-8Z',
  Projects: 'M2 7V5a1 1 0 0 1 1-1h6l3 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z M2 10h20',
  Experience: 'M2 7h20v13H2Z M8 7V4h8v3M2 12q10 4 20 0M12 13v3',
  About: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
  Contact: 'M21 16V12a9 9 0 1 0-3 6.7M16 8v5a2.5 2.5 0 0 0 5 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  Resume: 'M11 21H4V3h10l5 5v3M13 3v6h6M18 13v9m-4-4 4 4 4-4',
  Achievements: 'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v6m-5 0h10',
  GitHub: 'M9 22v-4c-5 2-5-2-7-2m13 6v-4q0-2-1-2c5-.5 7-3 7-7q0-2-2-4l.1-3-4 1.6q-3-1-6 0L5 2l.1 3Q3 7 3 9c0 4 2 6.5 7 7q-1 0-1 2',
  LinkedIn: 'M3 3h18v18H3ZM7 10v7m0-10v.2M11 17v-7m0 3a3 3 0 0 1 6 0v4',
  Instagram: 'M8 2h8q6 0 6 6v8q0 6-6 6H8q-6 0-6-6V8q0-6 6-6M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 6h.1',
  Profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  Search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  Menu: 'M3 6h18M3 12h18M3 18h18',
  Close: 'M5 5l14 14M19 5 5 19',
  Reload: 'M21 10a9 9 0 1 0 0 5M21 4v6h-6',
  Arrow: 'M5 19 19 5M6 5h13v13',
  Pause: 'M8 5v14M16 5v14',
  Play: 'M6 4v16l13-8Z',
  Mail: 'M2 5h20v14H2ZM2 6l10 7 10-7',
}
export type SymbolName = keyof typeof paths
export function Icon({ name }: { name: SymbolName }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}
