import type { Exam } from './examEngine';
import { emptyExamHistory, type ExamHistory, type ExamResult, type ExamSectionId } from './examHistory';

const HISTORY_KEY = 'italiano_exam_history_v1';
const RUN_KEY = 'italiano_exam_run_v1';
const MAX_RESULTS = 30;

/** Eine angefangene Prüfung; sie übersteht das Schließen der App. */
export interface ExamRun {
  exam: Exam;
  sectionIdx: number;
  phase: 'work' | 'review' | 'done';
  answers: Record<string, string>;
  texts: Record<string, string>;
  checks: Record<string, [boolean, boolean, boolean]>;
  seconds: number;
  percents: Partial<Record<ExamSectionId, number>>;
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Prüfungsstand konnte nicht gespeichert werden:', err);
  }
}

export function loadExamHistory(): ExamHistory {
  return { ...emptyExamHistory(), ...read<Partial<ExamHistory>>(HISTORY_KEY) };
}

export function saveExamHistory(history: ExamHistory): void {
  write(HISTORY_KEY, history);
}

export function addExamResult(result: ExamResult): void {
  const history = loadExamHistory();
  saveExamHistory({ ...history, results: [result, ...history.results].slice(0, MAX_RESULTS) });
}

export function loadExamRun(): ExamRun | null {
  const run = read<ExamRun>(RUN_KEY);
  return run?.exam?.sections?.length ? run : null;
}

export function saveExamRun(run: ExamRun): void {
  write(RUN_KEY, run);
}

export function clearExamRun(): void {
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    // Ohne Speicherzugriff gibt es auch nichts zu löschen.
  }
}

export function clearExamData(): void {
  clearExamRun();
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Siehe oben.
  }
}

/** Erzeugt eine Aufgabe und merkt sich, was dran war. */
export function nextFromHistory<T>(create: (history: ExamHistory) => { item: T; history: ExamHistory }): T {
  const { item, history } = create(loadExamHistory());
  saveExamHistory(history);
  return item;
}
