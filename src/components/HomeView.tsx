import { Award, BookOpen, Coffee, Flame, MessageCircle, Play, Sparkles } from 'lucide-react';
import { MODULES } from '../data/modules';
import { CoreCefrLevel, DailyStats, LevelFocus, SrsEntry } from '../types/italian';
import { getLevelReadiness, getModuleProgress } from '../utils/srsEngine';

interface HomeViewProps {
  todayStats: DailyStats;
  dailyGoal: number;
  streakDays: number;
  targetLevel: LevelFocus;
  passedChecks: CoreCefrLevel[];
  srs: Record<string, SrsEntry>;
  activeMenuCount: number;
  onChangeTargetLevel: (level: LevelFocus) => void;
  onStartDailyMix: (moduleId?: string) => void;
  onStartLevelCheck: (level: CoreCefrLevel) => void;
  onOpenOrderSim: () => void;
  onOpenSmalltalk: () => void;
  onOpenGrammar: () => void;
  onOpenMenu: () => void;
}

export function HomeView({
  todayStats,
  dailyGoal,
  streakDays,
  targetLevel,
  passedChecks,
  srs,
  activeMenuCount,
  onChangeTargetLevel,
  onStartDailyMix,
  onStartLevelCheck,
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

  const a1 = getLevelReadiness('A1', srs);
  const a2 = getLevelReadiness('A2', srs);
  const a1Modules = MODULES.filter((m) => m.level === 'A1');
  const a2Modules = MODULES.filter((m) => m.level === 'A2');

  const focusLabel =
    targetLevel === 'A1' ? 'Fokus: A1' : targetLevel === 'A2' ? 'Fokus: A2' : 'A1 + A2';

  const orderedGroups =
    targetLevel === 'A2'
      ? [
          { level: 'A2' as const, title: 'Stufe A2 (6 Module)', items: a2Modules },
          { level: 'A1' as const, title: 'Stufe A1 (6 Module)', items: a1Modules },
        ]
      : [
          { level: 'A1' as const, title: 'Stufe A1 (6 Module)', items: a1Modules },
          { level: 'A2' as const, title: 'Stufe A2 (6 Module)', items: a2Modules },
        ];

  return (
    <div className="stack" style={{ gap: 22 }}>
      <section className="hero-card">
        <div className="space-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="stack" style={{ gap: 6 }}>
            <span className="eyebrow">A1 → A2 · Kaffeebar &amp; Alltag</span>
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

        <div className="space-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="segmented" role="group" aria-label="Lernfokus">
            {([
              ['A1', 'Fokus: A1'],
              ['A1_A2', 'A1 + A2'],
              ['A2', 'Fokus: A2'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={targetLevel === id ? 'active' : ''}
                onClick={() => onChangeTargetLevel(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="row-wrap">
            <button type="button" className="btn-primary" onClick={() => onStartDailyMix()}>
              <Play size={16} />
              <span>Tages-Mix ({focusLabel})</span>
            </button>
            <button type="button" className="btn-secondary" onClick={onOpenOrderSim}>
              <Coffee size={16} />
              <span>Bestell-Simulator</span>
            </button>
          </div>
        </div>
      </section>

      {/* A1 & A2 Meilenstein-Karten */}
      <section className="stack" style={{ gap: 10 }}>
        <div className="eyebrow">Dein Weg zu A1 &amp; A2</div>
        <div className="module-grid">
          {([a1, a2] as const).map((st) => {
            const passed = passedChecks.includes(st.level);
            return (
              <article key={st.level} className="card stack" style={{ gap: 10 }}>
                <div className="space-between">
                  <div className="row" style={{ gap: 8 }}>
                    <span className="badge accent">Stufe {st.level}</span>
                    {passed && (
                      <span className="badge sage">
                        <Award size={12} /> Bestanden
                      </span>
                    )}
                  </div>
                  <strong style={{ fontSize: '0.9rem' }}>{st.percent}%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill sage" style={{ width: `${st.percent}%` }} />
                </div>
                <div className="muted" style={{ fontSize: '0.8rem' }}>
                  Vokabeln {st.vocabLearned}/{st.vocabTotal} · Grammatik {st.grammarLearned}/{st.grammarTotal} · Dialoge {st.dialoguesLearned}/{st.dialoguesTotal}
                </div>
                <button
                  type="button"
                  className={passed ? 'btn-secondary' : 'btn-primary'}
                  style={{ minHeight: 38, fontSize: '0.84rem' }}
                  onClick={() => onStartLevelCheck(st.level)}
                >
                  <Award size={15} />
                  <span>{st.level}-Check starten (15 Aufgaben)</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="stack" style={{ gap: 10 }}>
        <div className="eyebrow">Trainingsmodi</div>
        <div className="quick-grid">
          <button type="button" className="quick-tile" onClick={onOpenOrderSim}>
            <Coffee size={20} color="var(--accent)" />
            <strong>Bestell- &amp; Hör-Simulator</strong>
            <span>{activeMenuCount} Produkte · A1/A2-Modus</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenSmalltalk}>
            <MessageCircle size={20} color="var(--sage)" />
            <strong>Smalltalk &amp; Reaktionen</strong>
            <span>Lei vs. tu · 16 Situationen</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenGrammar}>
            <BookOpen size={20} color="var(--crema)" />
            <strong>Grammatik &amp; Verben</strong>
            <span>12 Regeln + 16 Verb-Trainer</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenMenu}>
            <Sparkles size={20} color="var(--accent)" />
            <strong>Unsere Speisekarte</strong>
            <span>Produkte &amp; Preise selbst pflegen</span>
          </button>
        </div>
      </section>

      {orderedGroups.map((group) => (
        <section key={group.level} className="stack" style={{ gap: 10 }}>
          <div className="eyebrow">{group.title}</div>
          <div className="module-grid">
            {group.items.map((mod) => {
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
      ))}
    </div>
  );
}
