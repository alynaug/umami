'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useHookFormAction } from '@next-safe-action/adapter-react-hook-form/hooks';
import { AlertCircleIcon, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { signin } from '@/actions/auth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { signinSchema } from '@/schemas/auth';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);

  const { form, action, handleSubmitWithAction } = useHookFormAction(
    signin,
    standardSchemaResolver(signinSchema),
    {
      formProps: {
        defaultValues: { email: '', password: '' },
      },
    },
  );

  return (
    <main className='dark bg-background text-foreground min-h-screen grid place-items-center'>
      <Card className='w-full max-w-sm'>
        <CardHeader className='text-center'>
          <CardTitle className='font-bold text-xl'>Mise.com</CardTitle>
          <CardDescription>Welcome back! Sign in to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id='login-form'
            onSubmit={handleSubmitWithAction}
            noValidate
            className='flex flex-col gap-6'
          >
            <Field className='grid gap-2'>
              <FieldLabel htmlFor='email'>Email</FieldLabel>
              <Input
                id='email'
                type='email'
                autoComplete='email'
                placeholder='m@example.com'
                {...form.register('email')}
              />
              {form.formState.errors.email && (
                <FieldError>{form.formState.errors.email.message}</FieldError>
              )}
            </Field>

            <Field className='grid gap-2'>
              <div className='flex items-center'>
                <FieldLabel htmlFor='password'>Password</FieldLabel>
                <Link
                  href='/forgot-password'
                  className='ml-auto inline-block text-muted-foreground text-xs underline-offset-4 hover:underline'
                >
                  Forgot your password?
                </Link>
              </div>
              <div className='relative'>
                <Input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='current-password'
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
          </form>
        </CardContent>
        <CardFooter className='flex-col gap-2'>
          <Button
            form='login-form'
            type='submit'
            className='w-full'
            disabled={action.isExecuting}
          >
            {action.isExecuting ? 'Signing in…' : 'Login'}
          </Button>
          <Button
            variant='ghost'
            nativeButton={false}
            className='w-full'
            render={<Link href='/signup'>Create an account</Link>}
          />
        </CardFooter>
      </Card>
    </main>
  );
};

export default LoginPage;
