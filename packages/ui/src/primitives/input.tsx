import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { fieldStateClassName } from '../recipes/index.js';
import { cn } from '../lib/utils.js';
import { focusRingClassName } from '../recipes/index.js';

export type ControlSize = 'xs' | 'sm' | 'default' | 'lg';

export interface InputProps extends Omit<React.ComponentProps<'input'>, 'children' | 'size'> {
  /** 输入框高度档位，默认随主题密度。 */
  size?: ControlSize;
  /** 原生 `<input size>` 字符宽度属性。 */
  htmlSize?: number;
  /** 标记校验失败状态并同步 `aria-invalid`。 */
  invalid?: boolean;
}

function Input({ className, type, size = 'default', htmlSize, invalid, ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      size={htmlSize}
      data-slot="input"
      data-size={size}
      aria-invalid={invalid || undefined}
      className={cn(
        [
          // Layout
          'h-[var(--rui-component-input-height)] w-full min-w-0',
          // Surface
          'rounded-[var(--rui-component-input-radius)] border',
          fieldStateClassName,
          // Spacing
          'px-[var(--rui-component-input-padding-x)] py-0',
          // Typography
          'text-[length:var(--rui-component-input-font-size)]',
          // Surface
          'outline-none',
          // Layout
          'file:inline-flex file:h-[var(--rui-control-height-xs)] file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground',
          // Keyboard focus
          focusRingClassName,
          // Disabled state
          'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-[var(--rui-opacity-disabled)]',
          // Validation state
          'rui-validation',
        ],
        size === 'xs' && 'h-[var(--rui-control-height-xs)] text-xs',
        size === 'sm' && 'h-[var(--rui-control-height-sm)]',
        size === 'lg' && 'h-[var(--rui-control-height-lg)]',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
