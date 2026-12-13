import { useEffect, useMemo, useRef, useState } from 'react';
import { FiFileText, FiImage, FiLink2, FiUpload, FiX } from 'react-icons/fi';

const MAX_TITLE_LENGTH = 300;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB (matches backend upload.js)
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

const TABS = [
  { value: 'text', label: 'Post', icon: FiFileText },
  { value: 'image', label: 'Image', icon: FiImage },
  { value: 'link', label: 'Link', icon: FiLink2 },
];

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Reusable create / edit post form with Text, Image, and Link tabs
export default function PostForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Post',
  onCancel,
  disabled = false,
}) {
  const [type, setType] = useState(initialValues.type || 'text');
  const [title, setTitle] = useState(initialValues.title || '');
  const [body, setBody] = useState(initialValues.body || '');
  const [url, setUrl] = useState(initialValues.url || '');
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);

  const previewUrl = useMemo(() => {
    if (imageFile) return URL.createObjectURL(imageFile);
    return initialValues.image || '';
  }, [imageFile, initialValues.image]);

  useEffect(() => {
    if (!imageFile || !previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile, previewUrl]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    setError('');

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype || file.type)) {
      setError('Only JPG and PNG images are allowed.');
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError('Image must be 2 MB or smaller.');
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setImageFile(file);
  }

  function handleClearImage() {
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }

    const trimmedUrl = url.trim();
    if (type === 'link') {
      if (!trimmedUrl) {
        setError('Please enter a URL for a link post.');
        return;
      }
      if (!isValidHttpUrl(trimmedUrl)) {
        setError('Please enter a valid URL starting with http:// or https://');
        return;
      }
    }

    if (type === 'image' && !imageFile && !initialValues.image) {
      setError('Please choose a JPG or PNG image to upload.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        type,
        body: body.trim(),
        url: type === 'link' ? trimmedUrl : '',
        imageFile: type === 'image' ? imageFile : null,
      });
    } catch (err) {
      setError(err.message || 'Could not submit post.');
    } finally {
      setSubmitting(false);
    }
  }

  const isSubmitDisabled =
    disabled ||
    submitting ||
    !title.trim() ||
    (type === 'link' && !url.trim()) ||
    (type === 'image' && !imageFile && !initialValues.image);

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <div className="post-form-tabs" role="tablist" aria-label="Post type">
        {TABS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={type === value}
            className={`post-form-tab ${type === value ? 'active' : ''}`}
            onClick={() => {
              setType(value);
              setError('');
            }}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="post-form-fields">
        <div className="post-form-field">
          <div className="post-form-title-wrap">
            <input
              type="text"
              className="post-form-input"
              placeholder="Title"
              value={title}
              maxLength={MAX_TITLE_LENGTH}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <span className="post-form-counter">
              {title.length}/{MAX_TITLE_LENGTH}
            </span>
          </div>
        </div>

        {type === 'text' && (
          <div className="post-form-field">
            <textarea
              className="post-form-textarea"
              placeholder="Text (optional)"
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
        )}

        {type === 'image' && (
          <div className="post-form-field">
            <label className="post-form-upload">
              <FiUpload aria-hidden="true" />
              <span>{imageFile ? imageFile.name : 'Choose JPG or PNG image (max 2 MB)'}</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                hidden
              />
            </label>

            {previewUrl && (
              <div className="post-form-preview">
                <img src={previewUrl} alt="Selected upload preview" />
                {imageFile && (
                  <button
                    type="button"
                    className="post-form-preview-remove"
                    onClick={handleClearImage}
                    aria-label="Remove selected image"
                  >
                    <FiX aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            <textarea
              className="post-form-textarea"
              placeholder="Caption / body (optional)"
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
        )}

        {type === 'link' && (
          <div className="post-form-field">
            <input
              type="url"
              className="post-form-input"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />

            <textarea
              className="post-form-textarea"
              placeholder="Notes (optional)"
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
        )}

        {error && (
          <p className="post-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="post-form-actions">
          {onCancel && (
            <button type="button" className="btn-secondary" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={isSubmitDisabled}>
            {submitting ? 'Posting...' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}