

"""Module for generating and handling arithmetic equations.
this is a stance for generating arithmetic equations in javascript
"""

from dataclasses import dataclass
from enum import Enum
import random

class Operation(Enum):
    add = "add"
    sub = "sub"
    mul = "mul"
    div = "div"


operation_symbols = {
    Operation.add: "+",
    Operation.sub: "-",
    Operation.mul: "*",
    Operation.div: "/"
}


operation_functions = {
    Operation.add: lambda x1, x2: x1 + x2,
    Operation.sub: lambda x1, x2: x1 - x2,
    Operation.mul: lambda x1, x2: x1 * x2,
    Operation.div: lambda x1, x2: x1 / x2 if x2 != 0 else None
}


@dataclass
class Equation:
    eq_id: int
    operation: Operation
    hidden_index: int
    x1: int
    x2: int
    user_input: int | None = None

    def __str__(self) -> str:
        res = operation_functions[self.operation](self.x1, self.x2)

        place_holder = "_____"
        x1_s = place_holder if self.hidden_index == 0 else str(self.x1)
        x2_s = place_holder if self.hidden_index == 1 else str(self.x2)
        x3_s = place_holder if self.hidden_index == 2 else str(res)

        return f"{x1_s} {operation_symbols[self.operation]} {x2_s} = {x3_s}"


def generate_list_of_equations(n: int) -> list[Equation]:
    equations = []
    for i in range(n):
        eq = Equation(
            eq_id=i,
            operation=random.choice(list(Operation)),
            hidden_index=random.randint(0, 2),
            x1=i,
            x2=i
        )
        equations.append(eq)
    return equations


def main():
    n_equations = 5
    equations = generate_list_of_equations(n_equations)
    for eq in equations:
        print(eq)


if __name__ == "__main__":
    main()
