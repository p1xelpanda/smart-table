import './fonts/ys-display/fonts.css'
import './style.css'

import {initData} from "./data.js";
import {processFormData} from "./lib/utils.js";

import {initTable} from "./components/table.js";
import {initPagination} from "./components/pagination.js";
import {initFiltering} from "./components/filtering.js";
import {initSearching} from "./components/searching.js";
import {initSorting} from "./components/sorting.js";

const api = initData();

/**
 * Сбор и обработка полей из таблицы
 * @returns {Object}
 */
function collectState() {
    const state = processFormData(new FormData(sampleTable.container));
    const rowsPerPage = parseInt(state.rowsPerPage);
    const page = parseInt(state.page ?? 1);

    return {
        ...state,
        rowsPerPage,
        page
    };
}

let renderSequence = 0;
let lastCriteria = null;
let applyFiltering = (query) => query;

/**
 * Перерисовка состояния таблицы при любых изменениях
 * @param {HTMLButtonElement?} action
 */
async function render(action) {
    const currentSequence = ++renderSequence;
    try {
        const state = collectState();
        let query = {};
        query = applySearching(query, state, action);
        query = applyFiltering(query, state, action);
        query = applySorting(query, state, action);

        const criteria = new URLSearchParams({
            ...query,
            rowsPerPage: state.rowsPerPage
        }).toString();
        if (criteria !== lastCriteria || (action && action.name === 'sort')) {
            state.page = 1;
        }
        lastCriteria = criteria;
        query = applyPagination(query, state, action);

        const {total, items} = await api.getRecords(query);
        if (currentSequence !== renderSequence) return;
        updatePagination(total, query);
        sampleTable.render(items);
        clearError();
    } catch (error) {
        if (currentSequence !== renderSequence) return;
        showError(error);
    }
}

const sampleTable = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination']
}, render);

const applySearching = initSearching('search');
const applySorting = initSorting([
    sampleTable.header.elements.sortByDate,
    sampleTable.header.elements.sortByTotal
]);

const {applyPagination, updatePagination} = initPagination(
    sampleTable.pagination.elements,
    (el, page, isCurrent) => {
        const input = el.querySelector('input');
        const label = el.querySelector('span');
        input.value = page;
        input.checked = isCurrent;
        label.textContent = page;
        return el;
    }
);

const appRoot = document.querySelector('#app');
appRoot.appendChild(sampleTable.container);

let errorElement;

const showError = (error) => {
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.setAttribute('role', 'alert');
        sampleTable.container.prepend(errorElement);
    }
    errorElement.textContent = error instanceof Error && error.message
        ? error.message
        : 'Failed to load data';
};

const clearError = () => {
    if (!errorElement) return;
    errorElement.remove();
    errorElement = null;
};

async function init() {
    try {
        const {sellers} = await api.getIndexes();
        applyFiltering = initFiltering(sampleTable.filter.elements, {searchBySeller: sellers});
        await render();
    } catch (error) {
        showError(error);
    }
}

init();
