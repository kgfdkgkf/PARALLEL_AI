import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'spark'
  | 'archive'
  | 'profile'
  | 'back'
  | 'chevron'
  | 'map'
  | 'people'
  | 'timeline'
  | 'lock'
  | 'send'
  | 'sound'
  | 'reset'
  | 'close'
  | 'check'
  | 'clock'
  | 'branch'
  | 'eye'
  | 'plus'
  | 'compass'
  | 'pin'
  | 'city'
  | 'flask'
  | 'book'
  | 'medical'
  | 'institution'
  | 'market'
  | 'factory'
  | 'mountains';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
};

export function Icon({ name, size = 22, color = '#F6F3FF', strokeWidth = 1.5, filled = false }: Props) {
  const common = {
    stroke: color,
    strokeWidth,
    fill: 'none' as const,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <Path d="M4 10.6 12 4l8 6.6V20h-5.6v-5.4H9.6V20H4z" {...common} />
      )}
      {name === 'spark' && (
        <Path
          d="M12 2.4 13.7 9.6 21 11.4 13.7 13.2 12 20.4 10.3 13.2 3 11.4 10.3 9.6z"
          {...common}
          fill={filled ? color : 'none'}
        />
      )}
      {name === 'archive' && (
        <>
          <Rect x="3.5" y="5" width="17" height="4.4" rx="1.2" {...common} />
          <Path d="M5.2 9.4V19h13.6V9.4M9.6 13h4.8" {...common} />
        </>
      )}
      {name === 'profile' && (
        <>
          <Circle cx="12" cy="8.6" r="3.6" {...common} />
          <Path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" {...common} />
        </>
      )}
      {name === 'back' && <Path d="M14.6 5 7.6 12l7 7" {...common} />}
      {name === 'chevron' && <Path d="M9.4 5 16.4 12l-7 7" {...common} />}
      {name === 'map' && (
        <>
          <Path d="M9 4.6 3.6 6.6v12.8L9 17.4l6 2 5.4-2V4.6l-5.4 2z" {...common} />
          <Path d="M9 4.6v12.8M15 6.6v12.8" {...common} />
        </>
      )}
      {name === 'people' && (
        <>
          <Circle cx="9" cy="8.4" r="3" {...common} />
          <Path d="M3.8 19c.7-3 2.9-4.6 5.2-4.6S13.5 16 14.2 19" {...common} />
          <Path d="M15.4 6.2a2.7 2.7 0 0 1 0 5.2M17 14.8c1.9.5 3.1 2 3.5 4.2" {...common} />
        </>
      )}
      {name === 'timeline' && (
        <>
          <Path d="M3.5 12h17" {...common} />
          <Circle cx="7" cy="12" r="2" {...common} />
          <Circle cx="17" cy="12" r="2" {...common} />
          <Path d="M7 14v4M17 10V6" {...common} />
        </>
      )}
      {name === 'lock' && (
        <>
          <Rect x="5" y="10.4" width="14" height="9.4" rx="2" {...common} />
          <Path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4M12 14.2v2" {...common} />
        </>
      )}
      {name === 'send' && <Path d="M4 12 20 4l-5.2 16-3.2-6z" {...common} />}
      {name === 'sound' && (
        <>
          <Path d="M4.5 9.5v5h3l4 3.4V6.1l-4 3.4z" {...common} />
          <Path d="M15.6 9a4.4 4.4 0 0 1 0 6M18.2 6.6a7.8 7.8 0 0 1 0 10.8" {...common} />
        </>
      )}
      {name === 'reset' && (
        <>
          <Path d="M4.4 12a7.6 7.6 0 1 0 2.6-5.7" {...common} />
          <Path d="M4 4.6v4.2h4.2" {...common} />
        </>
      )}
      {name === 'close' && <Path d="M6 6l12 12M18 6 6 18" {...common} />}
      {name === 'check' && <Path d="M4.6 12.4 9.6 17.4 19.4 6.6" {...common} />}
      {name === 'clock' && (
        <>
          <Circle cx="12" cy="12" r="8.4" {...common} />
          <Path d="M12 7.4V12l3.4 2" {...common} />
        </>
      )}
      {name === 'branch' && (
        <>
          <Circle cx="6" cy="5.6" r="2.1" {...common} />
          <Circle cx="18" cy="12" r="2.1" {...common} />
          <Circle cx="6" cy="18.4" r="2.1" {...common} />
          <Path d="M6 7.7v8.6M6 12h6.4a3.5 3.5 0 0 0 3.4-2.6" {...common} />
        </>
      )}
      {name === 'eye' && (
        <>
          <Path d="M2.6 12S6 6.4 12 6.4 21.4 12 21.4 12 18 17.6 12 17.6 2.6 12 2.6 12z" {...common} />
          <Circle cx="12" cy="12" r="2.6" {...common} />
        </>
      )}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...common} />}
      {name === 'compass' && (
        <>
          <Circle cx="12" cy="12" r="8.4" {...common} />
          <Path d="M15.4 8.6 13.6 13.6 8.6 15.4l1.8-5z" {...common} />
        </>
      )}
      {name === 'pin' && (
        <>
          <Path d="M12 21s6.5-5.3 6.5-11a6.5 6.5 0 1 0-13 0c0 5.7 6.5 11 6.5 11Z" {...common} />
          <Circle cx="12" cy="10" r="2" {...common} />
        </>
      )}
      {name === 'city' && (
        <Path d="M3 20h18M4 20V10h5v10M9 20V4h7v16m0 0v-8h4v8M12 7h1m-1 4h1m-1 4h1" {...common} />
      )}
      {name === 'flask' && (
        <Path d="M9 3h6M10 3v6l-4.8 8.3A2.4 2.4 0 0 0 7.3 21h9.4a2.4 2.4 0 0 0 2.1-3.7L14 9V3M7 15h10" {...common} />
      )}
      {name === 'book' && (
        <Path d="M12 6.5c-2.7-2.1-5.8-2.5-9-1.6v13.8c3.2-.9 6.3-.5 9 1.6 2.7-2.1 5.8-2.5 9-1.6V4.9c-3.2-.9-6.3-.5-9 1.6v13.8" {...common} />
      )}
      {name === 'medical' && (
        <Path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5Z" {...common} />
      )}
      {name === 'institution' && (
        <Path d="M3 8h18L12 3 3 8Zm1 12h16M6 17v-6m6 6v-6m6 6v-6" {...common} />
      )}
      {name === 'market' && (
        <>
          <Circle cx="12" cy="12" r="8" {...common} />
          <Path d="M14.4 8.4h-3.2a1.8 1.8 0 0 0 0 3.6h1.6a1.8 1.8 0 0 1 0 3.6H9.6M12 7v1.4m0 7.2V17" {...common} />
        </>
      )}
      {name === 'factory' && (
        <Path d="M3 20v-9l5.5 3V9l5.5 3.5V4h4l2 9v7H3Zm4-3h1m4 0h1m4 0h1" {...common} />
      )}
      {name === 'mountains' && (
        <Path d="m2.8 19 6.6-12 3.4 6 2.7-4.3L21.2 19H2.8Zm4.7-8.5 1.9 1.2 2-1.2" {...common} />
      )}
    </Svg>
  );
}
