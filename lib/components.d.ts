
export { createGlass, createSpring, renderLensMap, engine, DEFAULTS } from './liquid-glass.js';
export type { GlassOptions, CreateGlassOptions, Glass, Spring, LensMap, LensContours } from './liquid-glass.js';
export function invalidateBackdrop(source: Element): void;

export interface ToastOptions {
  /** 'check' | 'info' | 'alert' | 'bell', trusted SVG markup, or null for none. */
  icon?: 'check' | 'info' | 'alert' | 'bell' | (string & {}) | null;
  /** Milliseconds before it leaves; 0 keeps it. */
  duration?: number;
  action?: { label: string; onClick(): void };
  closeLabel?: string;
  progress?: number | null;
  container?: HTMLElement;
  tone?: 'light';
  /** CSS selector of the backdrop to refract. */
  backdrop?: string;
}

export function toast(message: string, options?: ToastOptions): { close(): void; element: LgToast };

export interface ActionDetail {
  signal: AbortSignal;
  /** Call synchronously from an action, confirm or refresh listener. */
  waitUntil(promise: PromiseLike<unknown>): void;
}
declare class AsyncControl extends HTMLElement {
  readonly state: 'idle' | 'pending' | 'success' | 'error';
  disabled: boolean;
  action?: (signal: AbortSignal) => unknown | PromiseLike<unknown>;
  run(): Promise<void>;
  reset(): void;
}
export class LgActionButton extends AsyncControl { sweep: boolean; }
export class LgSlideConfirm extends AsyncControl { sweep: boolean; strict: boolean; }
declare class Overlay extends HTMLElement {
  open: boolean;
  show(anchor?: HTMLElement): void;
  close(): void;
}
export class LgDialog extends Overlay {
  readonly returnValue: string;
}
declare class Field<T extends HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> extends HTMLElement {
  value: string;
  disabled: boolean;
  readonly control: T;
}
export class LgDatepicker extends Field<HTMLInputElement> {
  time: string;
  min: string;
  max: string;
}
export class LgCarousel extends HTMLElement {
  index: number;
  goTo(index: number): void;
  next(): void;
  previous(): void;
}
export class LgAccordion extends HTMLElement {
  multiple: boolean;
  readonly openIndices: number[];
  open(index: number): void;
  close(index: number): void;
  toggle(index: number): void;
}
export class LgInput extends Field<HTMLInputElement> {
  clear(): void;
}
export class LgTextarea extends Field<HTMLTextAreaElement> {}
export class LgPicker extends Field<HTMLSelectElement> {
  refresh(): void;
}
export class LgChip extends HTMLElement {
  readonly control: HTMLInputElement;
  disabled: boolean;
  selected: boolean;
  value: string;
}
export interface SwipeActionDetail {
  item: HTMLButtonElement | HTMLAnchorElement;
  value: string;
  side: 'start' | 'end';
  fullSwipe: boolean;
}
export class LgSwipeActions extends HTMLElement {
  disabled: boolean;
  readonly side: 'start' | 'end' | null;
  show(side?: 'start' | 'end', focus?: boolean): void;
  close(restore?: boolean): void;
}
export type Choice = string | HTMLOptionElement | { value: string; label?: string; selected?: boolean; disabled?: boolean; scope?: string };
export class LgSearch extends LgInput {
  provider?: (query: string, context: { signal: AbortSignal; scope: string }) => Choice[] | PromiseLike<Choice[]>;
  setOptions(items: Choice[]): void;
  scope: string;
  readonly open: boolean;
  show(): void;
  close(): void;
}
export class LgSelect extends Field<HTMLSelectElement> {
  values: string[];
  setOptions(items: Choice[]): void;
  readonly open: boolean;
  show(): void;
  close(): void;
}
export class LgTabbar extends LgNavbar {
  value: string | null;
}
export class LgPopover extends Overlay {}
export class LgScrollArea extends HTMLElement { refresh(): void; }
export class LgContextMenu extends LgPopover { showAt(x: number, y: number): void; }
export class LgStepper extends HTMLElement {
  readonly control: HTMLInputElement;
  value: number;
  disabled: boolean;
}
export class LgProgress extends HTMLElement {
  readonly control: HTMLProgressElement;
  value: number | null;
  max: number;
}
export class LgSheet extends Overlay {
  readonly snapIndex: number;
  dismissible: boolean;
  fadeFrom: number;
  snapTo(index: number, immediate?: boolean): void;
}
export class LgSwitch extends HTMLElement {
  checked: boolean;
}
export class LgSlider extends HTMLElement {
  values: number[];
  value: number;
}
export class LgRangeSlider extends LgSlider {
  values: [number, number];
}
export class LgCheckbox extends HTMLElement {
  readonly control: HTMLInputElement;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  value: string;
}
export class LgRadioGroup extends HTMLElement {
  readonly inputs: HTMLInputElement[];
  value: string | null;
  disabled: boolean;
}
export class LgTimepicker extends Field<HTMLInputElement> {
  min: string;
  max: string;
}
export class LgTooltip extends HTMLElement {
  readonly open: boolean;
  show(): void;
  close(): void;
}
export class LgSpinner extends HTMLElement {}
type ComponentListener<T, Events> = {
  <K extends keyof Events>(type: K, listener: (this: T, event: CustomEvent<Events[K]>) => void,
    options?: boolean | AddEventListenerOptions): void;
} & HTMLElement['addEventListener'];

