import { LevelFocus, SrsEntry } from '../types/italian';
import { findMissing, Knowledge, Requirement } from '../utils/wordKnowledge';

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
  return (
    <p className="muted" style={{ margin: 0, fontSize: '0.82rem' }}>
      <strong>Neue Wörter:</strong>{' '}
      {words.map(({ item }, i) => (
        <span key={item.id}>
          {i > 0 && ' · '}
          <span lang="it">{item.it}</span> = {item.de}
        </span>
      ))}
    </p>
  );
}
