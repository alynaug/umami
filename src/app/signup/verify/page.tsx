import { ArrowLeft, MailCheck } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const VerifySignupPage = () => {
  return (
    <main className='dark bg-background text-foreground min-h-screen grid place-items-center px-6'>
      <Card className='w-full max-w-md'>
        <CardHeader className='items-center text-center gap-4'>
          <div className='grid place-items-center size-12 rounded-full bg-primary/10 text-primary'>
            <MailCheck className='size-6' />
          </div>
          <div className='space-y-1.5'>
            <CardTitle className='font-bold text-xl'>
              Check your email
            </CardTitle>
            <CardDescription className='text-balance'>
              We&apos;ve sent you a verification link. Click it to finish
              setting up your workspace.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <ol className='space-y-3 text-muted-foreground text-sm'>
            <li className='flex gap-3'>
              <span className='shrink-0 grid place-items-center size-5 rounded-full bg-muted text-foreground text-[11px] font-semibold'>
                1
              </span>
              <span>Open the email from Mise in your inbox.</span>
            </li>
            <li className='flex gap-3'>
              <span className='shrink-0 grid place-items-center size-5 rounded-full bg-muted text-foreground text-[11px] font-semibold'>
                2
              </span>
              <span>Click the verification link.</span>
            </li>
            <li className='flex gap-3'>
              <span className='shrink-0 grid place-items-center size-5 rounded-full bg-muted text-foreground text-[11px] font-semibold'>
                3
              </span>
              <span>You&apos;ll land right inside your new workspace.</span>
            </li>
          </ol>

          <p className='mt-6 text-muted-foreground text-xs'>
            Didn&apos;t see it? Check your spam folder, or wait a minute and
            look again — mail providers can be slow.
          </p>
        </CardContent>

        <CardFooter className='flex-col gap-2'>
          <Button
            variant='outline'
            nativeButton={false}
            className='w-full'
            render={
              <Link href='/login'>
                <ArrowLeft />
                Back to sign in
              </Link>
            }
          />
        </CardFooter>
      </Card>
    </main>
  );
};

export default VerifySignupPage;
