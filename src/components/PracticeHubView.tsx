import { useState } from 'react';
import { LevelFocus, ReadingPassageProgress, TtsSpeed } from '../types/italian';
import { ReadingTrainerView } from './ReadingTrainerView';
import { SmalltalkTrainerView } from './SmalltalkTrainerView';

interface PracticeHubViewProps {
  defaultLevelFocus: LevelFocus;
  autoSpeak?: boolean;
  ttsSpeed?: TtsSpeed;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompletePassage: (passageId: string, score: number, total: number) => void;
}

export function PracticeHubView({
  defaultLevelFocus,
  autoSpeak = true,
  ttsSpeed = 'normal',
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompletePassage,
}: PracticeHubViewProps) {
  const [tab, setTab] = useState<'dialogue' | 'reading'>('dialogue');

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">Sprechen, Hören &amp; Lesen</span>
        <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
          Praxis-Studio
        </h1>
      </div>

      <div className="tablist" role="tablist" aria-label="Praxis-Bereiche">
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'dialogue'}
          onClick={() => setTab('dialogue')}
        >
          Dialog &amp; Smalltalk (32)
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'reading'}
          onClick={() => setTab('reading')}
        >
          Hör- &amp; Lesetexte (12)
        </button>
      </div>

      {tab === 'dialogue' ? (
        <SmalltalkTrainerView
          defaultLevelFocus={defaultLevelFocus}
          autoSpeak={autoSpeak}
          ttsSpeed={ttsSpeed}
          onRecordAnswer={onRecordAnswer}
        />
      ) : (
        <ReadingTrainerView
          defaultLevelFocus={defaultLevelFocus}
          readingProgress={readingProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompletePassage={onCompletePassage}
        />
      )}
    </div>
  );
}
