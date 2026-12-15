export interface ProjectItem {
  id: string;
  title: string;
  tags: string[];
  summary: string[];
  status?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EducationActivityItem {
  title: string;
  detail: string;
  period?: string;
}

export const HERO_CONTENT = {
  name: 'Mintoprabhu J',
  headline: 'I design antennas and build embedded hardware.',
  intro:
    'B.Tech Electronics and Communication Engineering student at CHRIST (Deemed to be University), Bengaluru. Looking for an internship in RF, embedded systems or automation.',
  primaryCta: 'See my projects',
  secondaryCta: 'Email me',
  portraitSrc: '/portrait.webp',
  portraitFallbackSrc: '/portrait.jpg',
  portraitAlt:
    'Portrait of Mintoprabhu J, Electronics and Communication Engineering student',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'thermoshield',
    title: 'ThermoShield',
    tags: ['ESP32', 'Sensors'],
    status: 'In progress',
    summary: [
      'Heatwave cooling controller for metal-roofed bus stops that senses roof heat and humidity.',
      'Chooses mist cooling in dry air and fan cooling in humid air, automatically.',
      'Uses an MLX90614 infrared sensor, a DHT22 and a float switch; shows alerts on a display and speaker, and sends SMS through a GSM module.',
    ],
  },
  {
    id: '6g-antenna',
    title: '6G Antenna Design',
    tags: ['ANSYS HFSS'],
    summary: [
      'Designed a 7.2 GHz wheel antenna for 6G applications, as part of a team.',
      'Added an artificial magnetic conductor (AMC) structure to improve performance.',
      'Simulated the design and checked S11, VSWR, gain and radiation patterns.',
    ],
  },
  {
    id: 'sign-language-speech',
    title: 'Sign Language to Speech',
    tags: ['ESP32', 'Flex sensors', 'MPU6050'],
    summary: [
      'Wearable device that turns hand gestures into speech.',
      'Built the mobile app for Bluetooth communication and demonstrated the prototype to faculty.',
    ],
  },
  {
    id: 'smart-classroom',
    title: 'Smart Classroom Automation',
    tags: ['ESP32', 'Relays', 'Sensors'],
    summary: [
      'Prototype that switches classroom lights and fans automatically, connected to a mobile app.',
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'RF and simulation',
    items: [
      'ANSYS HFSS and Mechanical',
      'MATLAB and Simulink',
      'LTspice',
      'SolidWorks',
    ],
  },
  {
    category: 'Embedded and hardware',
    items: [
      'ESP32',
      'Arduino',
      'Relays',
      'DC motors and drivers',
      'Power supplies',
      'Sensor interfacing',
      'Circuit troubleshooting',
    ],
  },
  {
    category: 'Programming',
    items: ['C', 'C++', 'Python'],
  },
];

export const EXPERIENCE_ITEM = {
  role: 'Research Intern',
  organization: 'RF and Microwave Research Lab, CHRIST (Deemed to be University)',
  period: 'May 2026',
  description:
    'Worked on an AMC-integrated antenna for 6G research, designed the 7.2 GHz wheel antenna in HFSS, and helped prepare a research paper (submission pending).',
};

export const EDUCATION_ACTIVITIES: EducationActivityItem[] = [
  {
    title: 'B.Tech ECE, CHRIST (Deemed to be University)',
    period: '2024 to 2028',
    detail:
      'Undergraduate coursework focused on electromagnetics, microwave engineering, embedded microcontrollers, and hardware systems.',
  },
  {
    title: 'IEEE Student Branch member',
    period: '2025',
    detail:
      'Active student member participating in technical workshops and hardware-focused engineering events.',
  },
  {
    title: '24-hour IEEE robotics hackathon',
    detail:
      'Built the hardware and mechanical parts of a terrain-adaptive robot.',
  },
  {
    title: 'Languages',
    detail: 'English (fluent), Tamil (fluent), Kannada (basic).',
  },
];

export const CONTACT_INFO = {
  email: 'mintoprabhu.j@gmail.com',
  github: 'https://github.com/jmintoprabhu-crypto/Minto',
  linkedin: 'https://linkedin.com/in/mintoprabhu-j',
};
