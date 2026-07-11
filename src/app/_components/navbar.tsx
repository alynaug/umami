import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Navbar() {
  return (
    <header className='sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md'>
      <div className='mx-auto flex h-[72px] w-full max-w-[1240px] items-center justify-between px-6 md:px-10'>
        <Link
          href='/'
          aria-label='Umami — home'
          className='group flex items-baseline gap-1.5'
        >
          <span className='text-[26px] font-semibold leading-none tracking-[-0.04em] text-foreground transition-[letter-spacing] duration-500'>
            Umami
          </span>
          <span className='mb-[3px] h-[6px] w-[6px] rounded-full bg-primary' />
        </Link>

        <nav className='flex items-center gap-3'>
          <Link href='/login' className={buttonVariants({ variant: 'ghost' })}>
            Sign in
          </Link>

          <Link href='/signup' className={cn(buttonVariants(), 'group')}>
            Sign up
            <ArrowRight className='transition-transform duration-300 ease-out group-hover:translate-x-0.5' />
          </Link>
        </nav>
      </div>
    </header>
  );
}
