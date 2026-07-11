'use client';

import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, UseFormReturn } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { IngredientCategory, IngredientUnit } from '@/generated/prisma/enums';
import {
  INGREDIENT_CATEGORY_LABEL,
  INGREDIENT_UNIT_LABEL,
} from '@/lib/labels/ingredients';
import { createIngredientSchema } from '@/schemas/ingredients';

// Both create and update inputs share these fields. Update adds `id`, but
// this component doesn't touch it — the parent dialog owns id handling.
export type IngredientFieldsInput = z.input<typeof createIngredientSchema>;

export function IngredientFormFields<T extends IngredientFieldsInput>({
  form,
}: {
  form: UseFormReturn<T>;
}) {
  // Since T extends IngredientFieldsInput, all these field names exist on T
  // — but TS needs a nudge because generic Path<T> is narrower than the union.
  const f = form as unknown as UseFormReturn<IngredientFieldsInput>;

  return (
    <div className='pb-2 space-y-4 md:grid md:grid-cols-2 md:gap-x-3 no-scrollbar max-h-[80vh] overflow-y-auto'>
      <Field>
        <FieldLabel htmlFor='name'>Name</FieldLabel>
        <Input
          id='name'
          type='text'
          placeholder='Cherry tomatoes'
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
        <FieldLabel htmlFor='category'>Category</FieldLabel>
        <Controller
          control={f.control}
          name='category'
          render={({ field }) => (
            <Select value={field.value ?? ''} onValueChange={field.onChange}>
              <SelectTrigger id='category' ref={field.ref} className='w-full'>
                <SelectValue placeholder='Pick a category'>
                  {(value: string) =>
                    value
                      ? INGREDIENT_CATEGORY_LABEL[value as IngredientCategory]
                      : 'Pick a category'
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Object.entries(INGREDIENT_CATEGORY_LABEL).map(
                    ([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        />
        {f.formState.errors.category && (
          <FieldError>{f.formState.errors.category.message}</FieldError>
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

      <Controller
        control={f.control}
        name='purchaseQty'
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor='purchaseQty'>Purchase quantity</FieldLabel>
            <Input
              id='purchaseQty'
              type='number'
              step='1'
              min='0'
              placeholder='0'
              value={field.value.toString()}
              onChange={e => {
                const n = Number.parseFloat(e.target.value) || 0;
                field.onChange(Math.round(n * 100) / 100);
              }}
              className='no-arrows'
            />
            {f.formState.errors.purchaseQty && (
              <FieldError>
                {f.formState.errors.purchaseQty.message}
              </FieldError>
            )}
          </Field>
        )}
      />

      <Field>
        <FieldLabel htmlFor='baseUnit'>Base unit</FieldLabel>
        <Controller
          control={f.control}
          name='baseUnit'
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id='baseUnit' ref={field.ref} className='w-full'>
                <SelectValue placeholder='Pick a unit'>
                  {(value: string) =>
                    value
                      ? INGREDIENT_UNIT_LABEL[value as IngredientUnit]
                      : 'Pick a unit'
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Object.entries(INGREDIENT_UNIT_LABEL).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        />
        {f.formState.errors.baseUnit && (
          <FieldError>{f.formState.errors.baseUnit.message}</FieldError>
        )}
      </Field>

      <div className='md:col-span-2'>
        <WasteSection form={f} />
      </div>
    </div>
  );
}

type WasteMode = 'measure' | 'percent';

function WasteSection({
  form,
}: {
  form: UseFormReturn<IngredientFieldsInput>;
}) {
  const purchaseQty = form.watch('purchaseQty');
  const baseUnit = form.watch('baseUnit') as IngredientUnit;
  const unit = INGREDIENT_UNIT_LABEL[baseUnit] ?? '';

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<WasteMode>('measure');
  const [afterTrimOverride, setAfterTrimOverride] = useState<number | null>(
    null,
  );
  const [percentInput, setPercentInput] = useState<number>(0);

  const afterTrim =
    afterTrimOverride === null
      ? purchaseQty
      : Math.min(afterTrimOverride, purchaseQty);

  const computedPct =
    mode === 'measure'
      ? purchaseQty > 0
        ? Math.max(0, (purchaseQty - afterTrim) / purchaseQty)
        : null
      : Math.max(0, Math.min(1, percentInput / 100));

  useEffect(() => {
    form.setValue('wastePct', computedPct ?? 0, { shouldDirty: true });
  }, [computedPct, form]);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        render={
          <Button
            type='button'
            variant='ghost'
            className='w-full justify-between px-3 rounded-lg h-auto py-2'
          >
            <div className='text-left'>
              <div className='font-medium text-sm'>Waste percentage</div>
              <div className='text-xs text-muted-foreground'>
                Optional — account for trim, spoilage, or unusable parts.
              </div>
            </div>
            <ChevronDown
              className={`size-4 transition-transform ${
                open ? 'rotate-180' : ''
              }`}
            />
          </Button>
        }
      />

      <CollapsibleContent className='px-3 pt-3 pb-4 space-y-4 border rounded-xl mt-1'>
        <p className='text-sm text-muted-foreground max-w-2xl'>
          How much of this ingredient gets discarded before it hits the dish —
          peels, bones, fat, spoilage. Setting 20% means you only use 80% of
          what you paid for, so each {unit || 'unit'} in a recipe costs 25%
          more.
        </p>

        <div className='inline-flex rounded-full border border-border p-0.5 text-sm'>
          {(['measure', 'percent'] as const).map(m => (
            <button
              key={m}
              type='button'
              onClick={() => setMode(m)}
              className={`px-3 py-1 rounded-full transition-colors ${
                mode === m
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {m === 'measure' ? 'Measure' : 'Enter %'}
            </button>
          ))}
        </div>

        {mode === 'measure' ? (
          <div className='space-y-3'>
            <div className='flex items-center justify-between text-sm'>
              <span className='font-medium'>Purchased</span>
              <span className='tabular-nums'>
                {purchaseQty || 0} {unit}
              </span>
            </div>
            <Field className='grid grid-cols-[1fr_auto] items-center gap-x-3'>
              <FieldLabel htmlFor='afterTrim' className='font-medium text-sm'>
                After trim
              </FieldLabel>
              <div className='flex items-center gap-2'>
                <Input
                  id='afterTrim'
                  type='number'
                  min={0}
                  max={purchaseQty}
                  pattern='[0-9]*\.?[0-9]*'
                  className='w-32 text-right no-arrows'
                  value={afterTrim.toString()}
                  onChange={e => {
                    const n = Number.parseFloat(e.target.value) || 0;
                    const clamped = Math.min(Math.max(n, 0), purchaseQty);
                    setAfterTrimOverride(Math.round(clamped * 100) / 100);
                  }}
                />
                <span className='text-sm text-muted-foreground'>{unit}</span>
              </div>
            </Field>
            <div className='flex items-center justify-between text-sm'>
              <span className='font-medium'>Waste percentage</span>
              <span className='tabular-nums'>
                {computedPct !== null
                  ? `${(computedPct * 100).toFixed(1)}%`
                  : '— %'}
              </span>
            </div>
          </div>
        ) : (
          <Field className='grid grid-cols-[1fr_auto] items-center gap-x-3'>
            <FieldLabel
              htmlFor='wastePercent'
              className='text-muted-foreground text-sm'
            >
              Waste percentage
            </FieldLabel>
            <div className='flex items-center gap-2'>
              <Input
                id='wastePercent'
                type='number'
                step='0.1'
                min='0'
                max='100'
                className='w-32 text-right no-arrows'
                value={percentInput.toString()}
                onChange={e => {
                  const n = Number.parseFloat(e.target.value) || 0;
                  const clamped = Math.min(Math.max(n, 0), 100);
                  const rounded = Math.round(clamped * 100) / 100;
                  setPercentInput(rounded);
                  const nextAfterTrim =
                    Math.round(purchaseQty * (1 - rounded / 100) * 100) / 100;
                  setAfterTrimOverride(nextAfterTrim);
                }}
              />
              <span className='text-sm text-muted-foreground'>%</span>
            </div>
          </Field>
        )}

        <Field className='pt-1'>
          <FieldLabel htmlFor='wasteSource'>
            Waste source
            <span className='text-xs text-muted-foreground -translate-x-1 translate-y-px'>
              (optional)
            </span>
          </FieldLabel>
          <Input
            id='wasteSource'
            type='text'
            placeholder='Unused shrimp heads'
            {...form.register('wasteSource')}
          />
        </Field>
      </CollapsibleContent>
    </Collapsible>
  );
}
