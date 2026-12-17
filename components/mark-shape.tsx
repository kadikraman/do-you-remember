import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';

import type { MarkShape as Shape } from '@/constants/remember-theme';

type Props = {
  shape: Shape;
  fill: 'solid' | 'hollow';
  size: number;
  color: string;
};

const STROKE = 12;

function polygon(points: [number, number][]) {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

function ngon(sides: number, radius: number, start: number) {
  return polygon(
    Array.from({ length: sides }, (_, i) => {
      const angle = start + (i * 2 * Math.PI) / sides;
      return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)] as [number, number];
    }),
  );
}

function star(outer: number, inner: number) {
  return polygon(
    Array.from({ length: 10 }, (_, i) => {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)] as [number, number];
    }),
  );
}

const PLUS = polygon([
  [36, 6], [64, 6], [64, 36], [94, 36], [94, 64], [64, 64],
  [64, 94], [36, 94], [36, 64], [6, 64], [6, 36], [36, 36],
]);

// A corner mark: one of seven shapes, solid or hollow, drawn in a 100-unit box.
export function MarkShape({ shape, fill, size, color }: Props) {
  const solid = fill === 'solid';
  const paint = solid
    ? { fill: color }
    : { fill: 'none', stroke: color, strokeWidth: STROKE, strokeLinejoin: 'round' as const };
  // A hollow shape is inset so its stroke stays inside the box.
  const inset = solid ? 0 : STROKE / 2;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {shape === 'circle' && <Circle cx={50} cy={50} r={48 - inset} {...paint} />}
      {shape === 'square' && (
        <Rect
          x={6 + inset}
          y={6 + inset}
          width={88 - 2 * inset}
          height={88 - 2 * inset}
          rx={solid ? 12 : 8}
          {...paint}
        />
      )}
      {shape === 'triangle' && (
        <Polygon points={polygon([[50, 6 + inset], [96 - inset, 88 - inset], [4 + inset, 88 - inset]])} {...paint} />
      )}
      {shape === 'diamond' && (
        <Polygon points={ngon(4, 50 - inset * 1.4, 0)} {...paint} />
      )}
      {shape === 'hexagon' && <Polygon points={ngon(6, 48 - inset, 0)} {...paint} />}
      {shape === 'star' && <Polygon points={star(50 - inset, 22)} {...paint} />}
      {shape === 'plus' && <Polygon points={PLUS} {...paint} />}
    </Svg>
  );
}

export function CheckIcon({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path
        d="M5 10.5l3.2 3.2L15 6.8"
        stroke={color}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function CrossIcon({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path
        d="M6 6l8 8M14 6l-8 8"
        stroke={color}
        strokeWidth={2.8}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export function StarIcon({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Polygon points={star(48, 20)} fill={color} />
    </Svg>
  );
}
