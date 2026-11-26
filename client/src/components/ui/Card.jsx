import { cn } from '../../lib/utils'

export function Card({ children, className = '' }) {
  return <section className={cn('rounded-lg border bg-card text-card-foreground shadow-sm card', className)}>{children}</section>
}
