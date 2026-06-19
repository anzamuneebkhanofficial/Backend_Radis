//  createAllItemsKey('products', { category: 'shoes', price: 100 })
//  OR output key with filter like products:list:{"page":1,"sort":"price"}
//  OR without filter like products:list: {}
// this only store list of items or not store single item.
const storeorcreateitemskeyslists = (resourcePrefix, query = {}) => {
    const sortedQuery = Object.keys(query)
        .sort()
        .reduce((acc, key) => {
            acc[key] = query[key];
            return acc;
        }, {});

    return `${resourcePrefix}:list:${JSON.stringify(sortedQuery)}`;
};
// this is use to store keys list like * in end to target all list keys or all keys of a resource
const matchAllKeys = (resourcePrefix) => `${resourcePrefix}:list:*`;// output like todo or user or product:list:* 
const storeorcreateitemkeybyid = (resourcePrefix, id) => `${resourcePrefix}:${id}`;// this only store item or data key by id or single key not list 
export {
    storeorcreateitemskeyslists,
    matchAllKeys,
    storeorcreateitemkeybyid
}


