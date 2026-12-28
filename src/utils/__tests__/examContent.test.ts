import { afterEach, describe, expect, it, vi } from 'vitest';
import { DIALOGUE_BANK } from '../../data/dialogueBank';
import { GRAMMAR_BANK } from '../../data/grammarBank';
import { LONG_LISTENING_BANK } from '../../data/longListeningBank';
import { READING_BANK } from '../../data/readingBank';
import { SPEAKING_BANK } from '../../data/speakingBank';
import { getVerbAcceptedForms, getVerbForm, getVerbPersons, VERB_BANK } from '../../data/verbBank';
import { VOCAB_BANK } from '../../data/vocabBank';
import { WRITING_BANK } from '../../data/writingBank';
import { VerbTense } from '../../types/italian';
import { evaluateItalianAnswer } from '../italianEvaluator';
import { buildLevelCheckSession } from '../levelCheck';
import { splitSentences } from '../tts';
import { checkItalianWriting } from '../writingCheck';

const words = (text: string) => text.trim().split(/\s+/).length;
const verb = (infinitive: string) => VERB_BANK.find((v) => v.infinitive === infinitive)!;
const forms = (infinitive: string, tense: VerbTense) =>
  getVerbPersons(verb(infinitive), tense).map((p) => getVerbForm(verb(infinitive), tense, p));

