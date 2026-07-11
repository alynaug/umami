'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useHookFormAction } from '@next-safe-action/adapter-react-hook-form/hooks';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { AlertCircleIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { signup } from '@/actions/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { signupSchema } from '@/schemas/auth';

const SignupPage = () => {
  const [showPassword, setShowPassword] = useState(false);

  const { form, action, handleSubmitWithAction } = useHookFormAction(
    signup,
    standardSchemaResolver(signupSchema),
    {
      formProps: {
        defaultValues: {
          workspaceName: '',
          email: '',
          password: '',
        },
      },
    },
  );

  return (
    <div className='dark bg-background text-foreground'>
      <main className='min-h-screen mx-auto max-w-8xl bg-card border rounded-xl grid grid-cols-2'>
        <div className='mx-auto py-10 lg:pt-14 xl:pt-20'>
          <Button
            variant='link'
            nativeButton={false}
            className='px-0'
            render={
              <Link href='/'>
                <ArrowLeft />
                Back
              </Link>
            }
          />
          <div className='max-w-xs mt-4'>
            <h1 className='font-bold text-2xl leading-tight'>
              Create your mise.com account
            </h1>
            <p className='mt-1 text-muted-foreground'>
              Free for individuals. Team plans for collaboration.
            </p>
          </div>

          <form
            onSubmit={handleSubmitWithAction}
            noValidate
            className='mt-12 max-w-sm space-y-6'
          >
            <Field>
              <FieldLabel htmlFor='workspaceName'>Workspace name</FieldLabel>
              <Input id='workspaceName' {...form.register('workspaceName')} />
              {form.formState.errors.workspaceName && (
                <FieldError>
                  {form.formState.errors.workspaceName.message}
                </FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor='email'>Email</FieldLabel>
              <Input
                id='email'
                autoComplete='email'
                {...form.register('email')}
              />
              {form.formState.errors.email && (
                <FieldError>{form.formState.errors.email.message}</FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor='password'>Password</FieldLabel>
              <div className='relative'>
                <Input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='new-password'
                  aria-describedby='password-requirements'
                  {...form.register('password')}
                />
                <Button
                  type='button'
                  size='icon-sm'
                  variant='ghost'
                  className='absolute right-2 inset-y-0 my-auto'
                  onClick={() => setShowPassword(prev => !prev)}
                >
                  {showPassword ? <Eye /> : <EyeOff />}
                </Button>
              </div>
              <ul
                id='password-requirements'
                className='text-muted-foreground [&>li]:list-disc list-inside text-sm'
              >
                <li>Mix of uppercase & lowercase letters</li>
                <li>Minimum 7 characters long</li>
                <li>Contain at least 1 number</li>
              </ul>

              {form.formState.errors.password && (
                <FieldError>
                  {form.formState.errors.password.message}
                </FieldError>
              )}
            </Field>

            {action.result?.serverError && (
              <Alert variant='destructive' className='max-w-md'>
                <AlertCircleIcon />
                <AlertDescription>{action.result.serverError}</AlertDescription>
              </Alert>
            )}

            <div className='mt-8 text-muted-foreground text-sm'>
              By proceeding, you agree to Mice.com&apos;s Terms and Privacy
              Policy.
            </div>
            <Button
              className='w-full'
              type='submit'
              disabled={action.isExecuting || !form.formState.isValid}
            >
              {action.isExecuting ? 'Creating…' : 'Get Started'}
            </Button>
          </form>

          <div className='mt-10 text-muted-foreground text-sm'>
            Already have an account?{' '}
            <Link
              href='/sign-in'
              className='text-foreground font-medium hover:underline underline-offset-4'
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SignupPage;
