import { isComposingKey } from '../lib/keyboard.js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from 'react';
import {
  FormProvider,
  useController,
  useForm as useRHF,
  useFormContext,
  type ControllerProps,
  type ControllerRenderProps,
  type ControllerFieldState,
  type DefaultValues,
  type FieldPath,
  type FieldValues,
  type FormState,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
} from 'react-hook-form';
import type { StandardSchemaV1 } from '@standard-schema/spec';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../primitives/field.js';
import { cn } from '../lib/utils.js';
import { createAsyncFormController } from './async-form-controller.js';

export { useForm, useFormContext, useFormState, useWatch, useFieldArray } from 'react-hook-form';
export type {
  FieldValues,
  FieldPath,
  UseFormReturn,
  UseFormProps,
  SubmitHandler,
  SubmitErrorHandler,
} from 'react-hook-form';
export { schemaResolver } from './form-resolver.js';

const FormInteractionContext = createContext({
  disabled: false,
  busy: false,
  deferBlur: (blur: () => void) => blur(),
  onFieldBlur: (_name: string) => {},
});

export interface FormProps<T extends FieldValues, Context = unknown, Output = T>
  extends Omit<ComponentProps<'form'>, 'onSubmit' | 'onInvalid' | 'children'> {
  form: UseFormReturn<T, Context, Output>;
  onSubmit: SubmitHandler<Output>;
  onInvalid?: SubmitErrorHandler<T>;
  disabled?: boolean;
  children: ReactNode;
}

/** RHF owns values/validation. This boundary serializes validation + submission and preserves failed drafts. */
export function Form<T extends FieldValues, Context = unknown, Output = T>(
  props: FormProps<T, Context, Output>,
): React.JSX.Element;
export function Form<T extends FieldValues, Output = T>(
  props: AsyncFormProps<T, Output>,
): React.JSX.Element;
export function Form<T extends FieldValues, Context = unknown, Output = T>(
  props: FormProps<T, Context, Output> | AsyncFormProps<T, Output>,
) {
  if ('handle' in props) {
    const { handle, onSubmit, onInvalid, ...frame } = props;
    return (
      <FormFrame
        {...frame}
        form={handle.form}
        onSubmit={() => {}}
        submitForm={() => handle.submit(onSubmit, onInvalid)}
        resetForm={handle.reset}
        onFieldBlur={handle.blur}
      />
    );
  }
  return <FormFrame {...props} />;
}

/** Shared native interaction boundary for synchronous and managed asynchronous forms. */
export function FormFrame<T extends FieldValues, Context = unknown, Output = T>({
  form,
  onSubmit,
  onInvalid,
  disabled = false,
  children,
  className,
  submitForm,
  resetForm,
  onFieldBlur = () => {},
  onReset,
  onCompositionStartCapture,
  onCompositionEndCapture,
  onKeyDownCapture,
  onPointerDownCapture,
  ...props
}: FormProps<T, Context, Output> & {
  submitForm?: () => Promise<unknown>;
  resetForm?: () => void;
  onFieldBlur?: (name: string) => void;
}) {
  const locked = useRef(false);
  const composing = useRef(false);
  const focusAfterUnlock = useRef<HTMLFormElement | null>(null);
  const pointerActive = useRef(false);
  const pendingBlur = useRef(new Set<() => void>());
  const [pending, setPending] = useState(false);
  const busy = pending;
  const deferBlur = useCallback((blur: () => void) => {
    if (pointerActive.current) pendingBlur.current.add(blur);
    else blur();
  }, []);
  useEffect(() => {
    let frame: number | undefined;
    const flush = () => {
      pointerActive.current = false;
      const callbacks = [...pendingBlur.current];
      pendingBlur.current.clear();
      callbacks.forEach((blur) => blur());
    };
    // A blur error must not move a button/checkbox between pointerdown and click.
    // Keyboard blur remains immediate. Pointerup is the fallback for a cancelled click.
    const release = () => {
      frame = requestAnimationFrame(flush);
    };
    window.addEventListener('click', flush);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', flush);
    window.addEventListener('blur', flush);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener('click', flush);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', flush);
      window.removeEventListener('blur', flush);
    };
  }, []);
  useLayoutEffect(() => {
    if (pending || !focusAfterUnlock.current) return;
    const element = focusAfterUnlock.current;
    focusAfterUnlock.current = null;
    element
      .querySelector<HTMLElement>(
        '[aria-invalid="true"]:not([disabled]):not([aria-disabled="true"]):is(input:not([type="hidden"]),textarea,select,button,[tabindex])',
      )
      ?.focus();
  });
  return (
    <FormProvider {...form}>
      <FormInteractionContext.Provider value={{ disabled, busy, deferBlur, onFieldBlur }}>
        <form
          {...props}
          noValidate
          data-slot="form"
          aria-busy={busy}
          className={cn('min-w-0 font-sans text-sm text-foreground', className)}
          onPointerDownCapture={(event) => {
            pointerActive.current = true;
            onPointerDownCapture?.(event);
          }}
          onCompositionStartCapture={(event) => {
            composing.current = true;
            onCompositionStartCapture?.(event);
          }}
          onCompositionEndCapture={(event) => {
            composing.current = false;
            onCompositionEndCapture?.(event);
          }}
          onKeyDownCapture={(event) => {
            if (event.key === 'Enter' && (composing.current || isComposingKey(event.nativeEvent)))
              event.preventDefault();
            onKeyDownCapture?.(event);
          }}
          onReset={(event) => {
            if (disabled || locked.current) {
              event.preventDefault();
              return;
            }
            onReset?.(event);
            if (event.defaultPrevented) return;
            event.preventDefault();
            if (resetForm) resetForm();
            else form.reset();
          }}
          onSubmit={async (event) => {
            event.preventDefault();
            if (disabled || locked.current || composing.current) return;
            const element = event.currentTarget;
            locked.current = true;
            setPending(true);
            try {
              if (submitForm) await submitForm();
              else
                await form.handleSubmit(onSubmit, async (errors, validationEvent) => {
                  try {
                    await onInvalid?.(errors, validationEvent);
                  } catch (error) {
                    form.setError('root.submit', {
                      type: 'validation-callback',
                      message: error instanceof Error ? error.message : '校验处理失败，请重试',
                    });
                  }
                })(event);
            } catch (error) {
              form.setError('root.submit', {
                type: 'submit',
                message: error instanceof Error ? error.message : '保存失败，请重试',
              });
            } finally {
              // Restore focus after React commits the unlocked inputs, not during validation.
              focusAfterUnlock.current = element;
              locked.current = false;
              setPending(false);
            }
          }}
        >
          <fieldset
            disabled={disabled || busy}
            className="m-0 grid min-w-0 gap-[var(--rui-content-gap)] border-0 p-0"
          >
            {children}
          </fieldset>
        </form>
      </FormInteractionContext.Provider>
    </FormProvider>
  );
}

