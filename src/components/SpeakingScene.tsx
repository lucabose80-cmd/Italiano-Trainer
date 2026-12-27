import { ReactNode } from 'react';
import { SceneId } from '../data/speakingBank';

const SCENE_ALT: Record<SceneId, string> = {
  bar: 'Gezeichnete Szene: Barista hinter der Theke, zwei Gäste an einem Tisch',
  parco: 'Gezeichnete Szene: Park mit Frau auf einer Bank, Kind mit Ball und Mann mit Hund',
  cucina: 'Gezeichnete Szene: Mann kocht in der Küche, ein Mädchen hilft am Tisch',
  stazione: 'Gezeichnete Szene: Bahnhof mit Zug, Anzeigetafel, Reisender und Angestellter',
  mercato: 'Gezeichnete Szene: Marktstand mit Obst, Verkäuferin und älterem Kunden',
  medico: 'Gezeichnete Szene: Arztpraxis mit Ärztin am Schreibtisch und Patient',
};

interface PersonProps {
  /** Mitte der Person, Fußhöhe */
  x: number;
  y: number;
  scale?: number;
  skin?: string;
  hair: string;
  top: string;
  legs?: string;
  longHair?: boolean;
  dress?: boolean;
  apron?: string;
  beard?: boolean;
  glasses?: boolean;
  sitting?: boolean;
  /** Armhaltung: hängend oder nach vorn (rechts/links) */
  reach?: 'left' | 'right';
}

function Person({
  x, y, scale = 1, skin = '#F1C7A3', hair, top, legs = '#3E4C63', longHair, dress, apron, beard, glasses, sitting, reach,
}: PersonProps) {
  const arm = { stroke: top, strokeWidth: 8, strokeLinecap: 'round' as const, fill: 'none' };
  const hand = (cx: number, cy: number) => <circle cx={cx} cy={cy} r={4.5} fill={skin} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {longHair && <path d="M-15 -104 Q-19 -74 -12 -70 L12 -70 Q19 -74 15 -104 Z" fill={hair} />}
      {sitting ? (
        <path d="M-7 -30 H22 V0" stroke={legs} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ) : (
        <>
          <path d={dress ? 'M-6 -20 V0 M6 -20 V0' : 'M-6 -38 V0 M6 -38 V0'} stroke={dress ? skin : legs} strokeWidth={dress ? 6 : 10} strokeLinecap="round" />
          <path d="M-9 0 H-3 M4 0 H11" stroke="#2A2320" strokeWidth={5} strokeLinecap="round" />
        </>
      )}
      <path d={dress ? 'M-12 -76 H12 L20 -18 H-20 Z' : 'M-13 -70 Q-13 -78 -5 -78 H5 Q13 -78 13 -70 V-32 H-13 Z'} fill={top} />
      {apron && <path d="M-8 -64 H8 V-52 H12 V-26 H-12 V-52 H-8 Z" fill={apron} />}
      <rect x={-4} y={-84} width={8} height={9} fill={skin} />
      <circle cx={0} cy={-95} r={13.5} fill={skin} />
      <path d="M-14 -96 Q-14 -112 0 -112 Q14 -112 14 -96 Q8 -104 0 -103 Q-8 -104 -14 -96 Z" fill={hair} />
      {beard && <path d="M-12 -93 Q-11 -80 0 -80 Q11 -80 12 -93 Q6 -88 0 -88 Q-6 -88 -12 -93 Z" fill={hair} />}
      <circle cx={-5} cy={-96} r={1.6} fill="#2A2320" />
      <circle cx={5} cy={-96} r={1.6} fill="#2A2320" />
      {glasses && (
        <path d="M-9 -96 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M1 -96 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M-1 -96 H1" stroke="#2A2320" strokeWidth={1.3} fill="none" />
      )}
      <path d="M-4 -88 Q0 -85 4 -88" stroke={beard ? '#F6E3D2' : '#9A4A3A'} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      {reach === 'right' ? (
        <>
          <path d="M11 -70 Q18 -58 30 -56" {...arm} />
          {hand(32, -56)}
          <path d="M-12 -70 V-46" {...arm} />
          {hand(-12, -43)}
        </>
      ) : reach === 'left' ? (
        <>
          <path d="M-11 -70 Q-18 -58 -30 -56" {...arm} />
          {hand(-32, -56)}
          <path d="M12 -70 V-46" {...arm} />
          {hand(12, -43)}
        </>
      ) : (
        <>
          <path d="M-13 -70 L-16 -44 M13 -70 L16 -44" {...arm} />
          {hand(-16, -41)}
          {hand(16, -41)}
        </>
      )}
    </g>
  );
}

