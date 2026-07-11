'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useHookFormAction } from '@next-safe-action/adapter-react-hook-form/hooks';
import { AlertCircleIcon, Plus } from 'lucide-react';
import { useState } from 'react';

import { createIngredient } from '@/actions/ingredients';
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
import { IngredientUnit } from '@/generated/prisma/enums';
import { useWorkspace } from '@/providers/workspace-provider';
import { createIngredientSchema } from '@/schemas/ingredients';

import { IngredientFormFields } from './ingredient-form-fields';

export const CreateDialog = () => {
  const [open, setOpen] = useState(false);
  const { workspace } = useWorkspace();

  const { form, action, handleSubmitWithAction, resetFormAndAction } =
    useHookFormAction(
      createIngredient,
      standardSchemaResolver(createIngredientSchema),
      {
        formProps: {
          defaultValues: {
            workspaceSlug: workspace.slug,
            name: '',
            code: '',
            category: undefined,
            purchasePrice: 0,
            purchaseQty: 0,
            baseUnit: IngredientUnit.G,
            wastePct: 0,
            wasteSource: '',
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
          <Button>
            New <Plus />
          </Button>
        }
      />
      <DialogContent showCloseButton={false} className='sm:max-w-4xl pt-0'>
        <DialogHeader>
          <DialogTitle className='sr-only'>Create new ingredient</DialogTitle>
          <DialogDescription className='sr-only'>
            Add a new ingredient to {workspace.name}. Set its purchase price,
            quantity, and base unit so recipes can cost against it.
          </DialogDescription>
        </DialogHeader>
        <form id='create-ingredient-form' onSubmit={handleSubmitWithAction}>
          <IngredientFormFields form={form} />

          {action.result?.serverError && (
            <Alert variant='destructive' className='mt-4'>
              <AlertCircleIcon />
              <AlertDescription>{action.result.serverError}</AlertDescription>
            </Alert>
          )}

          <DialogFooter className='mt-4'>
            <DialogClose
              render={
                <Button variant='ghost' onClick={() => form.reset()}>
                  Close
                </Button>
              }
            />
            <Button
              type='submit'
              form='create-ingredient-form'
              disabled={action.isExecuting}
            >
              {action.isExecuting ? 'Saving…' : 'Save ingredient'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
