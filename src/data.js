const BASE_URL = 'https://webinars.webdev.education-services.ru/sp7-api';

export function initData() {
    let sellers;
    let customers;

    const fetchJson = async (url) => {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Request failed: ${response.status}`);
        }
        return response.json();
    };

    const mapRecords = (data) => data.map(item => ({
        id: item.receipt_id,
        date: item.date,
        seller: sellers[item.seller_id],
        customer: customers[item.customer_id],
        total: item.total_amount
    }));

    const getIndexes = async () => {
        if (!sellers || !customers) {
            [sellers, customers] = await Promise.all([
                fetchJson(`${BASE_URL}/sellers`),
                fetchJson(`${BASE_URL}/customers`)
            ]);
        }
        return {sellers, customers};
    };

    const getRecords = async (query) => {
        const qs = new URLSearchParams(query);
        const records = await fetchJson(`${BASE_URL}/records?${qs.toString()}`);
        return {
            total: records.total,
            items: mapRecords(records.items)
        };
    };

    return {getIndexes, getRecords};
}
