import { useState } from 'react'
import WorkflowForm from './components/WorkflowForm'
import WorkflowStatus from './pages/WorkflowStatus'
import './index.css'

export default function App() {
  const [workflowId, setWorkflowId] = useState(null)

  const handleWorkflowStarted = (id) => {
    setWorkflowId(id)
  }

  const handleBack = () => {
    setWorkflowId(null)
  }

  return workflowId
    ? <WorkflowStatus workflowId={workflowId} onBack={handleBack} />
    : <WorkflowForm onWorkflowStarted={handleWorkflowStarted} />
}
