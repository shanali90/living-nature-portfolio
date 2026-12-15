import '../styles/meadow.css';

type FlowerKind = 'daisy' | 'cosmos' | 'buttercup' | 'aster';

interface ClusterSpec {
  id: string;
  tier: 'ridge' | 'fg' | 'bokeh';
  left: string;
  bottom?: string;
  width: string;
  swayVariant: 'a' | 'b' | 'c';
  duration: string;
  delay: string;
  bladeDuration: string;
  flowerDuration: string;
  variant: 0 | 1 | 2 | 3;
  flowers: { x: number; y: number; scale: number; kind: FlowerKind }[];
  mobileHide?: boolean;
  flip?: boolean;
}

const CLUSTERS: ClusterSpec[] = [
  { id: 'ridge-1', tier: 'ridge', left: '8%', bottom: '7.5%', width: 'clamp(78px, 7.6vw, 126px)', swayVariant: 'a', duration: '6.8s', delay: '-1.1s', bladeDuration: '5.4s', flowerDuration: '6.2s', variant: 0, flowers: [{ x: 64, y: 156, scale: 0.72, kind: 'daisy' }], mobileHide: true },
  { id: 'ridge-2', tier: 'ridge', left: '20%', bottom: '12.5%', width: 'clamp(82px, 8vw, 130px)', swayVariant: 'b', duration: '7.9s', delay: '-2.6s', bladeDuration: '6.1s', flowerDuration: '7.1s', variant: 1, flowers: [{ x: 58, y: 152, scale: 0.74, kind: 'cosmos' }, { x: 118, y: 162, scale: 0.68, kind: 'daisy' }] },
  { id: 'ridge-3', tier: 'ridge', left: '33%', bottom: '16.5%', width: 'clamp(86px, 8.4vw, 138px)', swayVariant: 'c', duration: '5.8s', delay: '-3.8s', bladeDuration: '4.9s', flowerDuration: '5.6s', variant: 2, flowers: [{ x: 56, y: 148, scale: 0.72, kind: 'daisy' }, { x: 112, y: 158, scale: 0.7, kind: 'buttercup' }] },
  { id: 'ridge-4', tier: 'ridge', left: '45%', bottom: '18%', width: 'clamp(88px, 8.6vw, 142px)', swayVariant: 'a', duration: '8.4s', delay: '-0.9s', bladeDuration: '6.7s', flowerDuration: '7.5s', variant: 3, flowers: [{ x: 72, y: 146, scale: 0.76, kind: 'daisy' }, { x: 122, y: 160, scale: 0.68, kind: 'aster' }], flip: true },
  { id: 'ridge-5', tier: 'ridge', left: '58%', bottom: '18.5%', width: 'clamp(90px, 8.8vw, 144px)', swayVariant: 'b', duration: '6.3s', delay: '-4.4s', bladeDuration: '5.2s', flowerDuration: '6.4s', variant: 0, flowers: [{ x: 60, y: 150, scale: 0.74, kind: 'cosmos' }, { x: 116, y: 154, scale: 0.72, kind: 'daisy' }] },
  { id: 'ridge-6', tier: 'ridge', left: '71%', bottom: '14.5%', width: 'clamp(84px, 8.2vw, 134px)', swayVariant: 'c', duration: '7.5s', delay: '-2.1s', bladeDuration: '6.3s', flowerDuration: '7.8s', variant: 1, flowers: [{ x: 62, y: 154, scale: 0.7, kind: 'aster' }, { x: 120, y: 164, scale: 0.68, kind: 'cosmos' }], flip: true },
  { id: 'ridge-7', tier: 'ridge', left: '83%', bottom: '9%', width: 'clamp(76px, 7.4vw, 122px)', swayVariant: 'a', duration: '9.1s', delay: '-5.2s', bladeDuration: '7.1s', flowerDuration: '8.3s', variant: 2, flowers: [{ x: 68, y: 160, scale: 0.72, kind: 'daisy' }], mobileHide: true },

  { id: 'fg-1', tier: 'bokeh', left: '-3%', width: 'clamp(142px, 14vw, 224px)', swayVariant: 'b', duration: '5.2s', delay: '-0.6s', bladeDuration: '4.6s', flowerDuration: '5.8s', variant: 3, flowers: [{ x: 58, y: 108, scale: 1.04, kind: 'daisy' }, { x: 124, y: 122, scale: 0.96, kind: 'cosmos' }] },
  { id: 'fg-2', tier: 'fg', left: '11%', width: 'clamp(126px, 12.2vw, 198px)', swayVariant: 'a', duration: '6.6s', delay: '-1.9s', bladeDuration: '5.5s', flowerDuration: '6.9s', variant: 0, flowers: [{ x: 52, y: 112, scale: 0.95, kind: 'cosmos' }, { x: 118, y: 106, scale: 0.88, kind: 'daisy' }], mobileHide: true },
  { id: 'fg-3', tier: 'fg', left: '24%', width: 'clamp(120px, 11.4vw, 184px)', swayVariant: 'c', duration: '7.4s', delay: '-3.1s', bladeDuration: '5.9s', flowerDuration: '7.6s', variant: 1, flowers: [{ x: 64, y: 108, scale: 0.92, kind: 'daisy' }, { x: 116, y: 126, scale: 0.84, kind: 'buttercup' }], flip: true },
  { id: 'fg-4', tier: 'fg', left: '38%', width: 'clamp(112px, 10.6vw, 174px)', swayVariant: 'a', duration: '4.9s', delay: '-1.4s', bladeDuration: '4.4s', flowerDuration: '5.4s', variant: 2, flowers: [{ x: 70, y: 114, scale: 0.86, kind: 'buttercup' }, { x: 122, y: 120, scale: 0.88, kind: 'daisy' }], mobileHide: true },
  { id: 'fg-5', tier: 'fg', left: '52%', width: 'clamp(118px, 11.2vw, 180px)', swayVariant: 'b', duration: '8.1s', delay: '-4.2s', bladeDuration: '6.4s', flowerDuration: '8.2s', variant: 3, flowers: [{ x: 58, y: 110, scale: 0.94, kind: 'aster' }, { x: 114, y: 118, scale: 0.88, kind: 'cosmos' }] },
  { id: 'fg-6', tier: 'fg', left: '66%', width: 'clamp(122px, 11.8vw, 192px)', swayVariant: 'c', duration: '5.7s', delay: '-2.5s', bladeDuration: '4.8s', flowerDuration: '6.1s', variant: 0, flowers: [{ x: 60, y: 108, scale: 0.96, kind: 'aster' }, { x: 124, y: 122, scale: 0.9, kind: 'daisy' }], flip: true, mobileHide: true },
  { id: 'fg-7', tier: 'fg', left: '79%', width: 'clamp(128px, 12.6vw, 204px)', swayVariant: 'a', duration: '6.9s', delay: '-3.7s', bladeDuration: '5.7s', flowerDuration: '7.2s', variant: 1, flowers: [{ x: 60, y: 112, scale: 0.94, kind: 'cosmos' }, { x: 118, y: 108, scale: 0.88, kind: 'aster' }] },
  { id: 'fg-8', tier: 'bokeh', left: '89%', width: 'clamp(138px, 13.8vw, 220px)', swayVariant: 'b', duration: '8.7s', delay: '-5.5s', bladeDuration: '6.9s', flowerDuration: '8.5s', variant: 2, flowers: [{ x: 64, y: 112, scale: 1.02, kind: 'daisy' }, { x: 122, y: 124, scale: 0.92, kind: 'cosmos' }], flip: true },
];

