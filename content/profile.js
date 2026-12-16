// About-page data for Abhijit Singh.
//
// VERIFICATION RULE: anything with `verified: false` is NOT shown on the site.
// These items came with the original site build and could not be confirmed from the repo.
// Set `verified: true` only for items that are accurate, or edit/remove them.

export const profile = {
  name: 'Abhijit Singh',
  role: 'Security Operations Analyst',
  roles: ['Security Operations', 'Cybersecurity Writer', 'Educator'],
  location: 'Based in India · Working globally',
  intro: [
    'I work in a 24/7 Security Operations Center: triaging alerts, hunting threats, and writing detections that cut through noise. After years of explaining phishing and password hygiene to friends and family, I realised most security advice online is either too scary or too technical. So I started writing the kind of content I wish existed when I was starting out.',
    'This site is where two sides of my work meet: the serious, practical craft of defending organisations, and the patient, plain-English craft of helping regular people stay safe online. Both matter. Both belong here.',
  ],

  specializations: [
    { title: 'Security Operations', text: 'Alert triage, escalation and the day-to-day rhythm of a 24/7 SOC.' },
    { title: 'Threat Hunting', text: 'Hypothesis-driven hunts across Windows event logs and SIEM data.' },
    { title: 'Detection Engineering', text: 'Writing and tuning SPL and KQL detections that cut noise without losing signal.' },
    { title: 'Incident Response', text: 'Scoping, containment and clear handover notes when an alert turns real.' },
    { title: 'SIEM Engineering', text: 'Data sources, parsing and query performance in Splunk and Microsoft Sentinel.' },
    { title: 'Security Automation', text: 'Scripting enrichment and repetitive triage steps so analysts can focus on judgement.' },
    { title: 'Log Analysis', text: 'Reading raw telemetry: authentication, process, network and cloud sign-in logs.' },
  ],

  // Skill map: each skill links to the domains it supports. No proficiency scores by design.
  skillMap: {
    domains: ['Monitor', 'Detect', 'Investigate', 'Respond'],
    skills: [
      { name: 'Splunk', kind: 'Platform', domains: ['Monitor', 'Detect', 'Investigate'] },
      { name: 'Microsoft Sentinel', kind: 'Platform', domains: ['Monitor', 'Detect', 'Investigate', 'Respond'] },
      { name: 'KQL', kind: 'Language', domains: ['Detect', 'Investigate'] },
      { name: 'SIEM', kind: 'Practice', domains: ['Monitor', 'Detect'] },
      { name: 'Threat Hunting', kind: 'Practice', domains: ['Detect', 'Investigate'] },
      { name: 'MITRE ATT&CK', kind: 'Framework', domains: ['Detect', 'Investigate', 'Respond'] },
      { name: 'Incident Response', kind: 'Practice', domains: ['Investigate', 'Respond'] },
      { name: 'Log Analysis', kind: 'Practice', domains: ['Monitor', 'Investigate'] },
    ],
  },

  tools: ['Microsoft Sentinel', 'Splunk', 'CrowdStrike', 'Defender XDR', 'Wireshark', 'Nmap', 'VirusTotal', 'urlscan.io', 'MISP', 'ATT&CK Navigator', 'Sysmon', 'MSTICPy', 'Git', 'VS Code', 'Notion'],

  focus: [
    'Identity-based threat detection',
    'KQL detection engineering',
    'Purple-teaming MITRE ATT&CK coverage',
    'Writing the beginner guide I wish I had',
  ],

  // Career journey. Undated on purpose: add `when` (e.g. '2022') only with real dates.
  journey: [
    { when: null, title: 'Explaining security to friends and family', text: 'Answering the same phishing and password questions again and again showed how much plain-English guidance was missing.' },
    { when: null, title: 'Security Operations Analyst', text: 'Working in a 24/7 SOC: triaging alerts, hunting threats and writing detections.' },
    { when: null, title: 'Started Security Secrets', text: 'Publishing plain-English guides, SOC case studies and structured learning paths.' },
  ],

  // Hidden until verified (see rule at the top of this file).
  numbers: [
    { value: '500+', label: 'Alerts triaged', verified: false },
    { value: '3+', label: 'Years in SOC', verified: false },
    { value: '40+', label: 'Detections authored', verified: false },
    { value: '15+', label: 'Incident playbooks', verified: false },
  ],
  certifications: [
    { name: 'CompTIA Security+', note: 'Foundational security', verified: false },
    { name: 'CompTIA CySA+', note: 'Analyst-focused', verified: false },
    { name: 'Microsoft SC-200', note: 'Sentinel & Defender', verified: false },
    { name: 'BTL1 — Blue Team Level 1', note: 'Hands-on SOC', verified: false },
  ],

  funFacts: [
    'Runs on filter coffee and SIEM dashboards',
    "Currently re-reading The Cuckoo's Egg",
    'Debugs alerts to lo-fi beats',
    "Teaches cybersecurity to anyone who'll listen",
  ],
}

export const verifiedOnly = (items) => items.filter((i) => i.verified === true)
