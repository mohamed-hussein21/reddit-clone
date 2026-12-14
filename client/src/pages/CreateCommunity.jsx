import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCommunity } from '../api/communities.api.js';
import '../styles/community.css';

function ImageUpload({ id, label, file, onChange, disabled }) {
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="community-form-group">
      <label htmlFor={id}>{label} (Optional)</label>

      <p>JPG or PNG, maximum 2 MB.</p>

      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png"
        disabled={disabled}
        onChange={(e) => {
          const selectedFile = e.target.files?.[0];

          if (selectedFile) {
            onChange(selectedFile);
          }

          e.target.value = '';
        }}
      />

      {file && (
        <div className="community-image-preview">
          {preview && (
            <img
              src={preview}
              alt={`${label} preview`}
              className={
                id === 'community-icon'
                  ? 'community-icon-preview'
                  : 'community-banner-preview'
              }
            />
          )}

          <small>{file.name}</small>

          <button
            type="button"
            className="community-remove-image"
            onClick={() => onChange(null)}
            disabled={disabled}
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

export default function CreateCommunity() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('public');

  const [icon, setIcon] = useState(null);
  const [banner, setBanner] = useState(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleImageChange(file, setter) {
    setError('');

    if (!file) {
      setter(null);
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png'];

    if (!allowedTypes.includes(file.type)) {
      setError('Only JPG and PNG images are allowed.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Each image must be under 2 MB.');
      return;
    }

    setter(file);
  }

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
      const formData = new FormData();

      formData.append('name', trimmedName);
      formData.append('title', title.trim());
      formData.append('description', description);
      formData.append('type', type);

      if (icon) {
        formData.append('icon', icon);
      }

      if (banner) {
        formData.append('banner', banner);
      }

      const community = await createCommunity(formData);

      navigate(`/r/${community.name}`);
    } catch (err) {
      setError(err.message || 'Failed to create community.');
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

        <ImageUpload
          id="community-icon"
          label="Community Icon"
          file={icon}
          onChange={(file) => handleImageChange(file, setIcon)}
          disabled={loading}
        />

        <ImageUpload
          id="community-banner"
          label="Community Banner"
          file={banner}
          onChange={(file) => handleImageChange(file, setBanner)}
          disabled={loading}
        />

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