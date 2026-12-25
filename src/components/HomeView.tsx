import { BookOpen, Coffee, Flame, MessageCircle, Play, Sparkles } from 'lucide-react';
import { MODULES } from '../data/modules';
import { DailyStats, SrsEntry } from '../types/italian';
import { getModuleProgress } from '../utils/srsEngine';

interface HomeViewProps {
  todayStats: DailyStats;
  dailyGoal: number;
  streakDays: number;
  srs: Record<string, SrsEntry>;
  activeMenuCount: number;
  onStartDailyMix: (moduleId?: string) => void;
  onOpenOrderSim: () => void;
  onOpenSmalltalk: () => void;
  onOpenGrammar: () => void;
  onOpenMenu: () => void;
}

export function HomeView({
  todayStats,
  dailyGoal,
  streakDays,
  srs,
  activeMenuCount,
  onStartDailyMix,
  onOpenOrderSim,
  onOpenSmalltalk,
  onOpenGrammar,
  onOpenMenu,
}: HomeViewProps) {
  const goalPct = Math.min(100, Math.round((todayStats.answered / Math.max(1, dailyGoal)) * 100));
  const goalDone = todayStats.answered >= dailyGoal;
  const accuracy =
    todayStats.answered > 0
      ? Math.round((todayStats.correct / todayStats.answered) * 100)
      : 0;

  return (
    <div className="stack" style={{ gap: 22 }}>
      <section className="hero-card">
        <div className="space-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="stack" style={{ gap: 6 }}>
            <span className="eyebrow">A1 → B1 · Kaffeebar &amp; Alltag</span>
            <h1 className="display-title">
              {goalDone ? 'Bravissimo! Tagesziel erreicht.' : 'Ciao! Bereit für heute?'}
            </h1>
            <p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
              {todayStats.answered} von {dailyGoal} Aufgaben geschafft
              {todayStats.answered > 0 ? ` · ${accuracy}% richtig` : ''}
            </p>
          </div>
          <span className="badge crema" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
            <Flame size={14} /> {streakDays} {streakDays === 1 ? 'Tag' : 'Tage'} Streak
          </span>
        </div>

        <div className="progress-track" aria-label={`Tagesziel: ${goalPct}%`}>
          <div className={`progress-fill ${goalDone ? 'sage' : ''}`} style={{ width: `${goalPct}%` }} />
        </div>

        <div className="row-wrap">
          <button type="button" className="btn-primary" onClick={() => onStartDailyMix()}>
            <Play size={16} />
            <span>Tages-Mix starten (10 Aufgaben)</span>
          </button>
          <button type="button" className="btn-secondary" onClick={onOpenOrderSim}>
            <Coffee size={16} />
            <span>Bestell-Simulator</span>
          </button>
        </div>
      </section>

      <section className="stack" style={{ gap: 10 }}>
        <div className="eyebrow">Trainingsmodi</div>
        <div className="quick-grid">
          <button type="button" className="quick-tile" onClick={onOpenOrderSim}>
            <Coffee size={20} color="var(--accent)" />
            <strong>Bestell- &amp; Hör-Simulator</strong>
            <span>{activeMenuCount} Produkte aus eurer Karte aktiv</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenSmalltalk}>
            <MessageCircle size={20} color="var(--sage)" />
            <strong>Smalltalk &amp; Reaktionen</strong>
            <span>Lei vs. tu mit Audio &amp; Satz-Puzzle</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenGrammar}>
            <BookOpen size={20} color="var(--crema)" />
            <strong>Grammatik &amp; Verben</strong>
            <span>Kompakt auf Deutsch + Übungen</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenMenu}>
            <Sparkles size={20} color="var(--accent)" />
            <strong>Unsere Speisekarte</strong>
            <span>Produkte &amp; Preise selbst pflegen</span>
          </button>
        </div>
      </section>

      <section className="stack" style={{ gap: 10 }}>
        <div className="space-between">
          <div className="eyebrow">Lernpfad (12 Module)</div>
        </div>
        <div className="module-grid">
          {MODULES.map((mod) => {
            const prog = getModuleProgress(mod.id, srs);
            return (
              <article key={mod.id} className="card stack" style={{ gap: 10 }}>
                <div className="space-between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                      <span className="badge accent">{mod.level}</span>
                      <span className="badge">
                        {mod.track === 'kaffeebar'
                          ? 'Kaffeebar'
                          : mod.track === 'smalltalk'
                            ? 'Smalltalk'
                            : mod.track === 'grammatik'
                              ? 'Grammatik'
                              : 'Alltag'}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1rem' }}>{mod.title}</h3>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>{mod.subtitle}</div>
                  </div>
                  <span className="muted" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                    {prog.percent}%
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill sage" style={{ width: `${prog.percent}%` }} />
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: 38, fontSize: '0.84rem' }}
                  onClick={() => onStartDailyMix(mod.id)}
                >
                  Modul üben ({prog.learned}/{prog.total})
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
