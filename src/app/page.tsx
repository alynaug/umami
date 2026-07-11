import { Navbar } from './_components/navbar';

export default function Home() {
  return (
    <div className='relative flex min-h-screen flex-col bg-background text-foreground'>
      <Navbar />
      <main className='relative mx-auto w-full max-w-[1240px] flex-1 px-6 pt-24 md:px-10 md:pt-32'>
        <div className='max-w-2xl'>
          <span className='inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-[11.5px] uppercase tracking-[0.18em] text-secondary-foreground'>
            <span className='h-1.5 w-1.5 rounded-full bg-primary' />
            Now in private beta
          </span>
          <h1 className='mt-6 font-medium text-foreground text-4xl md:text-6xl lg:text-7xl'>
            Know the <span className='text-muted-foreground'>true cost</span> of
            every plate.
          </h1>
          <p className='mt-6 max-w-lg text-muted-foreground lg:text-lg'>
            Umami turns messy spreadsheets into a living cost book — recipes,
            yields, and margins that update the moment a supplier price moves.
          </p>
        </div>
      </main>
    </div>
  );
}