const renderBlossom = (kind: FlowerKind, x: number, y: number, scale: number, key: string | number) => {
  const petals = {
    daisy: { fill: '#fbf7ed', center: '#e5a824', count: 10, rx: 2.8, ry: 8.6 },
    cosmos: { fill: '#df7b97', center: '#eab437', count: 8, rx: 3.7, ry: 8.8 },
    aster: { fill: '#7ca9df', center: '#f5e29e', count: 8, rx: 3.0, ry: 8.0 },
    buttercup: { fill: '#f4c73e', center: '#d58c16', count: 5, rx: 4.3, ry: 7.8 },
  };
  const cfg = petals[kind];

  return (
    <g key={key} transform={'translate(' + x + ', ' + y + ') scale(' + scale + ')'}>
      <g className="flower-head-sway" style={{ transformOrigin: '0 0' }}>
        <g className="flower-head-react" data-flower-kind={kind}>
          <g transform="scale(1, 0.78)">
            {Array.from({ length: cfg.count }).map((_, i) => {
              const deg = (360 / cfg.count) * i;
              return (
                <ellipse
                  key={i}
                  cx={0}
                  cy={-cfg.ry * 0.68}
                  rx={cfg.rx}
                  ry={cfg.ry}
                  fill={cfg.fill}
                  opacity={0.94}
                  transform={'rotate(' + deg + ')'}
                />
              );
            })}
            <circle cx={0} cy={0} r={3.9} fill={cfg.center} />
            <circle cx={-0.8} cy={-0.8} r={1.6} fill="#fff3c6" opacity={0.55} />
          </g>
        </g>
      </g>
    </g>
  );
};

