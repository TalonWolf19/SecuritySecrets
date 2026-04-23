import BentoCard from '@/components/bento-card'
import { Pill } from '@/components/pill'
import { GradientButton } from '@/components/gradient-button'
import { Award, Wrench, Target, Smile, Activity, MapPin } from 'lucide-react'

export const metadata = { title: 'About — Security Secrets' }

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-20">
      <header className="mb-10 fade-in-up">
        <Pill variant="accent" className="mb-4">About</Pill>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">Practitioner by day. <span className="gradient-text">Educator by night.</span></h1>
      </header>

      <div className="grid grid-cols-12 auto-rows-[minmax(160px,auto)] gap-4">
        {/* Bio */}
        <BentoCard className="col-span-12 lg:col-span-8 lg:row-span-2 fade-in-up delay-100" padding="p-8 sm:p-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4F8EF7] to-[#9B59F5] flex items-center justify-center text-white font-semibold text-lg">S</div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Security Operations Analyst</div>
              <div className="text-sm text-slate-300">Writer · Educator</div>
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-white">Hi, I'm the analyst behind Security Secrets.</h2>
          <p className="text-slate-400 mt-4 leading-relaxed">
            I work in a 24/7 Security Operations Center — triaging alerts, hunting threats, and writing detections that cut through noise. After years of explaining phishing and password hygiene to friends and family, I realised most security advice online is either too scary or too technical. So I started writing the kind of content I wish existed when I was starting out.
          </p>
          <p className="text-slate-400 mt-4 leading-relaxed">
            This site is where two sides of my work meet: the serious, practical craft of defending organisations, and the patient, plain-English craft of helping regular people stay safe online. Both matter. Both belong here.
          </p>
          <div className="mt-6 inline-flex items-center gap-1.5 text-xs text-slate-400"><MapPin className="w-3.5 h-3.5" /> Based in India · Working globally</div>
        </BentoCard>

        {/* By the numbers */}
        <BentoCard className="col-span-12 sm:col-span-6 lg:col-span-4 fade-in-up delay-200" topGradient>
          <div className="flex items-center gap-2 text-xs text-violet-300 mb-3"><Smile className="w-3.5 h-3.5" /> By the numbers</div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {[
              ['500+', 'Alerts triaged'],
              ['3+', 'Years in SOC'],
              ['40+', 'Detections authored'],
              ['15+', 'Incident playbooks'],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="text-2xl sm:text-3xl font-semibold gradient-text">{n}</div>
                <div className="text-xs text-slate-400 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </BentoCard>

        {/* Current focus */}
        <BentoCard className="col-span-12 sm:col-span-6 lg:col-span-4 fade-in-up delay-300">
          <div className="flex items-center gap-2 text-xs text-blue-300 mb-3"><Target className="w-3.5 h-3.5" /> Current focus</div>
          <ul className="text-sm text-slate-300 space-y-2 mt-2">
            <li className="flex gap-2"><span className="text-violet-400">→</span>Identity-based threat detection</li>
            <li className="flex gap-2"><span className="text-violet-400">→</span>KQL detection engineering</li>
            <li className="flex gap-2"><span className="text-violet-400">→</span>Purple-teaming MITRE ATT&CK coverage</li>
            <li className="flex gap-2"><span className="text-violet-400">→</span>Writing the beginner guide I wish I had</li>
          </ul>
        </BentoCard>

        {/* Skills */}
        <BentoCard className="col-span-12 lg:col-span-6 fade-in-up delay-400">
          <div className="flex items-center gap-2 text-xs text-violet-300 mb-3"><Activity className="w-3.5 h-3.5" /> Skills</div>
          <div className="flex flex-wrap gap-1.5">
            {['Threat Hunting', 'Detection Engineering', 'Incident Response', 'Log Analysis', 'SIEM Engineering', 'SOAR Playbooks', 'Threat Intel', 'MITRE ATT&CK', 'Phishing Analysis', 'Malware Triage', 'KQL', 'SPL', 'Python Scripting', 'Regex', 'Writing & Teaching'].map((s) => (
              <Pill key={s} variant="glow">{s}</Pill>
            ))}
          </div>
        </BentoCard>

        {/* Tools */}
        <BentoCard className="col-span-12 lg:col-span-6 fade-in-up delay-500">
          <div className="flex items-center gap-2 text-xs text-blue-300 mb-3"><Wrench className="w-3.5 h-3.5" /> Tools I use daily</div>
          <div className="flex flex-wrap gap-1.5">
            {['Microsoft Sentinel', 'Splunk', 'CrowdStrike', 'Defender XDR', 'Wireshark', 'Nmap', 'VirusTotal', 'urlscan.io', 'MISP', 'ATT&CK Navigator', 'Sysmon', 'MSTICPy', 'Git', 'VS Code', 'Notion'].map((t) => (
              <Pill key={t}>{t}</Pill>
            ))}
          </div>
        </BentoCard>

        {/* Certifications */}
        <BentoCard className="col-span-12 lg:col-span-8 fade-in-up delay-500">
          <div className="flex items-center gap-2 text-xs text-emerald-300 mb-3"><Award className="w-3.5 h-3.5" /> Certifications</div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              ['CompTIA Security+', 'Foundational security'],
              ['CompTIA CySA+', 'Analyst-focused'],
              ['Microsoft SC-200', 'Sentinel & Defender'],
              ['BTL1 — Blue Team Level 1', 'Hands-on SOC'],
            ].map(([n, d]) => (
              <div key={n} className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="text-sm font-medium text-white">{n}</div>
                <div className="text-xs text-slate-500 mt-0.5">{d}</div>
              </div>
            ))}
          </div>
        </BentoCard>

        {/* Fun facts */}
        <BentoCard className="col-span-12 lg:col-span-4 fade-in-up delay-500" topGradient>
          <div className="flex items-center gap-2 text-xs text-violet-300 mb-3"><Smile className="w-3.5 h-3.5" /> Fun facts</div>
          <ul className="text-sm text-slate-300 space-y-2">
            <li>☕ Runs on filter coffee & SIEM dashboards</li>
            <li>📚 Currently re-reading The Cuckoo's Egg</li>
            <li>🎧 Debugs alerts to lo-fi beats</li>
            <li>🌱 Teaches cybersecurity to anyone who'll listen</li>
          </ul>
        </BentoCard>
      </div>

      <div className="mt-10 flex justify-center">
        <GradientButton href="/contact">Get in touch</GradientButton>
      </div>
    </div>
  )
}