export interface CommandDetail {
  item: HTMLButtonElement | HTMLAnchorElement;
  value: string;
}
export interface PageDetail {
  index: number;
}
export class LgPageControl extends HTMLElement {
  addEventListener: ComponentListener<this, {input: PageDetail; change: PageDetail}>;
  index: number;
  count: number;
  disabled: boolean;
  refresh(): void;
}

export interface EditMenuDetail extends CommandDetail {
  text: string;
  range: Range;
}
export class LgEditMenu extends HTMLElement {
  disabled: boolean;
  readonly open: boolean;
  readonly target: Element | null | undefined;
  addEventListener: ComponentListener<this, {select: EditMenuDetail}>;
  show(): void;
  close(): void;
}

export interface ReorderDetail {
  from: number;
  to: number;
  item: HTMLElement;
  values: string[];
}
export class LgReorderList extends HTMLElement {
  disabled: boolean;
  readonly values: string[];
  move(from: number, to: number): boolean;
  cancel(): void;
  refresh(): void;
}

export class LgCommandPalette extends LgDialog {
  disabled: boolean;
  readonly input: HTMLInputElement;
  addEventListener: ComponentListener<this, {select: CommandDetail}>;
  refresh(): void;
  close(restore?: boolean): void;
}

export class LgPullRefresh extends HTMLElement {
  sweep: boolean;
  readonly scroller: LgScrollArea;
  readonly state: 'idle' | 'pulling' | 'armed' | 'pending' | 'error';
  disabled: boolean;
  action?: (signal: AbortSignal) => unknown | PromiseLike<unknown>;
  refresh(): Promise<void>;
  reset(): void;
}

export class LgTextMagnifier extends HTMLElement {
  disabled: boolean;
  zoom: number;
  readonly open: boolean;
  readonly target: Element | null | undefined;
  show(): void;
  close(): void;
}

export class LgMorph extends HTMLElement {
  readonly trigger: HTMLButtonElement;
  open: boolean;
  disabled: boolean;
  show(): void;
  close(): void;
  toggle(): void;
}

export class LgSpotlight extends HTMLElement {
  open: boolean;
  disabled: boolean;
  readonly target: Element | null | undefined;
  readonly interactive: boolean;
  show(id?: string): void;
  close(restore?: boolean): void;
  refresh(): void;
}

export class LgLargeTitle extends HTMLElement {
  readonly progress: number;
  readonly collapsed: boolean;
  refresh(): void;
}

export class LgCounter extends HTMLElement {
  value: number;
  increment(by?: number): number;
}
export class LgBadge extends HTMLElement {
  value: number;
  dot: boolean;
}
export class LgToolbar extends HTMLElement {
  expanded: boolean;
  toggle(): void;
  refresh(): void;
}
export class LgSidebar extends HTMLElement {
  refresh(): void;
  collapsed: boolean;
  value: string | null;
  toggle(): void;
}
export class LgSpeedDial extends HTMLElement {
  refresh(): void;
  open: boolean;
  disabled: boolean;
  show(): void;
  close(restore?: boolean): void;
  toggle(): void;
}
export class LgGlassGroup extends HTMLElement {
  mergeDistance: number;
  track<T extends Animation>(animation: T): T;
  refresh(): void;
}
export class LgSegmented extends HTMLElement {
  value: string | null;
  /** Re-sync the glass copy after changing option labels. */
  refresh(): void;
}
export class LgPinInput extends Field<HTMLInputElement> {
  /** Number of digits, 1–12. Defaults to six. */
  length: number;
  readOnly: boolean;
  required: boolean;
  clear(): void;
  addEventListener: ComponentListener<this, {complete: {value: string}}>;
}
export class LgSplitButton extends Overlay {
  disabled: boolean;
  readonly primary: HTMLButtonElement;
  readonly trigger: HTMLButtonElement;
  refresh(): void;
  show(): void;
  close(restore?: boolean): void;
  addEventListener: ComponentListener<this, {primary: {item: HTMLButtonElement; value: string}}>;
}
export class LgTabs extends HTMLElement {
  value: string | null;
  activation: 'auto' | 'manual';
  refresh(): void;
  addEventListener: ComponentListener<this, {change: {value: string}}>;
}
export class LgButton extends HTMLElement { disabled: boolean; }
export class LgPanel extends HTMLElement {
  /** Reveal or hide content in place. Add materialize for a reversible transition. */
  reveal(visible?: boolean): void;
}
export class LgNavbar extends HTMLElement {
  setCurrent(index: number): void;
  /** Re-sync the glass copy after changing link text. */
  refresh(): void;
}
export interface SplitViewDetail {
  size: number;
  active: 'start' | 'end';
  collapsed: boolean;
  compact: boolean;
}
export class LgSplitView extends HTMLElement {
  /** Expanded width of the start pane, in CSS pixels. */
  size: number;
  collapsed: boolean;
  active: 'start' | 'end';
  readonly compact: boolean;
  disabled: boolean;
  toggle(): void;
  addEventListener: ComponentListener<this, {input: SplitViewDetail; change: SplitViewDetail}>;
}