const renderGrassPaths = (variant: 0 | 1 | 2 | 3) => {
  switch (variant) {
    case 0:
      return (
        <>
          <path d="M36 220 Q28 148 14 78 Q32 142 40 220 Z" fill="url(#grass-shadow)" />
          <path d="M52 220 Q48 138 56 62 Q60 140 57 220 Z" fill="url(#grass-sun)" className="blade-secondary" />
          <path d="M72 220 Q64 150 42 94 Q68 146 76 220 Z" fill="url(#grass-mid)" />
          <path d="M90 220 Q95 142 112 66 Q100 146 95 220 Z" fill="url(#grass-sun)" />
          <path d="M108 220 Q118 146 140 84 Q122 152 113 220 Z" fill="url(#grass-shadow)" className="blade-secondary" />
          <path d="M128 220 Q138 158 158 106 Q142 162 132 220 Z" fill="url(#grass-mid)" />
          <path d="M78 220 Q79 148 87 96 Q85 152 83 220 Z" fill="url(#grass-gold-tip)" />
        </>
      );
    case 1:
      return (
        <>
          <path d="M30 220 Q20 156 10 98 Q24 150 35 220 Z" fill="url(#grass-mid)" />
          <path d="M52 220 Q56 138 70 54 Q62 142 57 220 Z" fill="url(#grass-sun)" />
          <path d="M72 220 Q66 148 48 84 Q74 142 77 220 Z" fill="url(#grass-shadow)" className="blade-secondary" />
          <path d="M96 220 Q102 138 122 66 Q108 146 101 220 Z" fill="url(#grass-gold-tip)" />
          <path d="M116 220 Q126 156 152 94 Q132 158 121 220 Z" fill="url(#grass-mid)" className="blade-secondary" />
          <path d="M136 220 Q146 168 166 122 Q150 170 140 220 Z" fill="url(#grass-shadow)" />
        </>
      );
    case 2:
      return (
        <>
          <path d="M32 220 Q26 150 18 88 Q32 146 37 220 Z" fill="url(#grass-shadow)" className="blade-secondary" />
          <path d="M54 220 Q52 134 60 52 Q60 138 59 220 Z" fill="url(#grass-gold-tip)" />
          <path d="M76 220 Q82 148 94 82 Q86 152 81 220 Z" fill="url(#grass-mid)" />
          <path d="M98 220 Q106 142 126 62 Q112 148 103 220 Z" fill="url(#grass-sun)" className="blade-secondary" />
          <path d="M118 220 Q128 158 150 96 Q134 160 123 220 Z" fill="url(#grass-shadow)" />
          <path d="M138 220 Q152 172 170 124 Q154 172 143 220 Z" fill="url(#grass-sun)" />
        </>
      );
    case 3:
    default:
      return (
        <>
          <path d="M26 220 Q18 162 8 106 Q24 156 31 220 Z" fill="url(#grass-mid)" />
          <path d="M48 220 Q54 138 72 48 Q60 140 53 220 Z" fill="url(#grass-sun)" />
          <path d="M70 220 Q64 156 46 98 Q72 150 75 220 Z" fill="url(#grass-shadow)" />
          <path d="M94 220 Q100 142 120 64 Q106 148 99 220 Z" fill="url(#grass-gold-tip)" className="blade-secondary" />
          <path d="M114 220 Q124 150 146 80 Q128 154 119 220 Z" fill="url(#grass-sun)" />
          <path d="M134 220 Q144 166 166 112 Q148 168 139 220 Z" fill="url(#grass-shadow)" className="blade-secondary" />
        </>
      );
  }
};

