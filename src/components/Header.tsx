import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { Theme } from '@/hooks/useTheme'

interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
}

function LogoMark() {
  return (
    <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
      <span className="grid grid-cols-2 gap-1">
        <span className="size-1.5 rounded-full bg-primary-foreground" />
        <span className="size-1.5 rounded-full bg-brand" />
        <span className="size-1.5 rounded-full bg-brand" />
        <span className="size-1.5 rounded-full bg-primary-foreground" />
      </span>
    </span>
  )
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <LogoMark />
          <div className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold tracking-tight">
              Hexly
            </span>
            <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
              image → hex
            </span>
          </div>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? (
                <Sun className="size-[18px]" />
              ) : (
                <Moon className="size-[18px]" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Switch to {theme === 'dark' ? 'light' : 'dark'} mode
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
