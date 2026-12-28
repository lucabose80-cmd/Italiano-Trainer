import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Clock, GraduationCap, Play, Square, Volume2, X } from 'lucide-react';
import { SPEAKING_KIND_LABELS } from '../data/speakingBank';
import type { LevelFocus, TtsSpeed } from '../types/italian';
import {
  averagePercent,
  createExam,
  EXAM_LEVELS,
  EXAM_MINUTES,
  EXAM_PASS_PERCENT,
  EXAM_SECTION_LABELS,
  EXAM_SECTIONS,
  getSectionQuestions,
  percentOf,
  writingPercent,
  type ExamListeningText,
  type ExamQuestion,
} from '../utils/examEngine';
import type { ExamLevel, ExamSectionId } from '../utils/examHistory';
import {
  addExamResult,
  clearExamRun,
  loadExamHistory,
  loadExamRun,
  saveExamHistory,
  saveExamRun,
  type ExamRun,
} from '../utils/examStorage';
import { triggerHaptic } from '../utils/haptics';
import { speakItalianDialogue, stopSpeaking } from '../utils/tts';
import { checkItalianWriting } from '../utils/writingCheck';
import { SpeakButton } from './SpeakButton';
import { formatTime, SpeakingTaskPanel, type SpeakingChecks } from './SpeakingTaskPanel';

interface ExamViewProps {
  defaultLevelFocus: LevelFocus;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompleteExam: (level: ExamLevel, percent: number) => void;
  onExit: () => void;
}

const NO_CHECKS: SpeakingChecks = [false, false, false];

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function countChecks(checks: SpeakingChecks | undefined): number {
  return (checks ?? NO_CHECKS).filter(Boolean).length;
}

/** Punkte eines Teils in Prozent; offene Fragen zählen als falsch. */
function sectionPercent(run: ExamRun, section: ExamSectionId): number {
  const { exam, answers, checks, texts } = run;
  if (section === 'writing') {
    const values = exam.writing.map((t) => writingPercent(countWords(texts[t.id] ?? ''), t.minWords, countChecks(checks[t.id])));
    return Math.round(values.reduce((sum, v) => sum + v, 0) / Math.max(1, values.length));
  }
  if (section === 'speaking') {
    const checked = exam.speaking.reduce((sum, t) => sum + countChecks(checks[t.id]), 0);
    return percentOf(checked, exam.speaking.length * 3);
  }
  const questions = getSectionQuestions(exam, section);
  return percentOf(questions.filter((q) => answers[q.key] === q.answer).length, questions.length);
}