export const MeadowLayer = () => {
  return (
    <div className="meadow-stage" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="grass-sun" gradientUnits="userSpaceOnUse" x1="0" y1="220" x2="0" y2="55">
            <stop offset="0%" stopColor="#354c18" stopOpacity="0" />
            <stop offset="28%" stopColor="#4c6721" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#779331" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#c5d75c" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="grass-mid" gradientUnits="userSpaceOnUse" x1="0" y1="220" x2="0" y2="60">
            <stop offset="0%" stopColor="#263812" stopOpacity="0" />
            <stop offset="28%" stopColor="#3a5219" stopOpacity="0.86" />
            <stop offset="70%" stopColor="#5d7926" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#9ab144" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="grass-shadow" gradientUnits="userSpaceOnUse" x1="0" y1="220" x2="0" y2="65">
            <stop offset="0%" stopColor="#1b290c" stopOpacity="0" />
            <stop offset="30%" stopColor="#2a3f12" stopOpacity="0.84" />
            <stop offset="75%" stopColor="#46601c" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#6f8c2e" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="grass-gold-tip" gradientUnits="userSpaceOnUse" x1="0" y1="220" x2="0" y2="50">
            <stop offset="0%" stopColor="#2e4214" stopOpacity="0" />
            <stop offset="28%" stopColor="#5c7624" stopOpacity="0.9" />
            <stop offset="65%" stopColor="#8da538" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#dde87a" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="stem-stroke" gradientUnits="userSpaceOnUse" x1="0" y1="220" x2="0" y2="145">
            <stop offset="0%" stopColor="#354b17" stopOpacity="0" />
            <stop offset="22%" stopColor="#49651f" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#779331" stopOpacity="1" />
          </linearGradient>
        </defs>
      </svg>

      {CLUSTERS.map((cluster) => (
        <div
          key={cluster.id}
          className={'meadow-cluster meadow-cluster--' + cluster.tier + ' meadow-sway--' + cluster.swayVariant}
          data-mobile-hide={cluster.mobileHide ? 'true' : undefined}
          style={{
            left: cluster.left,
            bottom: cluster.bottom,
            width: cluster.width,
            opacity: cluster.tier === 'ridge' ? 0.78 : undefined,
            '--sway-duration': cluster.duration,
            '--sway-delay': cluster.delay,
            '--blade-duration': cluster.bladeDuration,
            '--blade-delay': cluster.delay,
            '--flower-duration': cluster.flowerDuration,
            '--flower-delay': cluster.delay,
          } as React.CSSProperties}
        >
          <div className="meadow-cluster-react">
            <svg
              className="meadow-cluster-svg"
              viewBox="0 0 180 220"
              style={cluster.flip ? { transform: 'scaleX(-1)' } : undefined}
            >
              {cluster.flowers.map((f, idx) => {
                const rootX = 88 + (f.x - 88) * 0.4;
                const ctrlX = (rootX + f.x) / 2 + (idx % 2 === 0 ? -9 : 9);
                return (
                  <g key={cluster.id + '-stem-' + idx}>
                    <path
                      d={'M ' + rootX + ' 220 Q ' + ctrlX + ' ' + (220 + f.y) / 2 + ' ' + f.x + ' ' + f.y}
                      fill="none"
                      stroke="url(#stem-stroke)"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    {renderBlossom(f.kind, f.x, f.y, f.scale, cluster.id + '-fl-' + idx)}
                  </g>
                );
              })}

              {renderGrassPaths(cluster.variant)}
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
};