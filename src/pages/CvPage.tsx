import { ArrowLeft, Globe, Mail, Printer } from 'lucide-react';
import { CONSTELLATION } from '../config/constellation';
import { SITE_CONFIG } from '../config/site';

interface CvPageProps {
  onBackHome: () => void;
}

export function CvPage({ onBackHome }: CvPageProps) {
  const { cv } = SITE_CONFIG;
  const headingName =
    cv.showRealName && cv.realName ? cv.realName : cv.displayAlias;

  return (
    <main className="relative z-10 mx-auto w-full max-w-[820px] px-4 pt-22 pb-16 print:m-0 print:max-w-none print:p-0">
      {/* Screen-only toolbar */}
      <div className="mb-4 flex items-center justify-between print:hidden">
        <button
          type="button"
          onClick={onBackHome}
          className="doki-capsule inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#1d1d1f] hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>返回首页</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1d1d1f] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3a3a3c]"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>打印 / 导出 A4 PDF</span>
        </button>
      </div>

      {/* Printable A4 Sheet */}
      <article className="doki-paper cv-sheet rounded-[26px] p-7 sm:p-10 print:rounded-none print:border-none print:bg-white print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1d1d1f]/12 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1d1d1f]">
              {headingName}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#3a3a3c]">
              {cv.role}
            </p>
          </div>

          <div className="space-y-1 text-right font-mono text-xs text-[#3a3a3c]">
            <div className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#3b82f6]" />
              <span>{SITE_CONFIG.email}</span>
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[#ff4d79]" />
              <span>{CONSTELLATION.portal.replace(/^https?:\/\//, '')}</span>
            </div>
          </div>
        </header>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-bold tracking-[0.16em] text-[#3b82f6] uppercase">
            Profile · 个人概述
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#2c2c2e]">
            {cv.summary}
          </p>
        </section>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-bold tracking-[0.16em] text-[#3b82f6] uppercase">
            Education · 教育背景
          </h2>
          <div className="mt-2.5 space-y-3">
            {cv.education.map((edu) => (
              <div
                key={edu.institution}
                className="flex flex-wrap items-baseline justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-bold text-[#1d1d1f]">
                    {edu.institution}
                  </div>
                  <div className="mt-0.5 text-xs text-[#3a3a3c]">
                    {edu.detail}
                  </div>
                </div>
                <span className="font-mono text-xs text-[#6e6e73]">
                  {edu.period}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-bold tracking-[0.16em] text-[#3b82f6] uppercase">
            Skills · 专业与技术能力
          </h2>
          <div className="mt-2.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {cv.skills.map((s) => (
              <div
                key={s.group}
                className="rounded-2xl border border-[#1d1d1f]/8 bg-white/75 p-4 print:border-slate-200 print:bg-white"
              >
                <div className="text-xs font-bold text-[#1d1d1f]">{s.group}</div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#3a3a3c]">
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-bold tracking-[0.16em] text-[#3b82f6] uppercase">
            Selected Projects · 代表实践
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {cv.projects.map((proj) => (
              <div key={proj.name}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1d1d1f]">
                    {proj.name}
                  </h3>
                  <span className="font-mono text-xs text-[#6e6e73]">
                    {proj.role}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#3a3a3c]">
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
