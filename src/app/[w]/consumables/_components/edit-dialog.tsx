'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useHookFormAction } from '@next-safe-action/adapter-react-hook-form/hooks';
import { AlertCircleIcon, Pencil } from 'lucide-react';
import { useState } from 'react';

import { updateConsumable } from '@/actions/consumables';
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
import { Consumable } from '@/data/consumables';
import { useWorkspace } from '@/providers/workspace-provider';
import { updateConsumableSchema } from '@/schemas/consumables';

import { ConsumableFormFields } from './consumable-form-fields';

export const EditDialog = ({
  data,
  trigger,
}: {
  data: Consumable;
  trigger?: React.ReactElement;
}) => {
  const [open, setOpen] = useState(false);
  const { workspace } = useWorkspace();

  const { form, action, handleSubmitWithAction, resetFormAndAction } =
    useHookFormAction(
      updateConsumable,
      standardSchemaResolver(updateConsumableSchema),
      {
        formProps: {
          defaultValues: {
            workspaceSlug: workspace.slug,
            id: data.id,
            name: data.name,
            code: data.code ?? '',
            purchasePrice: Number(data.purchasePrice),
            purchaseQty: data.purchaseQty,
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
          <DialogTitle className='sr-only'>Edit consumable</DialogTitle>
          <DialogDescription className='sr-only'>
            Update the details for {data.name}.
          </DialogDescription>
        </DialogHeader>
        <form id='edit-consumable-form' onSubmit={handleSubmitWithAction}>
          <ConsumableFormFields form={form} />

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
              form='edit-consumable-form'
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
