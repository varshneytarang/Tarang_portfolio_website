import type { APIRoute } from 'astro';
import profile from '../data/profile.json';
import { SITE_URL } from '../../astro.config.mjs';

export const GET: APIRoute = () => {
  const base = SITE_URL.replace(/\/$/, '');
  const lines = [
    `# ${profile.name} — ${profile.role}`,
    '',
    `> ${profile.summary}`,
    '',
    '## Key Links',
    `- [Portfolio Home](${base}/): Full-stack, systems, and AI engineering portfolio of ${profile.name}.`,
    `- [Full Markdown Context](${base}/llms-full.txt): Complete structured resume, projects, and FAQ for AI assistants.`,
    `- [Resume PDF](${base}${profile.resumeUrl}): Text-based downloadable resume.`,
    `- [GitHub](${profile.github}): Open-source repositories including City Governance Multi-Agent AI and Web QA RAG.`,
    `- [LinkedIn](${profile.linkedin}): Professional profile and experience history.`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
