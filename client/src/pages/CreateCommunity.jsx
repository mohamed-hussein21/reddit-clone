import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCommunity } from '../api/communities.api.js';
import '../styles/community.css';

export default function CreateCommunity() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('public');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();

    if (trimmedName.length < 3 || trimmedName.length > 21) {
      setError('Community name must be between 3 and 21 characters.');
      return;
    }

    if (!/^[A-Za-z0-9_]+$/.test(trimmedName)) {
      setError('Community name can only contain letters, numbers and underscores.');
      return;
    }

    if (description.length > 500) {
      setError('Description cannot exceed 500 characters.');
      return;
    }

    setLoading(true);

    try {
      const community = await createCommunity({
        name: trimmedName,
        title: title.trim(),
        description,
        type,
      });

      navigate(`/r/${community.name}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to create community. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="create-community-page">
      <h1>Create a community</h1>

      <form
        className="create-community-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="community-form-group">
          <label htmlFor="community-name">Name *</label>

          <p>
            Community names must be between 3 and 21 characters.
          </p>

          <input
            id="community-name"
            type="text"
            placeholder="Community name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={21}
            required
          />

          <small>{name.length}/21 characters</small>
        </div>

        <div className="community-form-group">
          <label htmlFor="community-title">Title</label>

          <input
            id="community-title"
            type="text"
            placeholder="Community title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="community-form-group">
          <label htmlFor="community-description">
            Description
          </label>

          <textarea
            id="community-description"
            placeholder="Describe your community"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={4}
          />

          <small>{description.length}/500 characters</small>
        </div>

        <fieldset className="community-type-group">
          <legend>Community type</legend>

          <label className="community-type-option">
            <input
              type="radio"
              name="type"
              value="public"
              checked={type === 'public'}
              onChange={(e) => setType(e.target.value)}
            />

            <div>
              <strong>Public</strong>
              <p>Anyone can view and join this community.</p>
            </div>
          </label>

          <label className="community-type-option">
            <input
              type="radio"
              name="type"
              value="restricted"
              checked={type === 'restricted'}
              onChange={(e) => setType(e.target.value)}
            />

            <div>
              <strong>Restricted</strong>
              <p>A community with restricted participation.</p>
            </div>
          </label>

          <label className="community-type-option">
            <input
              type="radio"
              name="type"
              value="private"
              checked={type === 'private'}
              onChange={(e) => setType(e.target.value)}
            />

            <div>
              <strong>Private</strong>
              <p>
                Only members can view its content.
                Joining requires moderator approval.
              </p>
            </div>
          </label>
        </fieldset>

        {error && (
          <p className="community-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="community-form-actions">
          <button
            type="button"
            onClick={() => navigate('/')}
            disabled={loading}
          >
            Cancel
          </button>

          <button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Community'}
          </button>
        </div>
      </form>
    </div>
  );
}