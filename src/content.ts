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
export type Project = typeof projects[number]
export const socials = {
  GitHub: 'https://github.com/ajuaman313',
  LinkedIn: 'https://www.linkedin.com/',
  Instagram: 'https://www.instagram.com/',
}
