import {createComparison, defaultRules} from "../lib/compare.js";

const compare = createComparison(defaultRules);

const toNumber = value => {
    const number = Number(value);
    return value === '' || value == null || Number.isNaN(number) ? undefined : number;
};

export function initFiltering(elements, indexes) {
    Object.keys(indexes).forEach(elementName => {
        elements[elementName].append(
            ...Object.values(indexes[elementName]).map(name => {
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name;
                return option;
            })
        );
    });

    return (data, state, action) => {
        if (action && action.name === 'clear') {
            const field = action.dataset.field;
            const input = action.parentElement.querySelector('input');
            if (input) input.value = '';
            state[field] = '';
        }

        const target = {
            ...state,
            total: [toNumber(state.totalFrom), toNumber(state.totalTo)]
        };
        return data.filter(row => compare(row, target));
    }
}