export class LgPalette extends HTMLElement {
  value: string | null;
  disabled: boolean;
  columns: number;
  readonly selectedLabel: string;
  readonly inputs: HTMLInputElement[];
  setOptions(items: Choice[]): void;
}

export interface NavStackDetail {
  from: string;
  to: string;
  path: string[];
}
export class LgNavStack extends HTMLElement {
  readonly current: string;
  readonly depth: number;
  readonly path: string[];
  disabled: boolean;
  push(key: string): boolean;
  pop(): boolean;
  /** Return to an ancestor in the current path in one transition. */
  popTo(key: string): boolean;
  popToRoot(): boolean;
  refresh(): void;
  addEventListener: ComponentListener<this, {beforechange: NavStackDetail; change: NavStackDetail}>;
}

export interface ImageViewDetail {
  zoom: number;
  x: number;
  y: number;
}
export class LgImageViewer extends Overlay {
  /** A zoom of 1 fits the whole image in the viewport. */
  readonly zoom: number;
  readonly maxZoom: number;
  readonly x: number;
  readonly y: number;
  zoomTo(scale: number, center?: {x: number; y: number}): void;
  reset(): void;
  addEventListener: ComponentListener<this, {zoom: ImageViewDetail}>;
}

export interface ControlCenterDetail {
  previous: string | null;
  expanded: string | null;
}
export class LgControlCenter extends HTMLElement {
  expanded: string | null;
  disabled: boolean;
  expand(key: string): boolean;
  collapse(): boolean;
  toggle(key: string): boolean;
  refresh(): void;
  addEventListener: ComponentListener<this, {beforetoggle: ControlCenterDetail; toggle: ControlCenterDetail}>;
}

export interface TransformDetail {
  /** Offset from the centre of the box in CSS pixels. */
  x: number;
  y: number;
  scale: number;
  /** Clockwise rotation in degrees. */
  rotation: number;
}
export class LgTransformBox extends HTMLElement {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  readonly value: TransformDetail;
  disabled: boolean;
  setTransform(values: Partial<TransformDetail>): void;
  reset(): void;
  addEventListener: ComponentListener<this, {input: TransformDetail; change: TransformDetail}>;
}

export class LgTokenInput extends HTMLElement {
  values: string[];
  disabled: boolean;
  readonly control: HTMLInputElement;
  readonly open: boolean;
  setOptions(items: Choice[]): void;
  show(): void;
  close(): void;
  addEventListener: ComponentListener<this, {remove: {value: string}; pick: {value: string; option: HTMLOptionElement}}>;
}
export class LgCalendar extends HTMLElement {
  value: string;
  end: string;
  range: boolean;
  disabled: boolean;
  setRange(from: string, to?: string): void;
  moveMonth(step: number): void;
}
export class LgSelectionList extends HTMLElement {
  values: string[];
  disabled: boolean;
  editing: boolean;
  selectAll(): void;
  clear(): void;
  refresh(): void;
}
export class LgSubmenu extends HTMLElement {
  readonly trigger: HTMLButtonElement;
  readonly open: boolean;
  disabled: boolean;
  show(focus?: boolean): void;
  close(restore?: boolean): void;
}
export class LgMenubar extends HTMLElement {}
export class LgMenu extends HTMLElement {
  readonly open: boolean;
  show(): void;
  close(): void;
}
export class LgToast extends HTMLElement {}
export class LgDock extends HTMLElement {}
export class LgLens extends HTMLElement {
  configure(next: Partial<{ width: number; height: number; radius: number }> & Record<string, unknown>): void;
  moveTo(x: number, y: number): void;
}
export class Surface {
  constructor(host: HTMLElement, options?: object);
  attach(): void;
  detach(): void;
  update(): void;
}

