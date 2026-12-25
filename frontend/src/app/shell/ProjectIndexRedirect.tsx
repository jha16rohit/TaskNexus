import { Navigate, useParams } from 'react-router-dom'

export function ProjectIndexRedirect() {
  const params = useParams()
  const projectId = params.projectId

  return <Navigate to={projectId ? `/projects/${projectId}/summary` : '/projects'} replace />
}
