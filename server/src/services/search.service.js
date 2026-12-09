import Community from '../models/Community.js';
import User from '../models/User.js';

export const search = async (keyword) => {
    const escapedKeyword = keyword.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );

    const regex = new RegExp(escapedKeyword, 'i');

    const [communities, users] = await Promise.all([
        Community.find({
            type: { $ne: 'private' },
            $or: [
                { name: regex },
                { title: regex },
                { description: regex }
            ]
        })
            .select('name title icon membersCount type')
            .limit(20)
            .lean(),

        User.find({
            $or: [
                { username: regex },
                { displayName: regex }
            ]
        })
            .select('username displayName avatar karma')
            .limit(20)
            .lean()
    ]);

    return { communities, users };
};