declare module 'react-native-safe-area-context' {
  import React from 'react';
  import { ViewProps } from 'react-native';

  export type Edge = 'top' | 'right' | 'bottom' | 'left';
  export type EdgeMode = 'off' | 'additive' | 'maximum';

  export interface SafeAreaViewProps extends ViewProps {
    edges?: readonly Edge[] | Edge[];
    mode?: EdgeMode;
    children?: React.ReactNode;
  }

  export const SafeAreaView: React.ComponentType<SafeAreaViewProps>;
  export default SafeAreaView;

  export interface EdgeInsets {
    top: number;
    right: number;
    bottom: number;
    left: number;
  }

  export interface Metrics {
    insets: EdgeInsets;
    frame: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }

  export const SafeAreaProvider: React.ComponentType<{
    children?: React.ReactNode;
    initialMetrics?: Metrics | null;
  }>;

  export function useSafeAreaInsets(): EdgeInsets;
}
