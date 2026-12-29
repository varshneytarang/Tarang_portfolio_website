import type { APIRoute } from 'astro';
import profile from '../data/profile.json';
import { SITE_URL } from '../../astro.config.mjs';

export const GET: APIRoute = () => {
  const base = SITE_URL.replace(/\/$/, '');
  const lines = [
    `# ${profile.name}`,
    `${profile.role} | IIIT Naya Raipur (CGPA 9.0/10, 2027) | ${profile.email}`,
    `Resume: ${base}${profile.resumeUrl}`,
    `GitHub: ${profile.github}`,
    `LinkedIn: ${profile.linkedin}`,
    `Projects: City Governance Multi-Agent AI (<2s), MailWise (-60% API volume), Web QA RAG Extension`,
    `Research: AdaptSRNet (LION20 Springer LNCS), TreadSmart (ICISS 2026 Springer LNNS)`,
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
