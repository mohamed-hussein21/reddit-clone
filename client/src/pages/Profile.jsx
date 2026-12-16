import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
    getProfile,
    getUserPosts,
    getUserComments
} from '../api/users.api';

import ProfileHeader from '../components/user/ProfileHeader';

export default function Profile() {
    const { username } = useParams();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [comments, setComments] = useState([]);
    const [tab, setTab] = useState('posts');
    const [error, setError] = useState('');
    const [activityError, setActivityError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadProfile() {
            setLoading(true);
            setError('');
            setActivityError('');
            setProfile(null);
            setPosts([]);
            setComments([]);

            try {
                const data = await getProfile(username);
                setProfile(data);

                try {
                    setPosts(await getUserPosts(username));
                    setComments(await getUserComments(username));
                } catch (error) {
                    setActivityError(error.message);
                }
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [username]);

    async function handleLogout() {
        try {
            await logout();
        } finally {
            navigate('/login');
        }
    }

    if (loading) {
        return <p>Loading profile...</p>;
    }

    if (error) {
        return <p className="auth-error">{error}</p>;
    }

    if (!profile) {
        return null;
    }

    const isOwner = user && user._id === profile._id;

    return (
        <div className="profile-page">
            <ProfileHeader user={profile} isOwner={isOwner} />

            {user && !isOwner && (
                <Link
                    className="profile-button profile-chat-button"
                    to={`/chat?with=${encodeURIComponent(profile.username)}`}
                >
                    Chat
                </Link>
            )}

            {isOwner && (
                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Log Out
                </button>
            )}

            <div className="profile-tabs">
                <button
                    className={tab === 'posts' ? 'active-tab' : ''}
                    onClick={() => setTab('posts')}
                >
                    Posts
                </button>

                <button
                    className={tab === 'comments' ? 'active-tab' : ''}
                    onClick={() => setTab('comments')}
                >
                    Comments
                </button>
            </div>

            {activityError && (
                <p className="auth-error">{activityError}</p>
            )}

            {tab === 'posts' && (
                <div>
                    {posts.length === 0 && !activityError && (
                        <p>No posts yet</p>
                    )}

                    {posts.map(post => {
                        const communityName = post.community?.name;

                        const content = (
                            <>
                                {communityName && (
                                    <span className="profile-community-name">
                                        r/{communityName}
                                    </span>
                                )}

                                <h3>{post.title}</h3>
                                <p>{post.body}</p>
                                <span>{post.score ?? 0} points</span>
                            </>
                        );

                        return communityName ? (
                            <Link
                                className="profile-post profile-post-link"
                                key={post._id}
                                to={`/r/${communityName}/comments/${post._id}`}
                            >
                                {content}
                            </Link>
                        ) : (
                            <div
                                className="profile-post"
                                key={post._id}
                            >
                                {content}
                            </div>
                        );
                    })}
                </div>
            )}

            {tab === 'comments' && (
                <div>
                    {comments.length === 0 && !activityError && (
                        <p>No comments yet</p>
                    )}

                    {comments.map(comment => {
                        const post = comment.post;
                        const communityName = post?.community?.name;

                        return (
                            <div
                                className="profile-comment-card"
                                key={comment._id}
                            >
                                <div className="profile-comment-content">
                                    <p>{comment.body}</p>
                                    <span>{comment.score ?? 0} points</span>
                                </div>

                                {post?._id && communityName ? (
                                    <Link
                                        className="profile-comment-post"
                                        to={`/r/${communityName}/comments/${post._id}`}
                                    >
                                        <small>
                                            Commented on r/{communityName}
                                        </small>

                                        <h4>{post.title}</h4>

                                        <small>View post →</small>
                                    </Link>
                                ) : (
                                    <div className="profile-comment-post">
                                        <small>Post unavailable</small>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}