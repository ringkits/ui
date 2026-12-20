export const controlTransitionClassName = [
  'transition-[background-color,border-color,color,box-shadow,scale]',
  'duration-[var(--rui-motion-duration)]',
  'ease-[var(--rui-motion-easing-emphasized)]',
  'motion-reduce:transition-none',
].join(' ');

export const controlPressClassName =
  'motion-safe:active:not-aria-[haspopup]:scale-[var(--rui-motion-press-scale)]';

export const controlSolidElevationClassName =
  'rui-material-control shadow-[var(--rui-control-elevation-solid)]';

export const controlSurfaceElevationClassName =
  'rui-material-control shadow-[var(--rui-control-elevation)]';

export const controlDestructiveElevationClassName =
  'rui-material-control shadow-[var(--rui-control-elevation-destructive)]';

export const thumbElevationClassName = 'shadow-[var(--rui-thumb-elevation)]';

export const controlOutlineSurfaceClassName = [
  'border border-[var(--rui-component-button-outline-border)]',
  'bg-[var(--rui-component-button-outline-bg-rest)]',
  'text-[var(--rui-component-button-outline-fg)]',
  'hover:border-[var(--rui-component-button-outline-border-hover)] hover:bg-[var(--rui-component-button-outline-bg-hover)]',
  controlSurfaceElevationClassName,
].join(' ');

export const controlGhostSurfaceClassName = [
  'bg-[var(--rui-component-button-ghost-bg-rest)]',
  'text-muted-foreground',
  'hover:bg-[var(--rui-component-button-ghost-bg-hover)]',
  'hover:text-foreground',
].join(' ');
