import React from 'react';

interface CloudBandConfig {
  id: 'high' | 'mid' | 'horizon';
  src: string;
  width: number;
  height: number;
}

const CLOUD_BANDS: CloudBandConfig[] = [
  { id: 'high', src: '/assets/cloud-band-high.webp', width: 2560, height: 512 },
  { id: 'mid', src: '/assets/cloud-band-mid.webp', width: 2560, height: 608 },
  { id: 'horizon', src: '/assets/cloud-band-horizon.webp', width: 2560, height: 544 },
];

export const CloudLayer: React.FC = () => {
  return (
    <div className="cloud-stage" aria-hidden="true">
      {CLOUD_BANDS.map((band) => (
        <div key={band.id} className={`cloud-band cloud-band--${band.id}`}>
          <div className={`cloud-track cloud-track--${band.id}`}>
            {[0, 1, 2].map((tileIdx) => (
              <img
                key={tileIdx}
                className="cloud-tile"
                src={band.src}
                width={band.width}
                height={band.height}
                alt=""
                loading="eager"
                decoding="async"
                draggable={false}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
