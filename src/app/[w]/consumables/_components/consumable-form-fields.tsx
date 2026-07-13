import { UseFormReturn } from 'react-hook-form';
import z from 'zod';

import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { createConsumableSchema } from '@/schemas/consumables';

export type ConsumableFieldsInput = z.input<typeof createConsumableSchema>;

export const ConsumableFormFields = <T extends ConsumableFieldsInput>({
  form,
}: {
  form: UseFormReturn<T>;
}) => {
  const f = form as unknown as UseFormReturn<ConsumableFieldsInput>;
  return (
    <div className='space-y-4 md:grid md:grid-cols-2 md:gap-x-3'>
      <Field>
        <FieldLabel htmlFor='name'>Name</FieldLabel>
        <Input
          id='name'
          type='text'
          placeholder='Takeout box (large)'
          {...f.register('name')}
        />
        {f.formState.errors.name && (
          <FieldError>{f.formState.errors.name.message}</FieldError>
        )}
      </Field>

      <Field>
        <FieldLabel htmlFor='code'>
          Code
          <span className='text-xs text-muted-foreground -translate-x-1 translate-y-px'>
            (optional)
          </span>
        </FieldLabel>
        <Input
          id='code'
          type='text'
          placeholder='SKU-123'
          {...f.register('code')}
        />
        {f.formState.errors.code && (
          <FieldError>{f.formState.errors.code.message}</FieldError>
        )}
      </Field>

      <Field>
        <FieldLabel htmlFor='purchasePrice'>Purchase price</FieldLabel>
        <Input
          id='purchasePrice'
          type='number'
          step='0.01'
          min='0'
          placeholder='0.00'
          className='no-arrows'
          {...f.register('purchasePrice', { valueAsNumber: true })}
        />
        {f.formState.errors.purchasePrice && (
          <FieldError>{f.formState.errors.purchasePrice.message}</FieldError>
        )}
      </Field>

      <Field>
        <FieldLabel htmlFor='purchaseQty'>Purchase quantity</FieldLabel>
        <Input
          id='purchaseQty'
          type='number'
          step='1'
          min='1'
          placeholder='1'
          className='no-arrows'
          {...f.register('purchaseQty', { valueAsNumber: true })}
        />
        {f.formState.errors.purchaseQty && (
          <FieldError>{f.formState.errors.purchaseQty.message}</FieldError>
        )}
      </Field>
    </div>
  );
};
