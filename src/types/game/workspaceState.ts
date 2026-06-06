import type { ExecutionCommand } from './executionCommand'

export interface WorkspaceState {
    generatedCode: string
    commands: ExecutionCommand[]
    isRunning: boolean
}
