import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FolderPlus, Send } from 'lucide-react'
import {
  AgentDisconnectedBanner,
  Button,
  Card,
  ErrorState,
  LoadingState,
} from '@/components/ui/Primitives'
import { ApiError } from '@/services/apiClient'
import { veritasApi } from '@/services/veritasApi'

const querySchema = z.object({
  project_id: z.string().uuid('Please select a project'),
  query_text: z.string().min(5, 'Query must be at least 5 characters').max(5000),
})

export function NewVerificationPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [newProjectName, setNewProjectName] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)

  const projectsRes = useQuery({
    queryKey: ['projects', 'all'],
    queryFn: () => veritasApi.listProjects(1, 100),
  })
  const agentStatusRes = useQuery({
    queryKey: ['agents', 'status'],
    queryFn: veritasApi.getAgentsStatus,
  })

  const createProjectMutation = useMutation({
    mutationFn: (name: string) => veritasApi.createProject({ name }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setValue('project_id', created.id)
      setNewProjectName('')
    },
  })

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof querySchema>>({
    resolver: zodResolver(querySchema),
  })

  const onSubmit = async (values: z.infer<typeof querySchema>) => {
    setSubmitError(null)
    try {
      const created = await veritasApi.submitQuery(values)
      await queryClient.invalidateQueries({ queryKey: ['queries'] })
      navigate(`/investigations/${created.id}`)
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Failed to submit query')
    }
  }

  if (projectsRes.isLoading) {
    return <LoadingState label="Loading projects..." />
  }

  const projects = projectsRes.data?.items || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">New Verification</h1>
        <p className="mt-1 text-sm text-slate-500">
          Submit a claim or research question for structured verification.
        </p>
      </div>

      {agentStatusRes.data && !agentStatusRes.data.configured && (
        <AgentDisconnectedBanner missingRoles={agentStatusRes.data.missing_roles} />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {submitError && <ErrorState message={submitError} />}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Project</label>
              <select
                {...register('project_id')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                defaultValue=""
              >
                <option value="" disabled>
                  Select a project...
                </option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {errors.project_id && (
                <p className="mt-1 text-xs text-rose-600">{errors.project_id.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Verification Query
              </label>
              <textarea
                rows={6}
                {...register('query_text')}
                placeholder="Enter the claim, hypothesis, or multi-part statement to verify..."
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.query_text && (
                <p className="mt-1 text-xs text-rose-600">{errors.query_text.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting}>
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Verification Query'}
            </Button>
          </form>
        </Card>

        <Card className="h-fit">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <FolderPlus className="h-4 w-4 text-blue-600" />
            Quick Create Project
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Group related verification queries under a dedicated project.
          </p>
          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="e.g., Clinical Trial Audit 2026"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={newProjectName.trim().length < 2 || createProjectMutation.isPending}
              onClick={() => createProjectMutation.mutate(newProjectName.trim())}
            >
              {createProjectMutation.isPending ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
