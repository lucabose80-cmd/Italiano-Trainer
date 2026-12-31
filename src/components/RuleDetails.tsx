import { ConjugationRow, GrammarException } from '../types/italian';

/** Formen einer Regel oder eines Verbs; ein Hinweis steht klein unter der Form. */
export function FormTable({ rows, active }: { rows: ConjugationRow[]; active?: string }) {
  const wide = rows.some((row) => row.form.length > 26);
  return (
    <div className={wide ? 'form-table wide' : 'form-table'}>
      {rows.map((row) => (
        <div key={row.pronoun} className={row.pronoun === active ? 'form-cell active' : 'form-cell'}>
          <div className="form-person">{row.pronoun}</div>
          <strong>{row.form}</strong>
          {row.note && <div className="form-note">{row.note}</div>}
        </div>
      ))}
    </div>
  );
}

/** Ausnahmen und Besonderheiten einer Regel. */
export function ExceptionList({ items }: { items: GrammarException[] }) {
  return (
    <section className="exceptions">
      <div className="eyebrow">Ausnahmen &amp; Besonderheiten</div>
      <ul>
        {items.map((item) => (
          <li key={item.it}>
            <strong>{item.it}</strong>
            <span>{item.de}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
