'use client';

import {
  CookingPot,
  Ham,
  Loader2,
  LogOut,
  Settings,
  User,
  Utensils,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAction } from 'next-safe-action/hooks';

import { signout } from '@/actions/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useWorkspace } from '@/providers/workspace-provider';

const WorkspaceSidebar = () => {
  const { workspace, user } = useWorkspace();
  const pathname = usePathname();

  const { execute: executeSignout, isExecuting: isSigningOut } =
    useAction(signout);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Sidebar variant='inset' className='p-0 '>
      <SidebarHeader className='pt-4 flex-row items-center justify-between'>
        <Button variant='ghost' className='font-bold text-lg'>
          Mise.com
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            nativeButton={false}
            render={
              <Avatar className='mr-2' size='sm'>
                {user.avatarUrl && (
                  <AvatarImage src={user.avatarUrl} alt={user.name ?? ''} />
                )}
                <AvatarFallback>{user.name?.[0] ?? 'U'}</AvatarFallback>
              </Avatar>
            }
          />
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem>
                <User />
                My Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings />
                Settings
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                variant='destructive'
                disabled={isSigningOut}
                onClick={() => executeSignout()}
              >
                {isSigningOut ? (
                  <Loader2 className='animate-spin' />
                ) : (
                  <LogOut />
                )}
                {isSigningOut ? 'Signing out…' : 'Sign out'}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={isActive(`/${workspace.slug}/recipes`)}
                render={
                  <Link href={`/${workspace.slug}/recipes`}>
                    <CookingPot />
                    Recipes
                  </Link>
                }
              />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={isActive(`/${workspace.slug}/ingredients`)}
                render={
                  <Link href={`/${workspace.slug}/ingredients`}>
                    <Ham /> Ingredients
                  </Link>
                }
              />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={isActive(`/${workspace.slug}/consumables`)}
                render={
                  <Link href={`/${workspace.slug}/consumables`}>
                    <Utensils /> Consumables
                  </Link>
                }
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={isActive(`/${workspace.slug}/settings`)}
                render={
                  <Link href={`/${workspace.slug}/settings`}>
                    <Settings /> Settings
                  </Link>
                }
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <div className='px-4 pb-4 text-[11px] text-muted-foreground'>
          © {new Date().getFullYear()} Mise v.1.0.0
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default WorkspaceSidebar;
