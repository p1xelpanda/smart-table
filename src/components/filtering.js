const isDateMask = value => /^[0-9*]{4}-[0-9*]{2}-[0-9*]{2}$/.test(value);
const isAmount = value => /^\d+(\.\d+)?$/.test(value);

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

    return (query, state, action) => {
        if (action && action.name === 'clear') {
            const field = action.dataset.field;
            const input = action.parentElement.querySelector('input');
            if (input) input.value = '';
            state[field] = '';
        }

        const filter = {};
        Object.keys(elements).forEach(key => {
            const element = elements[key];
            if (!['INPUT', 'SELECT'].includes(element.tagName) || !element.value) {
                return;
            }
            if (element.name === 'date' && !isDateMask(element.value)) {
                return;
            }
            if (
                (element.name === 'totalFrom' || element.name === 'totalTo')
                && !isAmount(element.value)
            ) {
                return;
            }
            filter[`filter[${element.name}]`] = element.value;
        });

        const totalFrom = filter['filter[totalFrom]'];
        const totalTo = filter['filter[totalTo]'];
        if (totalFrom !== undefined && totalTo !== undefined && Number(totalFrom) > Number(totalTo)) {
            throw new Error('Invalid total range: totalFrom must not exceed totalTo');
        }

        return Object.keys(filter).length
            ? Object.assign({}, query, filter)
            : query;
    };
}
