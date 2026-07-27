import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { consumableItemSchema } from "@/schemas/recipes";

import { ConsumableField } from "../recipe-form/consumable-items";

const editSchema = consumableItemSchema.pick({ quantity: true });

type EditValues = z.infer<typeof editSchema>;

const EditConsumableDialog = ({
  consumable,
  open,
  setOpen,
  onSubmit,
}: {
  consumable: ConsumableField;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSubmit: (values: ConsumableField) => void;
}) => {
  const form = useForm<EditValues>({
    resolver: standardSchemaResolver(editSchema),
    defaultValues: {
      quantity: consumable.quantity,
    },
  });

  const handleSubmit = form.handleSubmit(values => {
    onSubmit({ ...consumable, ...values });
    setOpen(false);
  });

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!next) form.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Edit consumable"
            className="cursor-pointer"
          >
            <Pencil />
          </Button>
        }
      />
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit consumable</DialogTitle>
          <DialogDescription>
            Update the quantity for{" "}
            <span className="font-medium text-foreground">
              {consumable.name}
            </span>
          </DialogDescription>
        </DialogHeader>

        <form
          id="edit-consumable-form"
          onSubmit={e => {
            e.stopPropagation();
            handleSubmit(e);
          }}
          className="space-y-4"
        >
          <Field>
            <FieldLabel htmlFor="quantity">Quantity (pieces)</FieldLabel>
            <Input
              id="quantity"
              type="number"
              step="any"
              className="no-arrows"
              {...form.register("quantity", { valueAsNumber: true })}
            />
            {form.formState.errors.quantity && (
              <FieldError>{form.formState.errors.quantity.message}</FieldError>
            )}
          </Field>
        </form>

        <DialogFooter>
          <DialogClose
            render={
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            }
          />
          <Button type="submit" form="edit-consumable-form">
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditConsumableDialog;