export interface FormControlProps {
  id: string;
  disabled: boolean;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  'aria-required': boolean | undefined;
}
export interface FormFieldRenderProps<T extends FieldValues, Name extends FieldPath<T>> {
  field: ControllerRenderProps<T, Name>;
  fieldState: ControllerFieldState;
  formState: FormState<T>;
  /** Apply to the focusable input/trigger, alongside field ref/name/value handlers. */
  controlProps: FormControlProps;
}
export type FormFieldProps<
  T extends FieldValues,
  Name extends FieldPath<T> = FieldPath<T>,
  Output = T,
> = Omit<ControllerProps<T, Name, Output>, 'render'> & {
  label: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  description?: ReactNode;
  required?: boolean;
  id?: string;
  className?: string;
  render: (props: FormFieldRenderProps<T, Name>) => ReactNode;
};

/** Uses existing Field visuals; render keeps native and Base UI value/ref contracts explicit. */
export function FormField<
  T extends FieldValues,
  Name extends FieldPath<T> = FieldPath<T>,
  Output = T,
>({
  label,
  description,
  required,
  id: suppliedId,
  orientation,
  className,
  render,
  ...controllerProps
}: FormFieldProps<T, Name, Output>) {
  const generatedId = useId();
  const id = suppliedId || generatedId;
  const { disabled, busy, deferBlur, onFieldBlur } = useContext(FormInteractionContext);
  // Do not pass transient submit state to RHF.disabled: that would omit values from the payload.
  const controller = useController<T, Name, Output>(controllerProps);
  const error = controller.fieldState.error;
  const hasDescription = description !== undefined && description !== null && description !== '';
  const describedBy =
    [hasDescription && `${id}-description`, error?.message && `${id}-error`]
      .filter(Boolean)
      .join(' ') || undefined;
  const controlProps: FormControlProps = {
    id,
    disabled: !!(disabled || busy || controller.field.disabled),
    'aria-invalid': !!error,
    'aria-describedby': describedBy,
    'aria-required': required || undefined,
  };
  return (
    <Field
      orientation={orientation}
      data-invalid={!!error}
      data-disabled={controlProps.disabled}
      className={className}
    >
      <FieldLabel htmlFor={id}>
        {label}
        {required && <span aria-hidden="true">*</span>}
      </FieldLabel>
      <FieldContent
        className={
          orientation === 'horizontal'
            ? hasDescription || error?.message
              ? 'order-first flex-none items-start'
              : 'order-first flex-none items-center'
            : undefined
        }
      >
        {render({
          ...controller,
          field: {
            ...controller.field,
            onBlur: () =>
              deferBlur(() => {
                controller.field.onBlur();
                onFieldBlur(controller.field.name);
              }),
          },
          controlProps,
        })}
        {hasDescription && (
          <FieldDescription id={`${id}-description`}>{description}</FieldDescription>
        )}
        {error?.message && <FieldError id={`${id}-error`}>{error.message}</FieldError>}
      </FieldContent>
    </Field>
  );
}

