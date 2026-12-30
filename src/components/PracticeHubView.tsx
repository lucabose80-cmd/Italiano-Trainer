import { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { LevelFocus, ReadingPassageProgress, SrsEntry, TtsSpeed } from '../types/italian';
import { ListeningTrainerView } from './ListeningTrainerView';
import { ReadingTrainerView } from './ReadingTrainerView';
import { SmalltalkTrainerView } from './SmalltalkTrainerView';
import { SpeakingTrainerView } from './SpeakingTrainerView';
import { WritingTrainerView } from './WritingTrainerView';

interface PracticeHubViewProps {
  defaultLevelFocus: LevelFocus;
  srs: Record<string, SrsEntry>;
  autoSpeak?: boolean;
  ttsSpeed?: TtsSpeed;
  readingProgress: Record<string, ReadingPassageProgress>;
  hapticsEnabled: boolean;
  onRecordAnswer: (srsKey: string, isCorrect: boolean) => void;
  onCompletePassage: (passageId: string, score: number, total: number) => void;
  onReadTime: (passageId: string, sec: number) => void;
  onOpenExam: () => void;
}

export function PracticeHubView({
  defaultLevelFocus,
  srs,
  autoSpeak = true,
  ttsSpeed = 'normal',
  readingProgress,
  hapticsEnabled,
  onRecordAnswer,
  onCompletePassage,
  onReadTime,
  onOpenExam,
}: PracticeHubViewProps) {
  const [tab, setTab] = useState<'dialogue' | 'listening' | 'reading' | 'writing' | 'speaking'>('dialogue');

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">Sprechen, Hören, Lesen &amp; Schreiben</span>
        <h1 className="display-title" style={{ fontSize: '1.6rem' }}>
          Praxis-Studio
        </h1>
      </div>

      <button type="button" className="btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={onOpenExam}>
        <GraduationCap size={16} /> Prüfung simulieren
      </button>

      <div className="tablist" role="tablist" aria-label="Praxis-Bereiche">
        <button type="button" role="tab" className="tab-btn" aria-selected={tab === 'dialogue'} onClick={() => setTab('dialogue')}>
          Dialog
        </button>
        <button type="button" role="tab" className="tab-btn" aria-selected={tab === 'listening'} onClick={() => setTab('listening')}>
          Hören
        </button>
        <button type="button" role="tab" className="tab-btn" aria-selected={tab === 'reading'} onClick={() => setTab('reading')}>
          Lesen
        </button>
        <button type="button" role="tab" className="tab-btn" aria-selected={tab === 'writing'} onClick={() => setTab('writing')}>
          Schreiben
        </button>
        <button type="button" role="tab" className="tab-btn" aria-selected={tab === 'speaking'} onClick={() => setTab('speaking')}>
          Sprechen
        </button>
      </div>

      {tab === 'dialogue' ? (
        <SmalltalkTrainerView
          srs={srs}
          defaultLevelFocus={defaultLevelFocus}
          autoSpeak={autoSpeak}
          ttsSpeed={ttsSpeed}
          onRecordAnswer={onRecordAnswer}
        />
      ) : tab === 'listening' ? (
        <ListeningTrainerView
          defaultLevelFocus={defaultLevelFocus}
          srs={srs}
          readingProgress={readingProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompleteListening={onCompletePassage}
        />
      ) : tab === 'reading' ? (
        <ReadingTrainerView
          defaultLevelFocus={defaultLevelFocus}
          srs={srs}
          readingProgress={readingProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompletePassage={onCompletePassage}
          onReadTime={onReadTime}
        />
      ) : tab === 'speaking' ? (
        <SpeakingTrainerView
          defaultLevelFocus={defaultLevelFocus}
          readingProgress={readingProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompleteSpeaking={onCompletePassage}
        />
      ) : (
        <WritingTrainerView
          defaultLevelFocus={defaultLevelFocus}
          srs={srs}
          readingProgress={readingProgress}
          hapticsEnabled={hapticsEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompleteWriting={onCompletePassage}
        />
      )}
    </div>
  );
}
