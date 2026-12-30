import { LevelFocus, SrsEntry } from '../types/italian';
import { findMissing, Knowledge, Requirement } from '../utils/wordKnowledge';

/** Längere Listen klappt man selbst auf, sonst verdecken sie die Aufgabe. */
const MAX_VISIBLE = 6;

interface NewWordsHintProps {
  requirement: Requirement | null;
  srs: Record<string, SrsEntry>;
  focus: LevelFocus;
}

/** Beim freien Üben: nennt Wörter (mit Übersetzung) und Zeitformen einer Aufgabe, die noch in keiner Lektion vorkamen. */
export function NewWordsHint({ requirement, srs, focus }: NewWordsHintProps) {
  if (!requirement) return null;
  const { needs } = findMissing(requirement, new Knowledge(srs, focus));
  const words = needs.filter((n) => n.kind === 'vocab');
  const tenses = needs.filter((n) => n.kind === 'tense').map((n) => n.unit.name);
  if (words.length === 0 && tenses.length === 0) return null;
  const tenseHint = tenses.length > 0 && (
    <p className="muted" style={{ margin: 0, fontSize: '0.82rem' }}>
      <strong>Neue Zeitformen:</strong> {tenses.join(' · ')}
    </p>
  );
  if (words.length === 0) return tenseHint;
  const list = words.map(({ item }, i) => (
    <span key={item.id}>
      {i > 0 && ' · '}
      <span lang="it">{item.it}</span> = {item.de}
    </span>
  ));
  if (words.length > MAX_VISIBLE) {
    return (
      <>
        {tenseHint}
        <details className="muted" style={{ fontSize: '0.82rem' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{words.length} neue Wörter anzeigen</summary>
          {list}
        </details>
      </>
    );
  }
  return (
    <>
      {tenseHint}
      <p className="muted" style={{ margin: 0, fontSize: '0.82rem' }}>
        <strong>Neue Wörter:</strong> {list}
      </p>
    </>
  );
}
