export type Operation = 'add' | 'sub' | 'mul' | 'div'

export const operationSymbols: Record<Operation, string> = {
  add: '+',
  sub: '-',
  mul: '×',
  div: '÷',
}

export const operationFunctions: Record<Operation, (x1: number, x2: number) => number | null> = {
  add: (x1, x2) => x1 + x2,
  sub: (x1, x2) => x1 - x2,
  mul: (x1, x2) => x1 * x2,
  div: (x1, x2) => (x2 === 0 ? null : Math.floor(x1 / x2)),
}

export class Equation {
  constructor(
    public eq_id: number,
    public operation: Operation,
    public hidden_index: number,
    public x1: number,
    public x2: number,
    public user_input: number | null = null,
  ) {}

  get result(): number | null {
    return operationFunctions[this.operation](this.x1, this.x2)
  }

  validateUserInput(userInput: number | null): boolean {
    if (userInput === null) return false

    const expected = [this.x1, this.x2, this.result][this.hidden_index]
    return userInput === expected
  }
}

function randomInteger(min: number, max: number): number {
  if (min > max) {
    throw new RangeError(`Invalid random integer range: ${min} to ${max}`)
  }
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function getSecondNumber(n1: number, operation: Operation, maxValue: number): number {
  let upperLimit = n1
  let lowerLimit = 0

  if (operation === 'add' || operation === 'sub') {
    upperLimit = Math.min(upperLimit, maxValue - n1)
  } else if (operation === 'mul' || operation === 'div') {
    lowerLimit = 1
    upperLimit = Math.max(Math.floor(maxValue / n1), 1)
  }

  return randomInteger(lowerLimit, upperLimit)
}

export function generateListOfEquations(
  count: number,
  operations: Operation[],
  maxValue: number,
): Equation[] {
  if (operations.length === 0) {
    throw new Error('At least one operation is required to generate equations')
  }
  if (maxValue < 2) {
    throw new RangeError('The maximum value must be at least 2')
  }

  const equations: Equation[] = []
  for (let eqId = 0; eqId < count; eqId += 1) {
    const operation = operations[randomInteger(0, operations.length - 1)]
    const n1 = operation === 'mul' || operation === 'div'
      ? randomInteger(1, Math.floor(Math.sqrt(maxValue)) + 1)
      : randomInteger(2, maxValue)
    const n2 = getSecondNumber(n1, operation, maxValue)

    let x1: number
    let x2: number
    if (operation === 'sub') {
      x1 = n1 + n2
      x2 = n1
    } else if (operation === 'div') {
      x1 = n1 * n2
      x2 = n2
    } else {
      x1 = n1
      x2 = n2
    }

    equations.push(new Equation(
      eqId,
      operation,
      randomInteger(0, 2),
      x1,
      x2,
    ))
  }
  return equations
}
