export const profile = {
  name: 'Aaditya Srivastava',
  email: 'srivastavaaaditya3112@gmail.com',
  github: 'https://github.com/Aaditya311206',
  linkedin: 'https://www.linkedin.com/in/aaditya-srivastava-117285326/',
  resume: '/aaditya-srivastava-resume.pdf',
  resumeName: 'Aaditya-Srivastava-Resume.pdf',
  resumeHash: 'b9bafcd00bb4e65f7efcb8f34dde430f362acf79cab15ba66c8071ec7a8f689c',
  education: 'B.Tech in Computer Science Engineering · SRM Institute of Science and Technology · 2024–2028 · CGPA 9.23',
}

const certificate = (id: string) => 'https://drive.google.com/file/d/' + id + '/view'

export const experience = [
  {
    id: 'brit',
    date: 'May–July 2026', role: 'Full Stack Intern',
    organisation: 'Department of Atomic Energy, Board of Radiation & Isotope Technology (BRIT)',
    description: 'Contributed to internal software development and supported reporting tasks.',
  },
]

export const awards = [
  { name: 'Vision2Web Full Stack Hackathon', mark: '2nd', detail: 'Second place · 30 September 2026', url: certificate('1p-YprwSTJd7PU-L-pOqxlwyyuhiENmzd') },
  { name: 'Programming in Java', mark: 'Elite', detail: 'NPTEL Elite + Silver · IIT Kharagpur', url: certificate('1Rv41aFkSxE70fnuO6DJIoWMlV0bbj1kL') },
  { name: 'Fundamentals of Object Oriented Programming', mark: 'Elite', detail: 'NPTEL Elite + Silver · IIT Roorkee', url: certificate('1Iz1LEKpTFhtYyClyAWkDZv45cFxQuI7k') },
  { name: 'Guidewire Devtrails', mark: 'Round 2', detail: 'Advanced to the second round', url: certificate('1TAnzdOfUu04UX64VtWi8Bt0R2ygs71VM') },
  { name: 'Adobe India Hackathon', mark: 'Took part', detail: 'Online assessment participant', url: certificate('1avoSgsKI-K0xktO2RasC4E6VT-V1VA6U') },
]
