import type { APIRoute } from 'astro';
import profile from '../data/profile.json';

export const GET: APIRoute = () => {
  const lines: string[] = [
    `# ${profile.name} — ${profile.role}`,
    '',
    `> ${profile.summary}`,
    '',
    '## Contact & Links',
    `- Email: ${profile.email}`,
    `- GitHub: ${profile.github}`,
    `- LinkedIn: ${profile.linkedin}`,
    `- Resume: ${profile.resumeUrl}`,
    '',
    '## Skills',
    ...profile.skills.map((s) => `- **${s.group}**: ${s.items}`),
    '',
    '## About',
    ...profile.about.map((s) => `- ${s}`),
    '',
    '## Projects',
    ...profile.projects.flatMap((p) => [
      `### ${p.title} (${p.dateLabel})`,
      `- Problem: ${p.problem}`,
      `- My Part: ${p.myPart}`,
      `- Tech: ${p.tech.join(', ')}`,
      `- Hardest Decision: ${p.hardestDecision}`,
      `- Result: ${p.result}`,
      `- Code: ${p.codeUrl}`,
      `- Live: ${p.liveUrl}`,
      '',
    ]),
    '## Experience & Education',
    ...profile.experience.flatMap((e) => [
      `### ${e.role} — ${e.organization} (${e.dateLabel})`,
      `- Built: ${e.built}`,
      `- Tools: ${e.tools.join(', ')}`,
      `- Result: ${e.result}`,
      '',
    ]),
    '## Achievements & Publications',
    ...profile.achievements.map((a) => `- **${a.title}** (${a.venue}, ${a.date}): ${a.summary}`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
