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
            $or: [
                { name: regex },
                {
                    type: { $ne: 'private' },
                    $or: [
                        { title: regex },
                        { description: regex }
                    ]
                }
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

    return {
        communities: communities.map((community) => {
            if (community.type === 'private') {
                return {
                    _id: community._id,
                    name: community.name,
                    icon: community.icon,
                    type: community.type
                };
            }

            return community;
        }),
        users
    };
};