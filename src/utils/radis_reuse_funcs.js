import { redisClient, isRedisConnected } from '../config/redis.js';
import { matchAllKeys, storeorcreateitemkeybyid, storeorcreateitemskeyslists } from './radia_keys.js';


export const DEFAULT_TTL = Number(process.env.CACHE_TTL_SECONDS) || 3600;
// Radis always return data in string not number
// get cache data using key from redis
export const get = async (key) => {// key => value 
  if (!isRedisConnected()) return null;
  try {
    const data = await redisClient.get(key);

    if (data) {
      console.log(`🟢 [CACHE HIT] Serving from Redis -> "${key}"`);
      return JSON.parse(data);
    }

    console.log(`🟡 [CACHE MISS] Not found in Redis -> "${key}"`);
    return null;
  } catch (err) {
    console.error(`🔴 [CACHE ERROR] Failed to get cache for key "${key}":`, err.message);
    return null;
  }
};
// save data in redis for next time or for future use from db
export const set = async (key, value, ttlSeconds = DEFAULT_TTL) => {
  if (!isRedisConnected()) return;
  try {
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
    console.log(`💾 [CACHE SET] Stored in Redis -> "${key}" (expires in ${ttlSeconds}s)`);
  } catch (err) {
    console.error(`🔴 [CACHE ERROR] Failed to save key "${key}" to cache:`, err.message);
  }
};
// delete cache by key(value)
export const del = async (key) => {
  if (!isRedisConnected()) return;
  try {
    const removed = await redisClient.del(key);
    if (removed > 0) {
      console.log(`🗑️  [CACHE REMOVED] Cleared key -> "${key}"`);
    }
  } catch (err) {
    console.error(`🔴 [CACHE ERROR] Failed to delete key "${key}" from cache:`, err.message);
  }
};
// delete all keys(values) in redis at same time by delete a single key(value)
export const delPattern = async (pattern) => {
  if (!isRedisConnected()) return;

  try {
    let cursor = '0';
    let totalRemoved = 0;

    do {
      const reply = await redisClient.scan(cursor, { MATCH: pattern, COUNT: 100 });
      cursor = String(reply.cursor);

      if (reply.keys.length > 0) {
        await redisClient.del(reply.keys);
        totalRemoved += reply.keys.length;
      }
    } while (cursor !== '0');

    if (totalRemoved > 0) {
      console.log(
        `🗑️  [CACHE REMOVED] Cleared ${totalRemoved} key(s) matching pattern -> "${pattern}"`
      );
    }
  } catch (err) {
    console.error(`🔴 [CACHE ERROR] Failed to clear pattern "${pattern}":`, err.message);
  }
};
// Now Use These functions in below routes functions
// get cached lists of items from redis
// const cached = await getCachedList('todos', req.query);
export const getCachedList = async (resource, query) => { // like "todos":list:{"page":1,"sort":"price"} means filters are applied or "todos":list:{} means no filter
  const key = storeorcreateitemskeyslists(resource, query);// this area give keys list means ["todos":list:{"page":1,"sort":"price"}] to fetch from redis db
  return get(key);
};

// save cached lists of items to redis , not save single item(document)
export const saveCachedList = async (resource, query, data, ttlSeconds = DEFAULT_TTL) => {
  const key = storeorcreateitemskeyslists(resource, query);// this area give keys list means ["todos":list:{"page":1,"sort":"price"}] to store and save it in redis db
  await set(key, data, ttlSeconds);
};

//  this area give single key by idmeans ["todo":123] to fetch from redis db
export const getCachedDoc = async (resource, id) => {
  const key = storeorcreateitemkeybyid(resource, id);// store single key by id not list keys ok
  return get(key);
};

// this is use to store or save single key by id not list keys ok
export const saveCachedDoc = async (resource, id, data, ttlSeconds = DEFAULT_TTL) => {
  const key = storeorcreateitemkeybyid(resource, id);// store single key by id not list keys ok
  await set(key, data, ttlSeconds);
};

// this ares is use to delete single key by id not list keys ok
export const deleteCachedDoc = async (resource, id) => {
  const key = storeorcreateitemkeybyid(resource, id);// store single key by id not list keys ok
  await del(key);
};

// invalidate means reset ,this is use to delete all keys(values) in redis at same time... 
export const invalidateListCache = async (resource) => {
  const pattern = matchAllKeys(resource);// this area give pattern means ["todos":list:*] to delete all keys(values) in redis at same time....
  await delPattern(pattern);// use delpattern to delete all keys(values) in redis at same time....
};
