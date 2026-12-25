import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import { getFieldDescribedBy } from '@/lib/field'
import { Field } from './Field'

interface SelectProps extends ComponentPropsWithRef<'select'> {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  hideLabel?: boolean
  fieldClassName?: string
}

export function Select({
  ref,
  id,
  label,
  hint,
  error,
  hideLabel = false,
  fieldClassName,
  className,
  children,
  ...props
}: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <Field
      id={selectId}
      label={label}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      className={fieldClassName}
    >
      <div className="relative">
        <select
          {...props}
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={getFieldDescribedBy(selectId, hint, error)}
          className={cn(
            'min-h-11 w-full appearance-none rounded-control border border-control bg-surface py-2 pr-10 pl-3 text-body text-ink transition-[color,background-color,border-color] duration-150 hover:border-control-hover focus-visible:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-muted disabled:opacity-70 motion-reduce:transition-none',
            error && 'border-danger hover:border-danger',
            className,
          )}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-[18px] -translate-y-1/2 text-muted"
        />
      </div>
    </Field>
  )
}