export function ExamView({ defaultLevelFocus, hapticsEnabled, onRecordAnswer, onCompleteExam, onExit }: ExamViewProps) {
  const [run, setRun] = useState<ExamRun | null>(null);
  const [startLevel, setStartLevel] = useState<ExamLevel>(
    defaultLevelFocus === 'ALL' ? 'A1' : defaultLevelFocus === 'B2' ? 'B1' : defaultLevelFocus,
  );
  const topRef = useRef<HTMLDivElement>(null);
  const stage = run ? `${run.exam.id}-${run.sectionIdx}-${run.phase}` : 'start';

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' });
  }, [stage]);

  // Die Uhr läuft nur, solange ein Teil bearbeitet wird und die App sichtbar ist.
  const working = run?.phase === 'work';
  useEffect(() => {
    if (!working) return undefined;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setRun((prev) => (prev?.phase === 'work' ? { ...prev, seconds: prev.seconds + 1 } : prev));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [working]);

  // Antworten sofort sichern, die Uhr nur alle zehn Sekunden.
  const runRef = useRef(run);
  runRef.current = run;
  const tick = run ? Math.floor(run.seconds / 10) : 0;
  useEffect(() => {
    if (runRef.current && runRef.current.phase !== 'done') saveExamRun(runRef.current);
  }, [run?.answers, run?.texts, run?.checks, stage, tick]);

  const start = (level: ExamLevel, sections: ExamSectionId[]) => {
    const { exam, history } = createExam(level, sections, loadExamHistory());
    saveExamHistory(history);
    setRun({ exam, sectionIdx: 0, phase: 'work', answers: {}, texts: {}, checks: {}, seconds: 0, percents: {} });
  };

  if (!run) {
    return (
      <div ref={topRef} className="stack exam-top">
        <ExamStart level={startLevel} onChangeLevel={setStartLevel} onStart={start} onResume={(saved) => { setStartLevel(saved.exam.level); setRun(saved); }} onExit={onExit} />
      </div>
    );
  }

  const { exam } = run;
  const section = exam.sections[run.sectionIdx];
  const isLast = run.sectionIdx === exam.sections.length - 1;
  const reviewing = run.phase === 'review';
  const questions = getSectionQuestions(exam, section);
  const open = questions.filter((q) => !run.answers[q.key]).length;

  const answer = (key: string, choice: string) =>
    setRun((prev) => prev && { ...prev, answers: { ...prev.answers, [key]: choice } });
  const check = (id: string, checks: SpeakingChecks) =>
    setRun((prev) => prev && { ...prev, checks: { ...prev.checks, [id]: checks } });

  const submit = () => {
    stopSpeaking();
    for (const q of questions) {
      const given = run.answers[q.key];
      if (given) onRecordAnswer(q.key, given === q.answer);
    }
    setRun({ ...run, phase: 'review' });
  };

  const next = () => {
    stopSpeaking();
    if (section === 'writing') {
      for (const t of exam.writing) if (run.texts[t.id]) onRecordAnswer(`write:${t.id}`, countChecks(run.checks[t.id]) >= 2);
    }
    if (section === 'speaking') {
      for (const t of exam.speaking) if (countChecks(run.checks[t.id])) onRecordAnswer(`speak:${t.id}`, countChecks(run.checks[t.id]) >= 2);
    }
    const percents = { ...run.percents, [section]: sectionPercent(run, section) };
    if (!isLast) {
      setRun({ ...run, percents, sectionIdx: run.sectionIdx + 1, phase: 'work', seconds: 0 });
      return;
    }
    const total = averagePercent(percents);
    triggerHaptic(total >= EXAM_PASS_PERCENT ? 'success' : 'error', hapticsEnabled);
    addExamResult({ date: new Date().toISOString(), level: exam.level, percents });
    // Nur die ganze Prüfung zählt als Prüfungsergebnis der Stufe.
    if (exam.sections.length === EXAM_SECTIONS.length) onCompleteExam(exam.level, total);
    clearExamRun();
    setRun({ ...run, percents, phase: 'done' });
  };

  if (run.phase === 'done') {
    const total = averagePercent(run.percents);
    return (
      <div ref={topRef} className="stack exam-top">
        <article className="card stack">
          <span className="eyebrow">Ergebnis {exam.level}</span>
          <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
            {total} % {total >= EXAM_PASS_PERCENT ? 'Bestanden!' : 'Noch nicht bestanden'}
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Ab {EXAM_PASS_PERCENT} % gilt die Übung als bestanden. Schreiben und Sprechen beruhen auf deinem Selbstcheck.
          </p>
          {exam.sections.map((id) => (
            <div key={id} className="stack" style={{ gap: 4 }}>
              <div className="space-between" style={{ fontSize: '0.9rem' }}>
                <span>{EXAM_SECTION_LABELS[id]}</span>
                <strong>{run.percents[id] ?? 0} %</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill sage" style={{ width: `${run.percents[id] ?? 0}%` }} />
              </div>
            </div>
          ))}
          <div className="row-wrap">
            <button type="button" className="btn-primary" onClick={() => start(exam.level, exam.sections)}>
              Neue Prüfung <ChevronRight size={16} />
            </button>
            <button type="button" className="btn-secondary" onClick={() => setRun(null)}>
              Zur Auswahl
            </button>
          </div>
        </article>
      </div>
    );
  }

  const limit = EXAM_MINUTES[exam.level][section] * 60;
  return (
    <div ref={topRef} className="stack exam-top">
      <div className="space-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <span className="eyebrow">
            Prüfung {exam.level} · Teil {run.sectionIdx + 1} von {exam.sections.length}
          </span>
          <h1 className="display-title" style={{ fontSize: '1.5rem' }}>
            {EXAM_SECTION_LABELS[section]}
          </h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Prüfung unterbrechen" onClick={() => setRun(null)}>
          <X size={20} />
        </button>
      </div>
      <div className="row-wrap muted" style={{ fontSize: '0.84rem', gap: 6 }}>
        <Clock size={15} />
        {reviewing
          ? `Auswertung: ${sectionPercent(run, section)} %`
          : `${formatTime(run.seconds)} von ${formatTime(limit)}${run.seconds > limit ? ' (Richtzeit überschritten)' : ''}`}
      </div>

      {section === 'listening' &&
        exam.listening.map((text, i) => (
          <ListeningBlock key={text.id} index={i} text={text} answers={run.answers} reviewing={reviewing} onAnswer={answer} />
        ))}

      {section === 'reading' &&
        exam.reading.map((text, i) => (
          <article key={text.id} className="card stack">
            <div>
              <span className="badge crema">{text.genreDe}</span>
              <h2 style={{ margin: '6px 0 0', fontSize: '1.1rem' }}>
                {i + 1}. {text.title}
              </h2>
            </div>
            <div className="ticket-box" style={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>{text.textIt}</div>
            <div className="eyebrow">
              {text.task === 'matching' ? 'Welcher Text passt?' : text.task === 'cloze' ? 'Welches Wort passt?' : 'Fragen zum Text'}
            </div>
            <Questions questions={text.questions} answers={run.answers} reviewing={reviewing} onAnswer={answer} />
          </article>
        ))}

      {section === 'structure' && (
        <article className="card stack">
          <Questions questions={exam.structure} answers={run.answers} reviewing={reviewing} onAnswer={answer} />
        </article>
      )}

      {section === 'writing' &&
        exam.writing.map((task) => {
          const text = run.texts[task.id] ?? '';
          const hints = reviewing ? checkItalianWriting(text) : [];
          const checks = run.checks[task.id] ?? NO_CHECKS;
          return (
            <article key={task.id} className="card stack">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{task.titleDe}</h2>
                <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>{task.promptDe}</p>
              </div>
              <textarea
                className="text-input"
                aria-label="Dein Text"
                rows={task.minWords >= 40 ? 12 : 6}
                placeholder="Schreib deinen Text hier auf Italienisch…"
                value={text}
                readOnly={reviewing}
                style={{ resize: 'vertical', lineHeight: 1.5 }}
                onChange={(e) => {
                  const value = e.target.value;
                  setRun((prev) => prev && { ...prev, texts: { ...prev.texts, [task.id]: value } });
                }}
              />
              <div className="muted" style={{ fontSize: '0.8rem' }}>
                {countWords(text)} Wörter, Ziel: {task.minWords} bis {task.maxWords ?? task.minWords}
              </div>
              {reviewing && (
                <>
                  <div className="ticket-box" style={{ gap: 6 }}>
                    <div className="eyebrow">Fehlerprüfung</div>
                    {hints.length === 0 ? (
                      <div className="muted" style={{ fontSize: '0.84rem' }}>
                        {text.trim()
                          ? 'Keine typischen Fehler gefunden. Vergleiche auch mit der Musterlösung.'
                          : 'Du hast keinen Text geschrieben.'}
                      </div>
                    ) : (
                      hints.map((h) => (
                        <div key={`${h.found}-${h.hintDe}`} style={{ fontSize: '0.86rem' }}>
                          <strong style={{ color: 'var(--accent)' }}>{h.found}</strong>
                          {h.suggestion && <> besser: <strong>{h.suggestion}</strong></>}
                          <div className="muted" style={{ fontSize: '0.8rem' }}>{h.hintDe}</div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="ticket-box" style={{ gap: 6 }}>
                    <div className="space-between">
                      <strong style={{ fontSize: '0.82rem' }}>Musterlösung</strong>
                      <SpeakButton text={task.sampleIt} compact label="Vorlesen" />
                    </div>
                    <div style={{ fontSize: '0.94rem', lineHeight: 1.55 }}>{task.sampleIt}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>{task.sampleDe}</div>
                  </div>
                  <div className="stack" style={{ gap: 6 }}>
                    <div className="eyebrow">Selbstcheck: Was enthält dein Text?</div>
                    {task.checklistDe.map((label, idx) => (
                      <label key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                        <input
                          type="checkbox"
                          checked={checks[idx]}
                          disabled={!text.trim()}
                          onChange={(e) => {
                            const nextChecks: SpeakingChecks = [...checks];
                            nextChecks[idx] = e.target.checked;
                            check(task.id, nextChecks);
                          }}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </article>
          );
        })}

      {section === 'speaking' &&
        exam.speaking.map((task) => (
          <article key={task.id} className="card stack">
            <div>
              <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                <span className="badge crema">{SPEAKING_KIND_LABELS[task.kind]}</span>
                <span className="muted" style={{ fontSize: '0.78rem' }}>etwa {formatTime(task.seconds)} Minuten</span>
              </div>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{task.titleDe}</h2>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>{task.promptDe}</p>
            </div>
            <SpeakingTaskPanel task={task} checks={run.checks[task.id] ?? NO_CHECKS} onChangeChecks={(c) => check(task.id, c)} />
          </article>
        ))}

      {!reviewing && section !== 'speaking' ? (
        <button type="button" className="btn-primary" onClick={submit}>
          Teil abgeben{open > 0 ? ` (${open} offen)` : ''}
        </button>
      ) : (
        <button type="button" className="btn-primary" onClick={next}>
          {isLast ? 'Ergebnis ansehen' : `Weiter: ${EXAM_SECTION_LABELS[exam.sections[run.sectionIdx + 1]]}`}
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
}

interface ExamStartProps {
  level: ExamLevel;
  onChangeLevel: (level: ExamLevel) => void;
  onStart: (level: ExamLevel, sections: ExamSectionId[]) => void;
  onResume: (run: ExamRun) => void;
  onExit: () => void;
}

function ExamStart({ level, onChangeLevel, onStart, onResume, onExit }: ExamStartProps) {
  const [saved] = useState(loadExamRun);
  const [results] = useState(() => loadExamHistory().results);
  const minutes = EXAM_MINUTES[level];
  const total = EXAM_SECTIONS.reduce((sum, id) => sum + minutes[id], 0);
  const shown = results.filter((r) => r.level === level).slice(0, 5);

  return (
    <>
      <div className="space-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <span className="eyebrow">A1 bis B1</span>
          <h1 className="display-title" style={{ fontSize: '1.6rem' }}>Prüfungssimulation</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Prüfungssimulation schließen" onClick={onExit}>
          <X size={20} />
        </button>
      </div>
      <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
        Jede Prüfung wird neu zusammengestellt. Was du gerade hattest, kommt so schnell nicht wieder.
        Aufbau und Länge orientieren sich an CELI und CILS, es ist aber keine offizielle Prüfung.
      </p>

      {saved && (
        <article className="card stack">
          <strong>
            Angefangene Prüfung {saved.exam.level}: {EXAM_SECTION_LABELS[saved.exam.sections[saved.sectionIdx]]}
          </strong>
          <button type="button" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => onResume(saved)}>
            <Play size={16} /> Fortsetzen
          </button>
        </article>
      )}

      <div className="row-wrap" role="group" aria-label="Stufe">
        {EXAM_LEVELS.map((lv) => (
          <button key={lv} type="button" className={`chip ${level === lv ? 'active' : ''}`} onClick={() => onChangeLevel(lv)}>
            {lv}
          </button>
        ))}
      </div>

      <article className="card stack">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Ganze Prüfung {level}</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.88rem' }}>
            Fünf Teile, etwa {total} Minuten. Du kannst jederzeit unterbrechen und später weitermachen.
          </p>
        </div>
        <button
          type="button"
          className={saved ? 'btn-secondary' : 'btn-primary'}
          style={{ alignSelf: 'flex-start' }}
          onClick={() => onStart(level, EXAM_SECTIONS)}
        >
          <GraduationCap size={16} /> Neue Prüfung starten
        </button>
        {saved && <div className="muted" style={{ fontSize: '0.8rem' }}>Eine neue Prüfung ersetzt die angefangene.</div>}
      </article>

      <article className="card stack" style={{ gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Nur einen Teil üben</h2>
        {EXAM_SECTIONS.map((id) => (
          <button
            key={id}
            type="button"
            className="btn-secondary"
            style={{ justifyContent: 'space-between' }}
            onClick={() => onStart(level, [id])}
          >
            <span>{EXAM_SECTION_LABELS[id]}</span>
            <span className="muted" style={{ fontSize: '0.8rem' }}>etwa {minutes[id]} Min.</span>
          </button>
        ))}
      </article>

      {shown.length > 0 && (
        <article className="card stack" style={{ gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Letzte Ergebnisse {level}</h2>
          {shown.map((r) => {
            const ids = EXAM_SECTIONS.filter((id) => r.percents[id] !== undefined);
            return (
              <div key={r.date} className="space-between" style={{ fontSize: '0.88rem' }}>
                <span>
                  {new Date(r.date).toLocaleDateString('de-DE')} ·{' '}
                  {ids.length === EXAM_SECTIONS.length ? 'Ganze Prüfung' : ids.map((id) => EXAM_SECTION_LABELS[id]).join(', ')}
                </span>
                <strong>{averagePercent(r.percents)} %</strong>
              </div>
            );
          })}
        </article>
      )}
    </>
  );
}

interface QuestionsProps {
  questions: ExamQuestion[];
  answers: Record<string, string>;
  reviewing: boolean;
  onAnswer: (key: string, choice: string) => void;
}

/** Bis zur Abgabe lässt sich jede Antwort ändern; die Lösung erscheint erst danach. */
function Questions({ questions, answers, reviewing, onAnswer }: QuestionsProps) {
  return (
    <div className="stack" style={{ gap: 10 }}>
      {questions.map((q, i) => {
        const given = answers[q.key];
        return (
          <div key={q.key} className="ticket-box">
            <strong style={{ fontSize: '0.92rem' }}>
              {questions.length > 1 ? `${i + 1}. ` : ''}
              {q.promptDe}
            </strong>
            {q.promptIt && <div style={{ fontSize: '1rem' }}>{q.promptIt}</div>}
            <div className="row-wrap">
              {q.choices.map((c) => {
                const state = reviewing
                  ? c === q.answer ? 'sage' : c === given ? 'wrong' : ''
                  : c === given ? 'active' : '';
                return (
                  <button
                    key={c}
                    type="button"
                    className={`chip ${state}`}
                    style={{ textAlign: 'left' }}
                    aria-pressed={c === given}
                    disabled={reviewing}
                    onClick={() => onAnswer(q.key, c)}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
            {reviewing && (
              <div className="muted" style={{ fontSize: '0.82rem' }}>
                {given === q.answer ? '✓ Richtig! ' : given ? `✗ Richtig wäre: ${q.answer}. ` : `Nicht beantwortet. Richtig wäre: ${q.answer}. `}
                {q.explanationDe}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface ListeningBlockProps {
  index: number;
  text: ExamListeningText;
  answers: Record<string, string>;
  reviewing: boolean;
  onAnswer: (key: string, choice: string) => void;
}

function ListeningBlock({ index, text, answers, reviewing, onAnswer }: ListeningBlockProps) {
  const [playing, setPlaying] = useState(false);
  const [plays, setPlays] = useState(0);
  // Ein anderer Hörtext bricht die Ausgabe ab; nur der eigene letzte Start darf den Zustand ändern.
  const playRun = useRef(0);

  useEffect(() => () => stopSpeaking(), []);

  const stop = () => {
    playRun.current += 1;
    stopSpeaking();
    setPlaying(false);
  };
  const play = (speed: TtsSpeed) => {
    playRun.current += 1;
    const current = playRun.current;
    setPlaying(true);
    setPlays((n) => n + 1);
    speakItalianDialogue(text.lines, speed, () => {
      if (current === playRun.current) setPlaying(false);
    });
  };

  return (
    <article className="card stack">
      <div>
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
          {index + 1}. {text.titleDe}
        </h2>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.88rem' }}>{text.situationDe}</p>
      </div>
      <div className="row-wrap" style={{ alignItems: 'center' }}>
        {playing ? (
          <button type="button" className="btn-secondary" onClick={stop}>
            <Square size={15} /> Stoppen
          </button>
        ) : (
          <button type="button" className="btn-secondary" onClick={() => play('normal')}>
            <Volume2 size={16} /> Anhören
          </button>
        )}
        {!reviewing && (
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            {plays > 0 ? `${plays} Mal gehört. ` : ''}In der Prüfung hörst du den Text zweimal.
          </span>
        )}
      </div>
      {reviewing && (
        <div className="ticket-box" style={{ gap: 6, fontSize: '0.92rem', lineHeight: 1.55 }}>
          {text.lines.map((l, i) => (
            <div key={i}>
              {l.speaker && <strong>{l.speaker}: </strong>}
              {l.it}
            </div>
          ))}
        </div>
      )}
      <Questions questions={text.questions} answers={answers} reviewing={reviewing} onAnswer={onAnswer} />
    </article>
  );
}
