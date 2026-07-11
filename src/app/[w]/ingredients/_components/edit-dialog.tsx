'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useHookFormAction } from '@next-safe-action/adapter-react-hook-form/hooks';
import { AlertCircleIcon, Pencil } from 'lucide-react';
import { useState } from 'react';

import { updateIngredient } from '@/actions/ingredients';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Ingredient } from '@/data/ingredients';
import { useWorkspace } from '@/providers/workspace-provider';
import { updateIngredientSchema } from '@/schemas/ingredients';

import { IngredientFormFields } from './ingredient-form-fields';

export const EditDialog = ({
  data,
  trigger,
}: {
  data: Ingredient;
  trigger?: React.ReactElement;
}) => {
  const [open, setOpen] = useState(false);
  const { workspace } = useWorkspace();

  const { form, action, handleSubmitWithAction, resetFormAndAction } =
    useHookFormAction(
      updateIngredient,
      standardSchemaResolver(updateIngredientSchema),
      {
        formProps: {
          defaultValues: {
            workspaceSlug: workspace.slug,
            id: data.id,
            name: data.name,
            code: data.code ?? '',
            category: data.category,
            purchasePrice: Number(data.purchasePrice),
            purchaseQty: data.purchaseQty,
            baseUnit: data.baseUnit,
            wastePct: data.wastePct,
            wasteSource: data.wasteSource ?? '',
          },
        },
        actionProps: {
          onSuccess: () => {
            setOpen(false);
            resetFormAndAction();
          },
        },
      },
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button variant='outline' size='sm'>
              <Pencil />
              Edit
            </Button>
          )
        }
      />
      <DialogContent showCloseButton={false} className='sm:max-w-4xl pt-0'>
        <DialogHeader>
          <DialogTitle className='sr-only'>Edit ingredient</DialogTitle>
          <DialogDescription className='sr-only'>
            Update the details for {data.name}.
          </DialogDescription>
        </DialogHeader>
        <form id='edit-ingredient-form' onSubmit={handleSubmitWithAction}>
          <IngredientFormFields form={form} />

          {action.result?.serverError && (
            <Alert variant='destructive' className='mt-4'>
              <AlertCircleIcon />
              <AlertDescription>{action.result.serverError}</AlertDescription>
            </Alert>
          )}

          <DialogFooter className='mt-4'>
            <DialogClose render={<Button variant='ghost'>Cancel</Button>} />
            <Button
              type='submit'
              form='edit-ingredient-form'
              disabled={action.isExecuting || !form.formState.isDirty}
            >
              {action.isExecuting ? 'Saving…' : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
