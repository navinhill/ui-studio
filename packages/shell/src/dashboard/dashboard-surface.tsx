'use client';

import { type ReactNode, useMemo, useState } from 'react';

import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import {
  Check,
  GripVertical,
  LayoutGrid,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';

import { Button } from '@navin_hill/ui-studio/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@navin_hill/ui-studio/empty';
import { Input } from '@navin_hill/ui-studio/input';
import { Popover, PopoverContent, PopoverTrigger } from '@navin_hill/ui-studio/popover';
import { ScreenHeader } from '@navin_hill/ui-studio/screen-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@navin_hill/ui-studio/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@navin_hill/ui-studio/tooltip';
import { cn } from '@navin_hill/ui-studio/utils';

import { useDashboardLayout } from './dashboard-store';
import {
  type DashboardExtraTab,
  type DashboardItemLayout,
  type DashboardView,
  type DashboardWidgetDef,
  WIDGET_SPAN_LABELS,
  WIDGET_SPANS,
  type WidgetSpan,
} from './dashboard-types';

const SPAN_CLASS_MAP: Record<WidgetSpan, string> = {
  3: '@md/main:col-span-3 @xl/main:col-span-3',
  4: '@md/main:col-span-2 @xl/main:col-span-4',
  6: '@md/main:col-span-3 @xl/main:col-span-6',
  8: '@md/main:col-span-4 @xl/main:col-span-8',
  12: '@md/main:col-span-6 @xl/main:col-span-12',
};

function SortableWidgetSlot({
  item,
  widget,
  index,
  onSpanChange,
  onRemove,
}: {
  item: DashboardItemLayout;
  widget: DashboardWidgetDef;
  index: number;
  onSpanChange: (span: WidgetSpan) => void;
  onRemove: () => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id: item.instanceId,
    index,
  });

  const allowedSpans = widget.allowedSpans ?? WIDGET_SPANS;
  const spanClass = SPAN_CLASS_MAP[item.span] ?? SPAN_CLASS_MAP[12];

  return (
    <div
      ref={ref}
      data-slot="dashboard-widget"
      data-widget-id={widget.id}
      data-editing="true"
      className={cn(
        'ring-primary/35 ring-dashed flex min-w-0 flex-col overflow-hidden rounded-lg ring-1 transition-opacity',
        spanClass,
        isDragging && 'z-20 opacity-60',
      )}
    >
      <div className="bg-muted/70 border-border flex items-center justify-between gap-2 border-b px-2 py-1">
        <div className="flex min-w-0 items-center gap-1">
          <button
            ref={handleRef}
            type="button"
            className="text-muted-foreground hover:text-foreground cursor-grab rounded p-0.5 active:cursor-grabbing"
            aria-label={`Reorder ${widget.title}`}
          >
            <GripVertical className="size-3.5" />
          </button>
          <span className="text-muted-foreground truncate text-[11px] font-medium">
            {widget.title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <div
            role="group"
            aria-label={`Width for ${widget.title}`}
            className="flex items-center gap-0.5"
          >
            {allowedSpans.map((span) => {
              const active = item.span === span;
              return (
                <button
                  key={span}
                  type="button"
                  onClick={() => onSpanChange(span)}
                  className={cn(
                    'rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums transition-colors',
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-background hover:text-foreground',
                  )}
                  aria-pressed={active}
                >
                  {WIDGET_SPAN_LABELS[span]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onRemove}
            className="text-muted-foreground hover:text-destructive border-border ml-0.5 border-l pl-1 transition-colors"
            aria-label={`Remove ${widget.title}`}
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">{widget.render()}</div>
    </div>
  );
}

function AddWidgetPopover({
  widgets,
  activeWidgetIds,
  onAdd,
}: {
  widgets: readonly DashboardWidgetDef[];
  activeWidgetIds: ReadonlySet<string>;
  onAdd: (widget: DashboardWidgetDef) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            size="xs"
            variant="outline"
            data-test="dashboard-add-widget"
            className="gap-1"
          />
        }
      >
        <Plus className="size-3.5" />
        <span>Widget</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-1.5">
        <div className="text-muted-foreground px-2 py-1 text-[11px] font-medium">
          Add widget
        </div>
        <div className="flex max-h-72 flex-col gap-0.5 overflow-y-auto">
          {widgets.map((widget) => {
            const alreadyInView = activeWidgetIds.has(widget.id);
            return (
              <button
                key={widget.id}
                type="button"
                onClick={() => {
                  onAdd(widget);
                  setOpen(false);
                }}
                className="hover:bg-muted flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-foreground truncate text-xs font-medium">
                    {widget.title}
                  </div>
                  {widget.description ? (
                    <div className="text-muted-foreground truncate text-[11px]">
                      {widget.description}
                    </div>
                  ) : null}
                </div>
                <span className="text-muted-foreground shrink-0 text-[11px] tabular-nums">
                  {alreadyInView
                    ? 'Added'
                    : WIDGET_SPAN_LABELS[widget.defaultSpan]}
                </span>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function AddViewPopover({ onCreate }: { onCreate: (title: string) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setTitle('');
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Add dashboard view"
            title="Add dashboard view"
            data-test="dashboard-add-view"
          />
        }
      >
        <Plus className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-2.5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <div className="text-foreground text-xs font-medium">
            New dashboard view
          </div>
          <div className="flex items-center gap-1.5">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Executive, Q4 Focus..."
              aria-label="New dashboard view name"
              className="h-7 text-xs"
              autoFocus
            />
            <Button type="submit" size="xs" disabled={!title.trim()}>
              Add
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export interface DashboardSurfaceProps {
  domainId: string;
  title?: ReactNode;
  meta?: ReactNode;
  headerActions?: ReactNode;
  widgets: readonly DashboardWidgetDef[];
  defaultViews: readonly DashboardView[];
  /** Optional non-dashboard domain tabs rendered alongside dashboard views. */
  extraTabs?: readonly DashboardExtraTab[];
  className?: string;
}

/**
 * Canonical, customizable dashboard surface primitive.
 *
 * - Renders a responsive 12-column `@container/main` CSS Grid tied into
 *   `studio-designer` `--spacing` and `--radius` tokens.
 * - Supports drag-to-reorder (`@dnd-kit/react`), per-widget span presets
 *   (`1/4`, `1/3`, `1/2`, `2/3`, `Full`), adding/removing widgets from the
 *   domain registry, and adding custom dashboard views/tabs.
 */
export function DashboardSurface({
  domainId,
  title,
  meta,
  headerActions,
  widgets,
  defaultViews,
  extraTabs,
  className,
}: DashboardSurfaceProps) {
  const widgetMap = useMemo(
    () => new Map(widgets.map((widget) => [widget.id, widget])),
    [widgets],
  );
  const validWidgetIds = useMemo(
    () => new Set(widgets.map((widget) => widget.id)),
    [widgets],
  );

  const {
    views,
    activeViewId,
    activeView,
    setActiveView,
    addView,
    deleteView,
    reorderItems,
    setItemSpan,
    addWidget,
    removeWidget,
    resetView,
    resetDomain,
  } = useDashboardLayout(domainId, defaultViews, validWidgetIds);

  const [isEditing, setIsEditing] = useState(false);
  const [activeExtraTab, setActiveExtraTab] = useState<string | null>(null);

  const currentTabValue = activeExtraTab ?? activeView?.id ?? activeViewId;
  const isDashboardTabActive = !activeExtraTab && Boolean(activeView);

  const activeWidgetIds = useMemo(
    () => new Set(activeView?.items.map((item) => item.widgetId) ?? []),
    [activeView],
  );

  const showViewBar =
    views.length > 1 || (extraTabs?.length ?? 0) > 0 || isEditing;

  const handleAddView = (viewTitle: string) => {
    addView(viewTitle);
    setActiveExtraTab(null);
    setIsEditing(true);
  };

  const customizeControls = (
    <div className="flex flex-wrap items-center gap-1.5">
      {headerActions}

      <AddViewPopover onCreate={handleAddView} />

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              size="icon-sm"
              variant={isEditing ? 'secondary' : 'outline'}
              onClick={() => {
                if (activeExtraTab) setActiveExtraTab(null);
                setIsEditing((prev) => !prev);
              }}
              aria-label={
                isEditing ? 'Finish customizing' : 'Customize dashboard'
              }
              aria-pressed={isEditing}
              data-test="dashboard-customize-toggle"
            />
          }
        >
          <SlidersHorizontal className="size-4" />
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {isEditing ? 'Done customizing' : 'Customize dashboard'}
        </TooltipContent>
      </Tooltip>
    </div>
  );

  return (
    <div
      data-slot="dashboard-surface"
      data-domain={domainId}
      className={cn(
        'flex flex-col gap-(--dashboard-gap,calc(var(--spacing)*3))',
        className,
      )}
    >
      {title ? (
        <ScreenHeader title={title} meta={meta} actions={customizeControls} />
      ) : (
        <div className="flex items-center justify-end">{customizeControls}</div>
      )}

      <Tabs
        value={currentTabValue}
        onValueChange={(value) => {
          if (value == null) return;
          const next = String(value);
          if (extraTabs?.some((t) => t.id === next)) {
            setActiveExtraTab(next);
            setIsEditing(false);
          } else {
            setActiveExtraTab(null);
            setActiveView(next);
          }
        }}
        className="flex flex-col gap-(--dashboard-gap,calc(var(--spacing)*3))"
      >
        {showViewBar ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList variant="line">
              {views.map((view) => (
                <TabsTrigger key={view.id} value={view.id}>
                  <span>{view.title}</span>
                </TabsTrigger>
              ))}
              {extraTabs?.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id}>
                  {tab.icon}
                  <span>{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {isEditing && isDashboardTabActive && activeView ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <AddWidgetPopover
                  widgets={widgets}
                  activeWidgetIds={activeWidgetIds}
                  onAdd={(widget) =>
                    addWidget(activeView.id, widget.id, widget.defaultSpan)
                  }
                />

                {activeView.isPreset ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => resetView(activeView.id)}
                          aria-label="Reset view layout"
                        />
                      }
                    >
                      <RotateCcw className="size-3.5" />
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Reset view</TooltipContent>
                  </Tooltip>
                ) : views.length > 1 ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => deleteView(activeView.id)}
                          aria-label={`Delete ${activeView.title}`}
                        />
                      }
                    >
                      <Trash2 className="size-3.5" />
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Delete view</TooltipContent>
                  </Tooltip>
                ) : null}

                {views.some((v) => !v.isPreset) ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Reset all views"
                          onClick={resetDomain}
                        />
                      }
                    >
                      <RotateCcw className="size-3.5" />
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      Restore default views
                    </TooltipContent>
                  </Tooltip>
                ) : null}

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        size="icon-xs"
                        aria-label="Done editing"
                        onClick={() => setIsEditing(false)}
                      />
                    }
                  >
                    <Check className="size-3.5" />
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Done</TooltipContent>
                </Tooltip>
              </div>
            ) : null}
          </div>
        ) : null}

        {views.map((view) => (
          <TabsContent key={view.id} value={view.id}>
            {view.items.length === 0 ? (
              <Empty className="min-h-56">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <LayoutGrid className="size-4" />
                  </EmptyMedia>
                  <EmptyTitle>No widgets in {view.title}</EmptyTitle>
                  <EmptyDescription>
                    Add widgets from the catalog to build this view.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <AddWidgetPopover
                    widgets={widgets}
                    activeWidgetIds={activeWidgetIds}
                    onAdd={(widget) => {
                      addWidget(view.id, widget.id, widget.defaultSpan);
                      setIsEditing(true);
                    }}
                  />
                </EmptyContent>
              </Empty>
            ) : isEditing ? (
              <DragDropProvider
                onDragEnd={(event) => {
                  if (event.canceled) return;
                  const { source, target } = event.operation;
                  if (source?.id && target?.id && source.id !== target.id) {
                    const from = view.items.findIndex(
                      (i) => i.instanceId === source.id,
                    );
                    const to = view.items.findIndex(
                      (i) => i.instanceId === target.id,
                    );
                    if (from !== -1 && to !== -1) {
                      reorderItems(view.id, from, to);
                    }
                  }
                }}
              >
                <div className="grid grid-cols-1 items-stretch gap-(--dashboard-gap,calc(var(--spacing)*3)) @md/main:grid-cols-6 @xl/main:grid-cols-12">
                  {view.items.map((item, index) => {
                    const widget = widgetMap.get(item.widgetId);
                    if (!widget) return null;
                    return (
                      <SortableWidgetSlot
                        key={item.instanceId}
                        item={item}
                        widget={widget}
                        index={index}
                        onSpanChange={(span) =>
                          setItemSpan(view.id, item.instanceId, span)
                        }
                        onRemove={() => removeWidget(view.id, item.instanceId)}
                      />
                    );
                  })}
                </div>
              </DragDropProvider>
            ) : (
              <div className="grid grid-cols-1 items-stretch gap-(--dashboard-gap,calc(var(--spacing)*3)) @md/main:grid-cols-6 @xl/main:grid-cols-12">
                {view.items.map((item) => {
                  const widget = widgetMap.get(item.widgetId);
                  if (!widget) return null;
                  const spanClass =
                    SPAN_CLASS_MAP[item.span] ?? SPAN_CLASS_MAP[12];
                  return (
                    <div
                      key={item.instanceId}
                      data-slot="dashboard-widget"
                      data-widget-id={widget.id}
                      className={cn('min-w-0', spanClass)}
                    >
                      {widget.render()}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        ))}

        {extraTabs?.map((tab) => (
          <TabsContent key={tab.id} value={tab.id}>
            {tab.content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