/** Schema-wide errors use the reserved _form key; rejected submissions use root.submit. */
export function FormError({ className, ...props }: ComponentProps<'div'>) {
  const {
    formState: { errors },
  } = useFormContext();
  const messages = [errors._form?.message, errors.root?.submit?.message].filter(
    (message): message is string => typeof message === 'string',
  );
  if (!messages.length) return null;
  return (
    <FieldError {...props} className={className}>
      {messages.join('；')}
    </FieldError>
  );
}

export type AsyncValidationMode = 'onSubmit' | 'onBlur' | 'onChange' | 'onTouched' | 'all';
export interface AsyncFormOptions<Input extends FieldValues, Output = Input> {
  defaultValues: Input;
  /** A new object is a new record/baseline, even when its field values are equal. */
  values?: Input;
  mode?: AsyncValidationMode;
  reValidateMode?: 'onSubmit' | 'onBlur' | 'onChange';
  /** Change when validation dependencies outside field values change. */
  validationKey?: unknown;
  validate: (
    values: Input,
    context: { signal: AbortSignal; reason: 'change' | 'blur' | 'submit' | 'manual' },
  ) => StandardSchemaV1.Result<Output> | Promise<StandardSchemaV1.Result<Output>>;
}

/** RHF manages fields; the coordinator owns asynchronous validation and submission state. */
export function useAsyncForm<Input extends FieldValues, Output = Input>(
  options: AsyncFormOptions<Input, Output>,
) {
  const latest = useRef(options);
  latest.current = options;
  const baseline = useRef(options.values ?? options.defaultValues);
  const form = useRHF<Input>({
    defaultValues: baseline.current as DefaultValues<Input>,
    mode: 'onSubmit',
  });
  const resetting = useRef(false);
  const touched = useRef(new Set<string>());
  const [controller] = useState(() =>
    createAsyncFormController<Input, Output>({
      getValues: () => form.getValues(),
      validate: (values, context) => latest.current.validate(values, context),
      setIssues: (issues) => {
        form.clearErrors();
        const seen = new Set<string>();
        for (const issue of issues) {
          const name =
            issue.path
              ?.map((segment) => (typeof segment === 'object' ? segment.key : segment))
              .join('.') || '_form';
          if (!seen.has(name))
            form.setError(name as FieldPath<Input>, { type: 'async', message: issue.message });
          seen.add(name);
        }
      },
    }),
  );
  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );
  const reset = useCallback(
    (values?: Input) => {
      resetting.current = true;
      controller.reset();
      touched.current.clear();
      if (values !== undefined) baseline.current = values;
      form.reset(baseline.current);
      resetting.current = false;
    },
    [controller, form],
  );
  const external = useRef(options.values);
  const validationKey = useRef(options.validationKey);
  useLayoutEffect(() => {
    if (!Object.is(validationKey.current, options.validationKey)) {
      validationKey.current = options.validationKey;
      controller.invalidate();
    }
  }, [options.validationKey, controller]);
  useLayoutEffect(() => {
    if (external.current !== options.values) {
      external.current = options.values;
      reset(options.values ?? options.defaultValues);
    }
  }, [options.values, options.defaultValues, reset]);
  useEffect(() => {
    const subscription = form.watch((_values, event) => {
      if (resetting.current) return;
      controller.change();
      const current = latest.current;
      const mode = controller.getSnapshot().isSubmitted
        ? (current.reValidateMode ?? 'onChange')
        : (current.mode ?? 'onBlur');
      if (
        mode === 'onChange' ||
        mode === 'all' ||
        (mode === 'onTouched' && !!event.name && touched.current.has(event.name))
      )
        void controller.validate('change');
    });
    return () => {
      subscription.unsubscribe();
      controller.invalidate();
    };
  }, [controller, form]);
  const blur = useCallback(
    (name: string) => {
      touched.current.add(name);
      const current = latest.current;
      const mode = controller.getSnapshot().isSubmitted
        ? (current.reValidateMode ?? 'onChange')
        : (current.mode ?? 'onBlur');
      if (mode === 'onBlur' || mode === 'onTouched' || mode === 'all') {
        controller.blur();
        void controller.validate('blur');
      }
    },
    [controller],
  );
  return {
    form,
    state,
    reset,
    blur,
    validate: controller.validate,
    submit: controller.submit,
    invalidate: controller.invalidate,
  };
}

export type AsyncFormHandle<Input extends FieldValues, Output = Input> = ReturnType<
  typeof useAsyncForm<Input, Output>
>;
export type AsyncFormProps<Input extends FieldValues, Output = Input> = Omit<
  FormProps<Input>,
  'form' | 'onSubmit' | 'onInvalid'
> & {
  handle: AsyncFormHandle<Input, Output>;
  onSubmit: Parameters<AsyncFormHandle<Input, Output>['submit']>[0];
  onInvalid?: Parameters<AsyncFormHandle<Input, Output>['submit']>[1];
};
