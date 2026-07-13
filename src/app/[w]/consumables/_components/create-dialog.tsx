'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useHookFormAction } from '@next-safe-action/adapter-react-hook-form/hooks';
import { AlertCircleIcon, Plus } from 'lucide-react';
import { useState } from 'react';

import { createConsumable } from '@/actions/consumables';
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
import { useWorkspace } from '@/providers/workspace-provider';
import { createConsumableSchema } from '@/schemas/consumables';

import { ConsumableFormFields } from './consumable-form-fields';

export const CreateDialog = () => {
  const [open, setOpen] = useState(false);
  const { workspace } = useWorkspace();

  const { form, action, handleSubmitWithAction, resetFormAndAction } =
    useHookFormAction(
      createConsumable,
      standardSchemaResolver(createConsumableSchema),
      {
        formProps: {
          defaultValues: {
            workspaceSlug: workspace.slug,
            name: '',
            code: '',
            purchasePrice: 0,
            purchaseQty: 1,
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
      <DialogContent showCloseButton={false} className='sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>New consumable</DialogTitle>
          <DialogDescription>
            Add packaging, containers, or other non-food items you buy in bulk.
          </DialogDescription>
        </DialogHeader>

        <form id='create-consumable-form' onSubmit={handleSubmitWithAction}>
          <ConsumableFormFields form={form} />

          {action.result?.serverError && (
            <Alert variant='destructive' className='mt-4'>
              <AlertCircleIcon />
              <AlertDescription>{action.result.serverError}</AlertDescription>
            </Alert>
          )}
        </form>
        <DialogFooter>
          <DialogClose
            render={
              <Button variant='ghost' onClick={() => form.reset()}>
                Close
              </Button>
            }
          />
          <Button
            type='submit'
            form='create-consumable-form'
            disabled={action.isExecuting}
          >
            {action.isExecuting ? 'Saving…' : 'Save consumable'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