describe('Inhalte in Prüfungslänge', () => {
  it('has unique ids across all exam banks and grammar drills', () => {
    const ids = [
      ...GRAMMAR_BANK.flatMap((g) => [g.id, ...g.drills.map((d) => d.id)]),
      ...LONG_LISTENING_BANK.map((l) => l.id),
      ...READING_BANK.flatMap((r) => [r.id, ...r.questions.map((q) => q.id)]),
      ...WRITING_BANK.map((w) => w.id),
      ...SPEAKING_BANK.map((s) => s.id),
      ...VERB_BANK.map((v) => v.id),
    ];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('gives every grammar drill exactly one correct choice', () => {
    for (const d of GRAMMAR_BANK.flatMap((g) => g.drills)) {
      if (!d.choices) continue;
      expect(new Set(d.choices).size, d.id).toBe(d.choices.length);
      const right = d.choices.filter((c) => evaluateItalianAnswer(c, d.acceptedAnswers ?? [d.answer]).correct);
      expect(right, d.id).toEqual([d.answer]);
    }
  });

  it('covers A1 to B1 with long listening texts in exam length', () => {
    const minWords = { A1: 60, A2: 100, B1: 160, B2: 0 };
    for (const [level, count] of [['A1', 4], ['A2', 6], ['B1', 6]] as const) {
      expect(LONG_LISTENING_BANK.filter((l) => l.level === level)).toHaveLength(count);
    }
    for (const l of LONG_LISTENING_BANK) {
      expect(words(l.lines.map((x) => x.it).join(' ')), l.id).toBeGreaterThanOrEqual(minWords[l.level]);
      expect(l.questions.length, l.id).toBeGreaterThanOrEqual(5);
      expect(new Set(l.questions.map((q) => q.questionDe)).size, l.id).toBe(l.questions.length);
      for (const q of l.questions) expect(q.choices, l.id).toContain(q.answer);
    }
  });

  it('keeps reading tasks solvable: one gap per question, letters for every notice', () => {
    for (const r of READING_BANK) {
      for (const q of r.questions) {
        expect(q.choices, q.id).toContain(q.answer);
        expect(new Set(q.choices).size, q.id).toBe(q.choices.length);
      }
      if (r.task === 'cloze') {
        r.questions.forEach((q, i) => {
          expect(q.questionDe).toBe(`Lücke ${i + 1}`);
          expect(r.textIt).toContain(`(${i + 1}) ___`);
        });
      }
      if (r.task === 'matching') {
        const letters = r.textIt.split('\n\n').map((p) => p[0]);
        for (const q of r.questions) expect(q.choices, q.id).toEqual(letters);
      }
    }
    const examIds = new Set(READING_BANK.filter((r) => r.examLength).flatMap((r) => r.questions.map((q) => `read:${q.id}`)));
    expect(buildLevelCheckSession('B1', {}).exercises.some((e) => examIds.has(e.srsKey))).toBe(false);
  });

  it('gives writing samples in the requested length', () => {
    for (const w of WRITING_BANK) {
      if (!w.maxWords) continue;
      expect(words(w.sampleIt), w.id).toBeGreaterThanOrEqual(w.minWords);
      expect(words(w.sampleIt), w.id).toBeLessThanOrEqual(w.maxWords);
    }
  });

  it('has a sample answer for every speaking task', () => {
    for (const s of SPEAKING_BANK) {
      if (s.kind === 'roleplay') expect(s.turns!.length, s.id).toBeGreaterThanOrEqual(5);
      else expect(s.sampleIt && s.sampleDe, s.id).toBeTruthy();
      expect(Boolean(s.kind !== 'picture' || s.scene), s.id).toBe(true);
    }
  });
});

describe('Verbtrainer mit allen Personen', () => {
  it('conjugates regular, irregular and reflexive verbs', () => {
    expect(forms('essere', 'imperfetto')).toEqual(['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano']);
    expect(forms('cercare', 'futuro')).toEqual(['cercherò', 'cercherai', 'cercherà', 'cercheremo', 'cercherete', 'cercheranno']);
    expect(forms('studiare', 'presente')).toEqual(['studio', 'studi', 'studia', 'studiamo', 'studiate', 'studiano']);
    expect(forms('andare', 'passatoProssimo').slice(3)).toEqual(['siamo andati', 'siete andati', 'sono andati']);
    expect(forms('alzarsi', 'passatoProssimo')[0]).toBe('mi sono alzato');
    expect(forms('alzarsi', 'imperativo')).toEqual(['alzati', 'si alzi', 'alziamoci', 'alzatevi']);
    expect(forms('sapere', 'imperativo')[3]).toBe('sappiate');
    expect(forms('fare', 'passatoRemoto')).toEqual(['feci', 'facesti', 'fece', 'facemmo', 'faceste', 'fecero']);
    expect(forms('tradurre', 'imperfetto')[0]).toBe('traducevo');
    expect(getVerbPersons(verb('potere'), 'imperativo')).toEqual([]);
  });

  it('accepts feminine forms and an added pronoun, but not another person', () => {
    const v = verb('andare');
    const accepted = getVerbAcceptedForms(v, 'siamo andati');
    expect(evaluateItalianAnswer('siamo andate', accepted).correct).toBe(true);
    expect(evaluateItalianAnswer('noi siamo andati', accepted).correct).toBe(true);
    expect(evaluateItalianAnswer('siete andati', accepted).correct).toBe(false);
  });
});

describe('Fehlerprüfung beim Schreiben', () => {
  const found = (text: string) => checkItalianWriting(text).map((h) => h.suggestion ?? h.found);

  it('finds typical learner mistakes', () => {
    expect(found('Ieri ho andato a il mare perche fa caldo.')).toEqual(['ho andato', 'al', 'perché']);
    expect(found('Sono Tedesco e abito in Berlino.')).toEqual(['tedesco', 'a Berlino']);
    expect(found('La mia sorella ha un amica.')).toEqual(['mia sorella', 'un’amica']);
    expect(found('Se avrei tempo, verrei.')).toEqual(['Se avrei']);
    expect(found('Mi piace i film.')).toEqual(['Mi piacciono i']);
  });

  it('stays silent on correct Italian from the whole app', () => {
    const texts = [
      ...WRITING_BANK.map((w) => w.sampleIt),
      ...READING_BANK.filter((r) => r.task !== 'cloze').map((r) => r.textIt),
      ...VOCAB_BANK.map((v) => v.exampleIt),
      ...DIALOGUE_BANK.flatMap((d) => [d.speakerLineIt, d.bestReplyIt]),
      ...LONG_LISTENING_BANK.flatMap((l) => l.lines.map((x) => x.it)),
      ...GRAMMAR_BANK.flatMap((g) => g.examples.map((e) => e.it)),
      ...SPEAKING_BANK.flatMap((s) => [s.sampleIt ?? '', ...(s.turns ?? []).flatMap((t) => [t.partnerIt, t.sampleIt])]),
    ];
    for (const t of texts) expect(checkItalianWriting(t), t).toEqual([]);
  });
});

describe('Dialoge vorlesen', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('splits long lines into sentences', () => {
    expect(splitSentences('Ciao! Come stai? Io bene')).toEqual(['Ciao!', 'Come stai?', 'Io bene']);
  });

  it('plays line by line with two voices and ends once when stopped', async () => {
    const spoken: { text: string; pitch: number; onend: () => void }[] = [];
    class FakeUtterance {
      pitch = 1;
      onend = () => {};
      onerror = () => {};
      constructor(public text: string) {}
    }
    const synth = {
      speaking: false, pending: false, paused: false,
      getVoices: () => [],
      addEventListener: () => {},
      cancel: () => {},
      speak: (u: FakeUtterance) => spoken.push(u),
    };
    vi.stubGlobal('window', { speechSynthesis: synth, SpeechSynthesisUtterance: FakeUtterance });
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    const tts = await import('../tts');
    const onEnd = vi.fn();
    tts.speakItalianDialogue([{ voice: 'A', it: 'Ciao!' }, { voice: 'B', it: 'Salve. Come va?' }], 'normal', onEnd);
    spoken[0].onend();
    expect(spoken.map((u) => u.text)).toEqual(['Ciao!', 'Salve.']);
    expect(spoken[1].pitch).toBeLessThan(spoken[0].pitch);
    tts.stopSpeaking();
    spoken[1].onend();
    expect(spoken).toHaveLength(2);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
