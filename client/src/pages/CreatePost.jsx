import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { handleApiError } from '../api/auth.api';
import { createPost } from '../api/posts.api';
import PostForm from '../components/post/PostForm';
import RightSidebar from '../components/layout/RightSidebar';
import Spinner from '../components/common/Spinner';
import '../styles/feed.css';

async function fetchJoinedCommunities() {
  const response = await api.get('/users/me/communities').catch(handleApiError);
  const memberships = Array.isArray(response.data) ? response.data : [];
  return memberships.map((item) => item?.community).filter(Boolean);
}

async function fetchCommunityByName(name) {
  const cleanName = name.trim().replace(/^r\//i, '');
  const response = await api
    .get(`/communities/${encodeURIComponent(cleanName)}`)
    .catch(handleApiError);
  return response.data;
}

// Create post page: /submit and /r/:name/submit
export default function CreatePost() {
  const { name: urlCommunityName } = useParams();
  const navigate = useNavigate();

  const [communities, setCommunities] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loadingCommunities, setLoadingCommunities] = useState(true);
  const [lookupName, setLookupName] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [communityError, setCommunityError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const joined = await fetchJoinedCommunities();
        let list = joined;
        let initialSelected = joined[0]?._id || '';

        if (urlCommunityName) {
          const existing = joined.find(
            (c) => c.name?.toLowerCase() === urlCommunityName.toLowerCase()
          );

          if (existing) {
            initialSelected = existing._id;
          } else {
            try {
              const target = await fetchCommunityByName(urlCommunityName);
              if (target?._id) {
                list = [target, ...joined];
                initialSelected = target._id;
              }
            } catch (err) {
              if (!ignore) setCommunityError(err.message);
            }
          }
        }

        if (!ignore) {
          setCommunities(list);
          setSelectedId(initialSelected);
        }
      } catch (err) {
        if (!ignore) setCommunityError(err.message || 'Could not load communities');
      } finally {
        if (!ignore) setLoadingCommunities(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [urlCommunityName]);

  const selectedCommunity = communities.find((c) => c._id === selectedId) || null;

  async function handleLookupCommunity(e) {
    e.preventDefault();
    const cleaned = lookupName.trim().replace(/^r\//i, '');
    if (!cleaned) return;

    setLookupLoading(true);
    setCommunityError('');

    try {
      const found = await fetchCommunityByName(cleaned);
      if (!found?._id) {
        setCommunityError('Community not found.');
        return;
      }

      setCommunities((prev) =>
        prev.some((c) => c._id === found._id) ? prev : [found, ...prev]
      );
      setSelectedId(found._id);
      setLookupName('');
      toast.success(`Selected r/${found.name}`);
    } catch (err) {
      setCommunityError(err.message || 'Community not found');
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleCreatePost(formData) {
    if (!selectedCommunity) {
      throw new Error('Please select a community first.');
    }

    const post = await createPost({
      ...formData,
      community: selectedCommunity._id,
    });

    toast.success('Post created!');
    navigate(`/r/${selectedCommunity.name}/comments/${post._id}`);
  }

  return (
    <div className="feed-page">
      <div className="feed-main">
        <h1 className="create-post-heading">Create a post</h1>

        <div className="create-post-community">
          {loadingCommunities ? (
            <Spinner />
          ) : (
            <>
              <label htmlFor="community-select" className="create-post-label">
                Community
              </label>

              {communities.length > 0 ? (
                <select
                  id="community-select"
                  className="create-post-select"
                  value={selectedId}
                  onChange={(e) => {
                    setSelectedId(e.target.value);
                    setCommunityError('');
                  }}
                >
                  {communities.map((c) => (
                    <option key={c._id} value={c._id}>
                      r/{c.name}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="create-post-hint">
                  You haven&apos;t joined any communities yet. Enter a community name below to post
                  in it.
                </p>
              )}

              <form className="create-post-lookup" onSubmit={handleLookupCommunity}>
                <input
                  type="text"
                  className="post-form-input"
                  placeholder="Or find community by name (e.g. seed_programming)"
                  value={lookupName}
                  onChange={(e) => setLookupName(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn-secondary"
                  disabled={lookupLoading || !lookupName.trim()}
                >
                  {lookupLoading ? 'Finding...' : 'Select'}
                </button>
              </form>

              {communityError && (
                <p className="post-form-error" role="alert">
                  {communityError}
                </p>
              )}
            </>
          )}
        </div>

        <PostForm
          onSubmit={handleCreatePost}
          submitLabel="Post"
          onCancel={() => navigate(-1)}
          disabled={!selectedCommunity}
        />
      </div>

      <RightSidebar community={selectedCommunity} />
    </div>
  );
}