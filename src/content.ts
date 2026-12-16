// Fictional preview records. Replace before publishing.
export const skills = ['Embedded C', 'PCB Design', 'Python', 'ESP32', 'KiCad', 'I²C', 'C++', 'UART', 'MQTT', 'STM32', 'SPI', 'Git']
export const proficiency: [string, number][] = [
  ['Firmware development', 82], ['Circuit analysis', 78], ['PCB layout', 71], ['Signal processing', 64],
]
export const certifications = ['Embedded Systems Fundamentals', 'Digital Signal Processing']
export const projects = [
  {
    slug: 'field-node', title: 'Field Node', tags: ['ESP32', 'MQTT', 'C++'],
    summary: 'A low-power sensor node for tracking temperature and humidity.',
    detail: 'The node wakes at timed intervals, reads a sensor and sends measurements over Wi-Fi. A local queue holds readings when the connection drops. The design balances sampling frequency against battery life.',
    status: 'Completed', duration: '6 weeks', featured: true,
  },
  {
    slug: 'signal-desk', title: 'Signal Desk', tags: ['Python', 'NumPy', 'FFT'],
    summary: 'A desktop tool for exploring audio signals in the frequency domain.',
    detail: 'A waveform viewer pairs short clips with a spectrum plot. Switching between window functions reveals how spectral leakage changes the apparent strength of nearby tones.',
    status: 'In progress', duration: '4 weeks', featured: true,
  },
  {
    slug: 'bench-meter', title: 'Bench Meter', tags: ['STM32', 'KiCad', 'I²C'],
    summary: 'A compact current monitor for electronics workbenches.',
    detail: 'A dedicated sensing board streams measurements to a microcontroller. The display shows instantaneous readings alongside a moving average, with calibration offsets stored locally.',
    status: 'Completed', duration: '8 weeks', featured: false,
  },
  {
    slug: 'light-trace', title: 'Light Trace', tags: ['Embedded C', 'SPI', 'Python'],
    summary: 'A daylight logger that records changes in indoor light levels.',
    detail: 'A light sensor and real-time clock create timestamped samples on removable storage. A Python script groups readings by day to compare different locations in a room.',
    status: 'Completed', duration: '3 weeks', featured: false,
  },
]
export type NamedLink = { name: string, url: string }
export type Project = typeof projects[number] & { summaryMarks?: Mark[], detailMarks?: Mark[], github?: string, links?: NamedLink[] }
export const socials = {
  GitHub: 'https://github.com/ajuaman313',
  LinkedIn: 'https://www.linkedin.com/',
  Instagram: 'https://www.instagram.com/',
}

export const sample = {
  skills, proficiency, certifications, projects, socials,
  sample: true,
  profile: {
    name: 'Aman', title: 'Electronics and Communication Engineer',
    interests: ['Embedded Systems', 'IoT & Hardware', 'Firmware'],
    introduction: 'I build circuits and write firmware, exploring how sensors and software can bring everyday objects to life.',
    biography: 'I’m Aman. I like following a signal from a sensor, through a circuit and into software. I use small prototypes to explore how these parts work together.',
    focus: 'Low-power sensing, firmware testing and designing compact circuit boards.',
    availability: 'Availability not set', email: 'aman@example.com',
  },
  education: [
    { dates: '2022 – 2026', title: 'Electronics and Communication Engineering', institution: 'Example Institute of Technology' },
    { dates: '2020 – 2022', title: 'Science and Mathematics', institution: 'Example Secondary School' },
  ],
  experience: [
    { dates: 'June – August 2025', role: 'Embedded systems intern', organisation: 'Sample Electronics Lab', description: 'Prototyped a wireless sensor board and wrote firmware to log readings during bench tests.' },
    { dates: 'January – May 2025', role: 'Student project team member', organisation: 'Example Engineering Club', description: 'Designed a light sensor circuit and documented the calibration procedure for other students.' },
  ],
  achievements: [] as { title: string, description: string, date: string }[],
}

export type ProficiencyGroup = { name: string, ratings: typeof proficiency }
export type Portfolio = Omit<typeof sample, 'education' | 'projects' | 'experience' | 'achievements'> & {
  education: (typeof sample.education[number] & { description?: string, marks?: Mark[] })[]
  introMarks?: Mark[]
  bioMarks?: Mark[]
  focusMarks?: Mark[]
  focusAreas?: {title:string,description:string,marks?:Mark[]}[]
  motion?: { intensity:number, speed:number }
  messages?: string[]
  messageColor?: Tone
  captions?: Partial<Record<string,{text:string,color:Tone}>>
  stats?: {value:string,label:string}[]
  projects: Project[]
  proficiencyGroups?: ProficiencyGroup[]
  fonts?: { display: 'Syne' | 'Inter', body: 'Inter' | 'system-ui' }
  greeting?: string
  contact?: string
  contactLinks?: NamedLink[]
  experience: (typeof sample.experience[number] & { link?: string })[]
  achievements: (typeof sample.achievements[number] & { marks?: Mark[], link?: string })[]
  certificateLinks?: string[]
}

export const tones = ['Lavender','Mint','Sky','Sand'] as const
export type Tone = typeof tones[number]
export type Mark = { start:number, end:number, color:Tone }

export function homeStats(d:Portfolio) {
  return d.stats ?? [
    {value:String(d.projects.length),label:'Projects'},
    {value:String(d.experience.length),label:'Experience entries'},
    {value:'∞',label:'Always curious'},
  ]
}
export const homeMessages = (d:Portfolio) => d.messages ?? d.profile.interests.slice(0,6).map(s=>s.slice(0,60))

export function focusAreas(d:Portfolio) {
  return d.focusAreas ?? (d.profile.focus ? [{title:'', description:d.profile.focus, marks:d.focusMarks}] : [])
}