function Cup({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={10} ry={2.5} fill="#E3DCD2" />
      <path d="M-6 -10 H6 L4.5 -1 H-4.5 Z" fill="#FFFFFF" stroke="#B9AFA2" strokeWidth={0.8} />
      <path d="M6 -8 q5 1 -1 5" stroke="#B9AFA2" strokeWidth={1.4} fill="none" />
    </g>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-6} y={-50} width={12} height={50} fill="#8A5A36" />
      <circle cx={0} cy={-76} r={32} fill="#5E9C58" />
      <circle cx={-20} cy={-60} r={20} fill="#6BAA64" />
      <circle cx={20} cy={-62} r={21} fill="#548E4F" />
    </g>
  );
}

const SCENES: Record<SceneId, ReactNode> = {
  bar: (
    <>
      <rect width={360} height={220} fill="#F6E8D2" />
      <rect y={178} width={360} height={42} fill="#C99C6B" />
      <rect x={18} y={30} width={118} height={6} fill="#8A5A36" />
      {[28, 46, 64, 98, 116].map((x, i) => (
        <rect key={x} x={x} y={i % 2 ? 10 : 6} width={9} height={i % 2 ? 20 : 24} rx={2} fill={['#7A9E5B', '#B5482F', '#D9A441', '#3F6E8C', '#7A9E5B'][i]} />
      ))}
      <circle cx={196} cy={42} r={17} fill="#FFF" stroke="#5B4636" strokeWidth={3} />
      <path d="M196 42 L188 36 M196 42 V29" stroke="#2A2320" strokeWidth={2} strokeLinecap="round" />
      <Person x={66} y={182} hair="#3A2A20" top="#FFFFFF" apron="#3F7D52" reach="right" />
      <rect x={104} y={92} width={42} height={36} rx={4} fill="#B8BEC4" />
      <rect x={110} y={98} width={30} height={8} fill="#5C656D" />
      <path d="M125 114 v8" stroke="#5C656D" strokeWidth={4} />
      <rect x={8} y={128} width={156} height={74} rx={3} fill="#9A5B36" />
      <rect x={4} y={124} width={164} height={8} rx={3} fill="#6E3F24" />
      <Cup x={26} y={123} />
      <rect x={196} y={150} width={8} height={46} fill="#6E3F24" />
      <rect x={196} y={116} width={6} height={40} fill="#6E3F24" />
      <Person x={214} y={194} hair="#5B4636" top="#3F6E8C" sitting skin="#E3B088" />
      <g transform="translate(560 0) scale(-1 1)">
        <rect x={218} y={150} width={8} height={46} fill="#6E3F24" />
        <rect x={218} y={116} width={6} height={40} fill="#6E3F24" />
        <Person x={236} y={194} hair="#B5482F" longHair top="#E8B93A" sitting />
      </g>
      <rect x={240} y={144} width={62} height={6} rx={3} fill="#8A5A36" />
      <rect x={267} y={150} width={7} height={50} fill="#8A5A36" />
      <rect x={252} y={198} width={37} height={5} rx={2} fill="#6E3F24" />
      <Cup x={256} y={143} />
      <Cup x={286} y={143} />
    </>
  ),
  parco: (
    <>
      <rect width={360} height={220} fill="#BFE0F2" />
      <circle cx={318} cy={34} r={18} fill="#FFD25E" />
      <path d="M92 38 q8 -14 22 -8 q14 -10 24 4 q14 0 10 10 H88 q-8 -2 4 -6" fill="#FFFFFF" />
      <path d="M0 132 Q90 112 180 130 T360 124 V220 H0 Z" fill="#8FC47A" />
      <path d="M120 220 Q190 172 360 176 V204 Q230 196 190 220 Z" fill="#E7D3AC" />
      <Tree x={34} y={146} />
      <Tree x={226} y={140} s={0.9} />
      <path d="M46 160 H122 M46 146 H122 M46 134 H122" stroke="#8A5A36" strokeWidth={6} strokeLinecap="round" />
      <path d="M54 160 V188 M114 160 V188" stroke="#5B4636" strokeWidth={5} />
      <Person x={82} y={190} hair="#A9A9A9" top="#8C5BA6" sitting legs="#5B5B72" skin="#F1C7A3" />
      <path d="M94 126 l13 -5 v13 l-13 5 z M107 121 l13 5 v13 l-13 -5 z" fill="#FFFFFF" stroke="#B5482F" strokeWidth={2} />
      <Person x={172} y={206} scale={0.74} hair="#5B3A20" top="#D9432F" legs="#2F5D8C" />
      <circle cx={202} cy={202} r={9} fill="#FFFFFF" stroke="#2A2320" strokeWidth={1.5} />
      <path d="M198 198 l4 -3 4 3 -2 5 h-4 z" fill="#2A2320" />
      <Person x={288} y={196} hair="#2A2320" top="#2F7F7A" reach="right" skin="#B98058" />
      <path d="M320 140 Q330 152 333 172" stroke="#B5482F" strokeWidth={1.8} fill="none" />
      <g fill="#A8703F">
        <ellipse cx={330} cy={182} rx={15} ry={8} />
        <circle cx={346} cy={173} r={7} />
        <path d="M341 168 l-1 9 l-5 -3 z M352 173 l6 3 l-6 3 z" />
        <path d="M320 186 v12 M326 188 v10 M334 188 v10 M341 186 v12 M316 178 q-8 -6 -7 -12" stroke="#A8703F" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g>
      <circle cx={348} cy={171} r={1.3} fill="#2A2320" />
      {[[20, 200, '#E46A8B'], [36, 208, '#F2C230'], [140, 176, '#E46A8B'], [246, 164, '#F2C230'], [262, 158, '#E46A8B']].map(([x, y, c]) => (
        <g key={`${x}`}>
          <path d={`M${x} ${y} v10`} stroke="#3F7D52" strokeWidth={2} />
          <circle cx={x as number} cy={y as number} r={4.5} fill={c as string} />
          <circle cx={x as number} cy={y as number} r={1.6} fill="#FFF6D8" />
        </g>
      ))}
    </>
  ),
  cucina: (
    <>
      <rect width={360} height={220} fill="#EAF1EC" />
      <rect y={184} width={360} height={36} fill="#D8C3A5" />
      <rect x={18} y={20} width={96} height={42} rx={3} fill="#7FA99B" />
      <path d="M66 20 V62" stroke="#5F8779" strokeWidth={2} />
      <rect x={196} y={20} width={74} height={56} fill="#BFE0F2" stroke="#FFFFFF" strokeWidth={5} />
      <path d="M233 20 V76 M196 48 H270" stroke="#FFFFFF" strokeWidth={3} />
      <rect x={300} y={42} width={48} height={146} rx={5} fill="#F7F7F4" stroke="#C6CCC8" strokeWidth={2} />
      <path d="M300 92 H348 M308 62 V82 M308 102 V130" stroke="#C6CCC8" strokeWidth={3} />
      <rect x={8} y={122} width={92} height={68} rx={3} fill="#F7F7F4" stroke="#C6CCC8" strokeWidth={2} />
      <rect x={20} y={140} width={68} height={36} rx={3} fill="#4A5560" />
      <rect x={6} y={118} width={96} height={6} rx={2} fill="#4A5560" />
      <path d="M36 96 H78 V116 H36 Z" fill="#B5482F" />
      <path d="M28 101 H36 M78 101 H86 M34 95 H80" stroke="#7C2E1D" strokeWidth={4} strokeLinecap="round" />
      <path d="M48 88 q-5 -7 0 -13 q5 -6 0 -12 M64 88 q-5 -7 0 -13 q5 -6 0 -12" stroke="#B9C4C0" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Person x={124} y={194} hair="#4A3326" top="#E9A23B" beard reach="left" />
      <Person x={184} y={194} scale={0.74} hair="#6E3F24" longHair dress top="#8C5BA6" reach="right" />
      <rect x={196} y={146} width={100} height={7} rx={2} fill="#A8703F" />
      <path d="M204 153 V200 M288 153 V200" stroke="#8A5A36" strokeWidth={7} />
      <circle cx={216} cy={140} r={6.5} fill="#D9432F" />
      <circle cx={229} cy={140} r={6.5} fill="#D9432F" />
      <circle cx={222} cy={130} r={6.5} fill="#E2543F" />
      <path d="M243 146 q-2 -14 14 -14 q16 0 14 14 z" fill="#D19A55" />
      <path d="M250 135 l4 6 M258 134 l4 6" stroke="#A8703F" strokeWidth={2} />
      <path d="M280 146 V124 l3 -5 v-10 h6 v10 l3 5 v22 z" fill="#5E8C4A" />
      <rect x={280} y={128} width={12} height={10} fill="#F6E8D2" />
    </>
  ),
  stazione: (
    <>
      <rect width={360} height={220} fill="#DCE6EC" />
      <path d="M0 0 H360 V14 L180 34 L0 14 Z" fill="#8FA3B0" />
      <rect x={130} y={36} width={104} height={38} rx={4} fill="#22303C" />
      <text x={138} y={51} fontSize={11} fontFamily="monospace" fill="#FFD25E">VENEZIA 10:00</text>
      <text x={138} y={66} fontSize={11} fontFamily="monospace" fill="#FF8A66">RITARDO 20&apos;</text>
      <rect x={-10} y={86} width={226} height={76} rx={10} fill="#C5362B" />
      <rect x={-10} y={128} width={226} height={12} fill="#F4F4F0" />
      {[10, 54, 142].map((x) => (
        <rect key={x} x={x} y={98} width={34} height={24} rx={4} fill="#BFE0F2" />
      ))}
      <rect x={98} y={96} width={34} height={62} rx={3} fill="#9E271E" stroke="#F4F4F0" strokeWidth={2} />
      <rect x={104} y={102} width={22} height={22} rx={2} fill="#BFE0F2" />
      <path d="M192 98 h10 q10 4 10 24 h-20 z" fill="#BFE0F2" />
      <circle cx={28} cy={164} r={8} fill="#2A2320" />
      <circle cx={70} cy={164} r={8} fill="#2A2320" />
      <circle cx={160} cy={164} r={8} fill="#2A2320" />
      <rect y={170} width={360} height={50} fill="#B9B2A6" />
      <rect y={174} width={360} height={5} fill="#F2C230" />
      <circle cx={322} cy={58} r={18} fill="#2F5D8C" />
      <text x={322} y={65} fontSize={20} fontWeight={700} textAnchor="middle" fill="#FFFFFF">4</text>
      <rect x={319} y={76} width={6} height={104} fill="#5C656D" />
      <Person x={236} y={208} hair="#3A2A20" top="#4E8B57" legs="#5B4636" reach="right" />
      <rect x={186} y={172} width={26} height={34} rx={4} fill="#D9822B" />
      <path d="M193 172 v-12 h12 v12" stroke="#5C656D" strokeWidth={3} fill="none" />
      <circle cx={192} cy={208} r={3} fill="#2A2320" />
      <circle cx={206} cy={208} r={3} fill="#2A2320" />
      <rect x={264} y={140} width={14} height={20} fill="#FFFFFF" stroke="#8FA3B0" transform="rotate(8 271 150)" />
      <Person x={296} y={208} hair="#8A5A36" longHair top="#2F5D8C" legs="#22303C" />
      <path d="M282 100 Q296 88 310 100 L312 103 H280 Z" fill="#22303C" />
    </>
  ),
  mercato: (
    <>
      <rect width={360} height={220} fill="#CFE6EF" />
      <path d="M0 60 L50 34 L96 60 V160 H0 Z" fill="#E9C9A1" />
      <path d="M264 70 L312 40 L360 70 V160 H264 Z" fill="#E3B58B" />
      <rect x={18} y={78} width={16} height={24} fill="#7FA99B" />
      <rect x={58} y={78} width={16} height={24} fill="#7FA99B" />
      <rect x={318} y={86} width={16} height={24} fill="#7FA99B" />
      <rect y={158} width={360} height={62} fill="#CDBFAB" />
      <rect x={52} y={44} width={6} height={160} fill="#8A5A36" />
      <rect x={232} y={44} width={6} height={160} fill="#8A5A36" />
      <Person x={136} y={192} hair="#2A2320" longHair top="#D98CA0" apron="#F4F4F0" reach="right" skin="#D9A47C" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M${42 + i * 26} 36 h26 v24 q-13 14 -26 0 z`} fill={i % 2 ? '#FFFFFF' : '#C5362B'} />
      ))}
      <rect x={46} y={136} width={198} height={12} fill="#A8703F" />
      <rect x={52} y={148} width={186} height={54} fill="#8A5A36" />
      <path d="M52 166 H238 M52 184 H238" stroke="#6E3F24" strokeWidth={2} />
      {[62, 76, 90, 69, 83].map((x, i) => (
        <circle key={`o${x}`} cx={x} cy={i < 3 ? 130 : 119} r={7} fill="#F08C2E" />
      ))}
      {[196, 210, 224, 203, 217].map((x, i) => (
        <circle key={`m${x}`} cx={x} cy={i < 3 ? 130 : 119} r={7} fill="#C5362B" />
      ))}
      {[112, 130, 172].map((x) => (
        <path key={x} d={`M${x} 137 q-10 -2 -8 -11 q3 -7 9 -4 q7 -5 10 3 q3 9 -11 12`} fill="#7DB35C" stroke="#4E8B57" strokeWidth={1.2} />
      ))}
      <rect x={144} y={152} width={40} height={18} rx={2} fill="#FFFFFF" />
      <text x={164} y={165} fontSize={11} fontWeight={700} textAnchor="middle" fill="#2A2320">2 €/kg</text>
      <Person x={282} y={208} hair="#C9C9C9" top="#5B7FA6" legs="#6B5B4B" glasses reach="left" />
      <path d="M284 166 h24 l3 28 h-30 z" fill="#E8B93A" />
      <path d="M290 166 q6 -14 12 0" stroke="#A87F1D" strokeWidth={2.5} fill="none" />
      <path d="M301 166 l6 -14" stroke="#4E8B57" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  medico: (
    <>
      <rect width={360} height={220} fill="#E6F0F2" />
      <rect y={184} width={360} height={36} fill="#C9D3D6" />
      <rect x={20} y={22} width={54} height={70} rx={3} fill="#FFFFFF" stroke="#B4C3C8" strokeWidth={2} />
      <text x={47} y={43} fontSize={18} fontWeight={700} textAnchor="middle" fill="#22303C">E</text>
      <text x={47} y={60} fontSize={12} fontWeight={700} textAnchor="middle" fill="#22303C">F P</text>
      <text x={47} y={74} fontSize={8} fontWeight={700} textAnchor="middle" fill="#22303C">T O Z L</text>
      <rect x={156} y={20} width={64} height={50} fill="#BFE0F2" stroke="#FFFFFF" strokeWidth={5} />
      <rect x={300} y={26} width={36} height={36} rx={5} fill="#FFFFFF" />
      <path d="M318 32 V56 M306 44 H330" stroke="#C5362B" strokeWidth={8} />
      <rect x={72} y={112} width={7} height={86} fill="#5C656D" />
      <Person x={92} y={194} hair="#6E3F24" longHair top="#FFFFFF" legs="#2F7F7A" sitting />
      <path d="M86 116 Q92 134 98 116 M92 126 V138" stroke="#22303C" strokeWidth={2.2} fill="none" />
      <circle cx={92} cy={140} r={3.5} fill="#8FA3B0" />
      <rect x={122} y={140} width={116} height={8} rx={2} fill="#A8703F" />
      <path d="M132 148 V200 M228 148 V200" stroke="#8A5A36" strokeWidth={8} />
      <path d="M148 138 h38 l-5 -26 h-28 z" fill="#4A5560" />
      <path d="M144 139 H190" stroke="#2A2320" strokeWidth={3} />
      <rect x={200} y={134} width={26} height={5} fill="#FFFFFF" stroke="#B4C3C8" />
      <g transform="translate(560 0) scale(-1 1)">
        <rect x={270} y={118} width={7} height={80} fill="#5C656D" />
        <Person x={290} y={194} hair="#2A2320" top="#D9822B" sitting skin="#B98058" reach="left" />
      </g>
    </>
  ),
};

/** Selbst gezeichnete Szenen für die Bildbeschreibung; sie funktionieren ohne Internet. */
export function SpeakingScene({ scene }: { scene: SceneId }) {
  return (
    <svg
      viewBox="0 0 360 220"
      role="img"
      aria-label={SCENE_ALT[scene]}
      style={{ width: '100%', maxWidth: 560, height: 'auto', borderRadius: 14, display: 'block', margin: '0 auto' }}
    >
      {SCENES[scene]}
    </svg>
  );
}
