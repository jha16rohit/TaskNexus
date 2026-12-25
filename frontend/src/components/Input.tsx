import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { getFieldDescribedBy } from '@/lib/field'
import { Field } from './Field'

interface InputProps extends ComponentPropsWithRef<'input'> {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  hideLabel?: boolean
  fieldClassName?: string
}

export function Input({
  ref,
  id,
  label,
  hint,
  error,
  hideLabel = false,
  fieldClassName,
  className,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <Field
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      className={fieldClassName}
    >
      <input
        {...props}
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={getFieldDescribedBy(inputId, hint, error)}
        className={cn(
          'min-h-11 w-full rounded-control border border-control bg-surface px-3 text-body text-ink transition-[color,background-color,border-color] duration-150 placeholder:text-muted hover:border-control-hover focus-visible:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-muted disabled:opacity-70 motion-reduce:transition-none',
          error && 'border-danger hover:border-danger',
          className,
        )}
      />
    </Field>
  )
}
