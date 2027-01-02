import { findTextWords } from '../utils/wordKnowledge';
import { getArticleNotes } from '../utils/articles';

/** Die Artikel einer Vokabel mit Geschlecht und Begründung. */
export function ArticleNotes({ it }: { it: string }) {
  const notes = getArticleNotes(it);
  if (notes.length === 0) return null;
  return (
    <section className="exceptions">
      <div className="eyebrow">{notes.length > 1 ? 'Die Artikel' : 'Der Artikel'}</div>
      <ul>
        {notes.map((note) => (
          <li key={note.phrase}>
            <strong lang="it">{note.phrase}</strong>
            <span>
              {note.grammar}. {note.reason}
              {note.other && ` ${note.other}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Zum Nachschlagen unter einem italienischen Satz: jedes Wort mit Bedeutung und, bei Nomen, Artikel. */
export function SentenceWords({ text }: { text: string }) {
  const words = findTextWords(text);
  if (words.length === 0) return null;
  return (
    <details className="sentence-words">
      <summary>Wörter im Satz erklären</summary>
      <ul>
        {words.map(({ word, item }) => {
          const articles = getArticleNotes(item.it);
          return (
            <li key={item.id}>
              <strong lang="it">{word}</strong>
              <span>
                {' '}
                → <span lang="it">{item.it}</span> = {item.de}
              </span>
              {articles.map((note) => (
                <div key={note.phrase} className="muted">
                  <span lang="it">{note.phrase}</span>: {note.grammar}
                </div>
              ))}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
