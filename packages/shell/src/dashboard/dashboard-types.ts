import type { ReactNode } from 'react';

/** 12-column grid span tokens for dashboard widgets. */
export type WidgetSpan = 3 | 4 | 6 | 8 | 12;

export const WIDGET_SPANS = [
  3, 4, 6, 8, 12,
] as const satisfies readonly WidgetSpan[];

export const WIDGET_SPAN_LABELS: Record<WidgetSpan, string> = {
  3: '1/4',
  4: '1/3',
  6: '1/2',
  8: '2/3',
  12: 'Full',
};

export interface DashboardWidgetDef {
  id: string;
  title: string;
  description?: string;
  category?: string;
  defaultSpan: WidgetSpan;
  allowedSpans?: readonly WidgetSpan[];
  render: () => ReactNode;
}

export interface DashboardItemLayout {
  instanceId: string;
  widgetId: string;
  span: WidgetSpan;
}

export interface DashboardView {
  id: string;
  title: string;
  isPreset?: boolean;
  items: DashboardItemLayout[];
}

export interface DashboardExtraTab {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  content: ReactNode;
}

export interface DashboardDomainConfig {
  domainId: string;
  widgets: readonly DashboardWidgetDef[];
  defaultViews: readonly DashboardView[];
}
