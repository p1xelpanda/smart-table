import {sortMap} from "../lib/sort.js";

export function initSorting(columns) {
    const form = columns[0]?.closest('form');
    if (form) {
        form.addEventListener('reset', () => {
            columns.forEach(column => {
                column.dataset.value = 'none';
            });
        });
    }

    return (query, state, action) => {
        if (action && action.name === 'sort') {
            action.dataset.value = sortMap[action.dataset.value];
            columns.forEach(column => {
                if (column.dataset.field !== action.dataset.field) {
                    column.dataset.value = 'none';
                }
            });
        }

        let sort = null;
        columns.forEach(column => {
            if (column.dataset.value !== 'none') {
                sort = `${column.dataset.field}:${column.dataset.value}`;
            }
        });

        return sort ? Object.assign({}, query, {sort}) : query;
    };
}