export class LgMediaControls extends HTMLElement {
  htmlFor: string;
  readonly media: HTMLMediaElement | null;
  /** Resolve the media target and refresh its state. */
  refresh(): void;
  /** Reveal idle controls and restart the optional auto-hide timer. */
  show(): void;
  addEventListener: ComponentListener<this, {playerror: {error: unknown}}>;
}

export interface NotificationDetail { item: HTMLElement; group: string; }
export class LgNotificationStack extends HTMLElement {
  toggleGroup(name: string, expanded?: boolean): void;
  toggleItem(item: HTMLElement, expanded?: boolean): void;
  archive(item: HTMLElement): boolean;
  undo(): HTMLElement | null;
  refresh(): void;
  addEventListener: ComponentListener<this, {archive: NotificationDetail; undo: NotificationDetail}>;
}

export class LgDial extends HTMLElement {
  readonly control: HTMLInputElement;
  value: number;
  wrap: boolean;
  disabled: boolean;
}

declare global {
  interface HTMLElementTagNameMap {
    'lg-pin-input': LgPinInput;
    'lg-split-button': LgSplitButton;
    'lg-tabs': LgTabs;
    'lg-media-controls': LgMediaControls;
    'lg-notification-stack': LgNotificationStack;
    'lg-dial': LgDial;
    'lg-counter': LgCounter;
    'lg-badge': LgBadge;
    'lg-toolbar': LgToolbar;
    'lg-sidebar': LgSidebar;
    'lg-speed-dial': LgSpeedDial;
    'lg-glass-group': LgGlassGroup;
    'lg-text-magnifier': LgTextMagnifier;
    'lg-morph': LgMorph;
    'lg-spotlight': LgSpotlight;
    'lg-large-title': LgLargeTitle;
    'lg-page-control': LgPageControl;
    'lg-edit-menu': LgEditMenu;
    'lg-reorder-list': LgReorderList;
    'lg-command-palette': LgCommandPalette;
    'lg-pull-refresh': LgPullRefresh;
    'lg-swipe-actions': LgSwipeActions;
    'lg-chip': LgChip;
    'lg-textarea': LgTextarea;
    'lg-picker': LgPicker;

    'lg-checkbox': LgCheckbox;
    'lg-radio-group': LgRadioGroup;
    'lg-range-slider': LgRangeSlider;
    'lg-timepicker': LgTimepicker;
    'lg-tooltip': LgTooltip;
    'lg-spinner': LgSpinner;

    'lg-scroll-area': LgScrollArea;
    'lg-context-menu': LgContextMenu;
    'lg-stepper': LgStepper;
    'lg-progress': LgProgress;

    'lg-action-button': LgActionButton;
    'lg-slide-confirm': LgSlideConfirm;
    'lg-sheet': LgSheet;
    'lg-popover': LgPopover;
    'lg-datepicker': LgDatepicker;
    'lg-carousel': LgCarousel;
    'lg-accordion': LgAccordion;
    'lg-input': LgInput;
    'lg-search': LgSearch;
    'lg-select': LgSelect;
    'lg-dialog': LgDialog;
    'lg-tabbar': LgTabbar;
    'lg-switch': LgSwitch;
    'lg-slider': LgSlider;
    'lg-segmented': LgSegmented;
    'lg-button': LgButton;
    'lg-panel': LgPanel;
    'lg-navbar': LgNavbar;
    'lg-menubar': LgMenubar;
    'lg-menu': LgMenu;
    'lg-split-view': LgSplitView;
    'lg-palette': LgPalette;
    'lg-nav-stack': LgNavStack;
    'lg-image-viewer': LgImageViewer;
    'lg-control-center': LgControlCenter;
    'lg-transform-box': LgTransformBox;
    'lg-token-input': LgTokenInput;
    'lg-calendar': LgCalendar;
    'lg-submenu': LgSubmenu;
    'lg-selection-list': LgSelectionList;
    'lg-toast': LgToast;
    'lg-dock': LgDock;
    'lg-lens': LgLens;
  }
  interface HTMLElementEventMap {
    scopechange: CustomEvent<{ scope: string }>;
    pick: CustomEvent<{ value: string; option: HTMLOptionElement }>;
    action: CustomEvent<ActionDetail>;
    confirm: CustomEvent<ActionDetail>;
    refresh: CustomEvent<ActionDetail>;
    reorder: CustomEvent<ReorderDetail>;
    actionerror: CustomEvent<{ error: unknown }>;
    snapchange: CustomEvent<{ index: number }>;
    select: CustomEvent<{ item: HTMLButtonElement; value: string }>;
  }
}
