

"""Module for generating and handling arithmetic equations.
this is a stance for generating arithmetic equations in javascript
"""

import random
from dataclasses import dataclass
from enum import Enum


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
    Operation.div: lambda x1, x2: x1 // x2 if x2 != 0 else None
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
        x3 = operation_functions[self.operation](self.x1, self.x2)

        place_holder = "_____"
        x1_s = place_holder if self.hidden_index == 0 else str(self.x1)
        x2_s = place_holder if self.hidden_index == 1 else str(self.x2)
        x3_s = place_holder if self.hidden_index == 2 else str(x3)

        return f"{x1_s} {operation_symbols[self.operation]} {x2_s} = {x3_s}"

    def validate_user_input(self, user_input: int | None) -> bool:
        if user_input is None:
            return False
        x3 = operation_functions[self.operation](self.x1, self.x2)
        return user_input == [self.x1, self.x2, x3][self.hidden_index]


def get_second_num(n1, op, v_max):
    """
    Get the second number for building equation
    """
    upper_limit = n1
    lower_limit = 0

    if op in [Operation.add, Operation.sub]:
        upper_limit = min(upper_limit, v_max - n1)
    elif op in [Operation.mul, Operation.div]:
        lower_limit = 1
        upper_limit = max(v_max // n1, 1)
    else:
        raise ValueError(f"Unknown operation id: {op}")

    return random.randint(lower_limit, upper_limit)


def generate_list_of_equations(n: int) -> list[Equation]:
    equations = []
    v_max = 100
    for i in range(n):

        op = random.choice(list(Operation))
        # when we have division or mult n2
        # has a too big of a prob to be 1

        if op in [Operation.mul, Operation.div]:
            n1 = random.randint(1, int((v_max) ** 0.5) + 1)
        else:
            n1 = random.randint(2, v_max)

        n2 = get_second_num(n1, op, v_max)

        if op == Operation.add:
            x1, x2 = n1, n2
        elif op == Operation.sub:
            x1, x2 = n1 + n2, n1
        elif op == Operation.mul:
            x1, x2 = n1, n2
        elif op == Operation.div:
            x1, x2 = n1 * n2, n2
        else:
            raise ValueError(f"Unknown operation {op}")

        eq = Equation(
            eq_id=i,
            operation=op,
            hidden_index=random.randint(0, 2),
            x1=x1,
            x2=x2
        )
        equations.append(eq)
    return equations


def main():
    n_equations = 10
    equations = generate_list_of_equations(n_equations)
    for eq in equations:
        print(eq)


if __name__ == "__main__":
    main()
