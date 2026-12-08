import { addMemoryEntry } from './memory-store'
import { proposeHandoff } from './handoff-store'
import { executeWorkflow, loadWorkflowDocument, type WorkflowRun } from './workflow-run'

export async function runWorkflowFile(
  directory: string,
  cwd: string,
  file: string
): Promise<WorkflowRun> {
  const document = await loadWorkflowDocument(cwd, file)
  return executeWorkflow(directory, document, {
    writeMemory: async (step) => {
      await addMemoryEntry(directory, {
        namespace: step.namespace,
        title: step.title,
        body: step.body
      })
    },
    proposeHandoff: async (step) => {
      await proposeHandoff(directory, {
        capabilityId: step.capabilityId,
        task: step.task
      })
    }
  })
}
