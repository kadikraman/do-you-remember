import { View } from 'react-native';
import Svg, { Circle, G, Rect } from 'react-native-svg';

import { brand, type Palette } from '@/constants/remember-theme';

type Props = { size: number; radius: number; colors: Palette };

// The back of a tile: a dot grid and the pair mark on a round plate.
export function TileBack({ size, radius, colors }: Props) {
  const step = size / 6;
  const dots = [];
  for (let row = 1; row <= 5; row++) {
    for (let col = 1; col <= 5; col++) {
      dots.push(
        <Circle
          key={`${row}-${col}`}
          cx={col * step}
          cy={row * step}
          r={0.016 * size}
          fill={colors.tileBackDots}
        />,
      );
    }
  }
  const plate = 0.44 * size;
  const mark = 0.27 * size;
  const c = size / 2;

  return (
    <View style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden', backgroundColor: colors.tileBack }}>
      <Svg width={size} height={size}>
        {dots}
        <Circle cx={c} cy={c} r={plate / 2} fill={colors.tileBack} />
        <G transform={`translate(${c - mark / 2} ${c - mark / 2}) scale(${mark / 100})`}>
          <G transform="rotate(-14 34 34)">
            <Rect x={6} y={6} width={56} height={56} rx={16} fill="none" stroke={brand.lime} strokeWidth={10} />
          </G>
          <G transform="rotate(12 66 66)">
            <Rect x={38} y={38} width={56} height={56} rx={16} fill={brand.lime} />
          </G>
        </G>
      </Svg>
    </View>
  );
}
