import { ThemePicker } from './_components/theme-picker';

const SettingsPage = () => {
  return (
    <div className='mx-auto max-w-3xl px-6 py-10 space-y-10'>
      <div>
        <h1 className='text-2xl font-bold tracking-tight'>Settings</h1>
        <p className='text-muted-foreground text-sm mt-1'>
          Manage your workspace preferences.
        </p>
      </div>

      <section className='space-y-3'>
        <div>
          <h2 className='text-base font-semibold'>Appearance</h2>
          <p className='text-muted-foreground text-sm'>
            Choose how Umami looks on this device.
          </p>
        </div>
        <ThemePicker />
      </section>
    </div>
  );
};

export default SettingsPage;
