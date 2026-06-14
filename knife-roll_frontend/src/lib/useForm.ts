import { useState, useCallback } from 'react'
import type { z } from 'zod'

type ValidationErrors = Record<string, string>

export function useForm<T extends Record<string, unknown>>(
  schema: z.ZodSchema<T>,
  onSubmit: (data: T) => Promise<void>
) {
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = useCallback(async (data: Record<string, unknown>) => {
    setErrors({})
    const parsed = schema.safeParse(data)
    if (!parsed.success) {
      const fieldErrors: ValidationErrors = {}
      for (const issue of parsed.error.issues) {
        const path = issue.path.join('.')
        if (!fieldErrors[path]) {
          fieldErrors[path] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(parsed.data)
    } finally {
      setSubmitting(false)
    }
  }, [schema, onSubmit])

  const fieldError = (name: string) => errors[name]

  return { errors, fieldError, handleSubmit, submitting }
}
