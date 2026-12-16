-- All writers update both directions and the room revision in one transaction.
local members, connections, meta, sequence = unpack(KEYS)
local action, room, sid, created, ttl, revision = unpack(ARGV, 1, 6)
local previous = redis.call('HGET', meta, 'sid')
local snapshot = action == 'snapshot'
local joined = action == 'participant_joined'
local left = action == 'participant_left'
local finished = action == 'room_finished'
local identity, participantSid, joinedAt = unpack(ARGV, 7, 9)

if snapshot then
    -- A later webhook or another completed sync owns this room.
    if tonumber(redis.call('HGET', meta, 'revision') or '0') > tonumber(revision) then
        return -1
    end
elseif joined then
    if previous and previous ~= sid and tonumber(created) <= tonumber(redis.call('HGET', meta, 'created')) then
        return -1
    end
    if previous == sid then
        if redis.call('HGET', meta, 'finished') == '1' then return -1 end
        local last = tonumber(redis.call('HGET', meta, 'at:' .. identity) or '-1')
        if tonumber(joinedAt) <= last then return -1 end
    end
elseif left or finished then
    if previous ~= sid then return -1 end
    if left and redis.call('HGET', connections, identity) ~= participantSid then return -1 end
else
    return -1
end

local function index(id)
    return 'livekit:participant:' .. id .. ':rooms'
end

local function remove(id)
    redis.call('SREM', index(id), room)
    redis.call('SREM', members, id)
    redis.call('HDEL', connections, id)
end

local function add(id, connection, at)
    local rooms = index(id)
    redis.call('SADD', rooms, room)
    redis.call('EXPIRE', rooms, ttl)
    redis.call('SET', rooms .. ':indexed', '1', 'EX', ttl)
    redis.call('SADD', members, id)
    redis.call('HSET', connections, id, connection)
    redis.call('HSET', meta, 'at:' .. id, at)
end

local changed = 0
if snapshot or finished or (joined and previous ~= sid) then
    local expected = {}
    if snapshot then
        for i = 7, #ARGV, 3 do expected[ARGV[i]] = ARGV[i+1] end
    end
    for _, id in ipairs(redis.call('SMEMBERS', members)) do
        if not expected[id] then
            changed = 1
            remove(id)
        end
    end
    if previous ~= sid and sid ~= '' then
        if previous then changed = 1 end
        redis.call('DEL', meta)
    end
    if snapshot then
        if redis.call('HLEN', connections) ~= (#ARGV - 6) / 3 then changed = 1 end
        for i = 7, #ARGV, 3 do
            local id = ARGV[i]
            if redis.call('HGET', connections, id) ~= ARGV[i+1]
                or redis.call('SISMEMBER', members, id) == 0
                or redis.call('SISMEMBER', index(id), room) == 0 then changed = 1 end
        end
    end
    redis.call('DEL', connections)
end

if snapshot then
    for i = 7, #ARGV, 3 do add(ARGV[i], ARGV[i+1], ARGV[i+2]) end
elseif joined then
    add(identity, participantSid, joinedAt)
elseif left then
    remove(identity)
end

if sid ~= '' then redis.call('HSET', meta, 'sid', sid, 'created', created) end
redis.call('HSET', meta, 'finished', (finished or sid == '') and '1' or '0',
    'revision', redis.call('INCR', sequence))
for _, key in ipairs({members, connections, meta}) do redis.call('EXPIRE', key, ttl) end
if snapshot then return changed end
return redis.call('SCARD', members)
