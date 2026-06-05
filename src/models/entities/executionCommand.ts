export type ExecutionCommand =
    | { type: 'move'; value: number }
    | { type: 'turnRight'; value: number }
    | { type: 'turnLeft'; value: number }
    | { type: 'wait'; value: number }
    | { type: 'changeX'; value: number }
    | { type: 'changeY'; value: number }
    | { type: 'goTo'; x: number; y: number }
    | { type: 'nextCostume' }
    | { type: 'playSound' }
    | { type: 'repeat'; times: number; body: ExecutionCommand[] }
    | { type: 'forever'; body: ExecutionCommand[] }
    | { type: 'bounceOnEdge' }
    | { type: 'startSound' }
    | { type: 'ifAtEdge'; body: ExecutionCommand[] }
    | { type: 'ifNotAtEdge'; body: ExecutionCommand[] }
