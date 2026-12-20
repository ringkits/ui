import { Field, FieldLabel, Input } from '@ringkits/ui/basic';

export default function InputSizesExample() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Field>
        <FieldLabel htmlFor="input-size-xs">超紧凑档位（xs）</FieldLabel>
        <Input id="input-size-xs" size="xs" defaultValue="size='xs'" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-size-sm">紧凑档位（sm）</FieldLabel>
        <Input id="input-size-sm" size="sm" defaultValue="size='sm'" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-size-default">标准档位（default）</FieldLabel>
        <Input id="input-size-default" size="default" defaultValue="size='default'" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-size-lg">宽松档位（lg）</FieldLabel>
        <Input id="input-size-lg" size="lg" defaultValue="size='lg'" />
      </Field>
    </div>
  );
}
