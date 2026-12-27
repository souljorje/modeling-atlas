export const recipes = {
    Cappuccino: { milk: 150, beans: 18 },
    Espresso: { milk: 0, beans: 18 },
    Latte: { milk: 220, beans: 18 },
};
export type Drink = keyof typeof recipes;
export interface State {
    milk: number;
    beans: number;
    machine: boolean;
    sensor: boolean;
    drink: Drink;
    served: number;
    goal: number;
}
const isDrink = (name: string): name is Drink => Object.hasOwn(recipes, name);
export const fresh = (): State => ({
    milk: 2000,
    beans: 1000,
    machine: true,
    sensor: true,
    drink: 'Cappuccino',
    served: 0,
    goal: 10,
});
export function inspect(s: State) {
    const recipe = recipes[s.drink];
    const limit = Math.min(
        Math.floor(s.beans / recipe.beans),
        recipe.milk ? Math.floor(s.milk / recipe.milk) : Infinity,
    );
    const capacity = s.machine ? limit : 0;
    const needed = Math.max(0, s.goal - s.served);
    const short = Math.max(0, needed * recipe.milk - s.milk);
    const beans = Math.max(0, needed * recipe.beans - s.beans);
    const blocked = !s.machine
        ? 'Switch on the machine.'
        : s.beans < recipe.beans
          ? 'Refill the beans.'
          : s.milk < recipe.milk
            ? 'Refill the milk.'
            : '';
    return { recipe, capacity, blocked, needed, short, beans };
}
export function change(s: State, action: string): State {
    if (action === 'brew') {
        const { recipe, blocked } = inspect(s);
        if (blocked) return s;
        return {
            ...s,
            milk: s.milk - recipe.milk,
            beans: s.beans - recipe.beans,
            served: s.served + 1,
        };
    }
    if (action === 'refill') return { ...s, milk: 2000, beans: 1000 };
    if (action === 'low') return { ...s, milk: 100 };
    if (action === 'reset') return fresh();
    if (action === 'machine' || action === 'sensor') return { ...s, [action]: !s[action] };
    if (isDrink(action)) return { ...s, drink: action };
    if (['5', '10', '15', '20'].includes(action)) return { ...s, goal: Number(action) };
    throw Error('Unknown café action');
}
export function transferAllowed(a: number, b: number, q: number, capacity: number) {
    return Number.isInteger(q) && q > 0 && q <= a && b + q <= capacity;
}

// Evaluate one alternate branch without committing it to the active shift.
export function forecast(state: State, alternative: string) {
    const alternate = change(state, alternative);
    const { capacity, blocked } = inspect(alternate);
    const next = change(alternate, 'brew');
    return { capacity, blocked, alternate, next };
}
