'use client'

import { useAuth } from '@/lib/supabase/auth-context'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export function AuthStatus() {
  const { user, signOut } = useAuth()

  if (!user) {
    return null
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarImage src={user.user_metadata?.avatar_url} alt={user.email || ''} />
        <AvatarFallback>
          {user.email?.charAt(0).toUpperCase() || 'U'}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="text-sm font-medium">{user.email}</span>
        <Button 
          variant="link" 
          className="p-0 h-auto text-xs text-muted-foreground"
          onClick={() => signOut()}
        >
          Sign out
        </Button>
      </div>
    </div>
  )
}