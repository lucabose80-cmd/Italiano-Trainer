import { LevelFocus, SrsEntry } from '../types/italian';
import { findMissing, Knowledge, Requirement } from '../utils/wordKnowledge';

/** Längere Listen klappt man selbst auf, sonst verdecken sie die Aufgabe. */
const MAX_VISIBLE = 6;

interface NewWordsHintProps {
  requirement: Requirement | null;
  srs: Record<string, SrsEntry>;
  focus: LevelFocus;
}

/** Beim freien Üben: übersetzt die Wörter einer Aufgabe, die noch in keiner Lektion vorkamen. */
export function NewWordsHint({ requirement, srs, focus }: NewWordsHintProps) {
  if (!requirement) return null;
  const words = findMissing(requirement, new Knowledge(srs, focus)).needs.filter((n) => n.kind === 'vocab');
  if (words.length === 0) return null;
  const list = words.map(({ item }, i) => (
    <span key={item.id}>
      {i > 0 && ' · '}
      <span lang="it">{item.it}</span> = {item.de}
    </span>
  ));
  if (words.length > MAX_VISIBLE) {
    return (
      <details className="muted" style={{ fontSize: '0.82rem' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{words.length} neue Wörter anzeigen</summary>
        {list}
      </details>
    );
  }
  return (
    <p className="muted" style={{ margin: 0, fontSize: '0.82rem' }}>
      <strong>Neue Wörter:</strong> {list}
    </p>
  );
}
