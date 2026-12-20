import { useEffect, useMemo, useRef, useState } from 'react';
import { FiFileText, FiImage, FiLayers, FiLink2, FiUpload, FiX } from 'react-icons/fi';

const MAX_TITLE_LENGTH = 300;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB (matches backend upload.js)
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png'];
const URL_IN_TEXT_REGEX = /https?:\/\/[^\s<>"')]+/i;

const TABS = [
  { value: 'text', label: 'Post', icon: FiFileText },
  { value: 'image', label: 'Image', icon: FiImage },
  { value: 'link', label: 'Link', icon: FiLink2 },
  { value: 'image_link', label: 'Image & Link', icon: FiLayers },
];

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Reusable create / edit post form with Text, Image, Link, and Image & Link tabs
export default function PostForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Post',
  onCancel,
  disabled = false,
}) {
  const isEditMode = Boolean(initialValues?._id);

  const [type, setType] = useState(initialValues.type || 'text');
  const [title, setTitle] = useState(initialValues.title || '');
  const [body, setBody] = useState(initialValues.body || '');
  const [url, setUrl] = useState(initialValues.url || '');
  const [imageFile, setImageFile] = useState(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);

  const tabSupportsImage = type === 'image' || type === 'image_link';
  const tabSupportsUrl = type === 'link' || type === 'image_link';

  const hasExistingImage = Boolean(initialValues.image) && !removeExistingImage;
  const hasAnyImage = Boolean(imageFile) || hasExistingImage;
  const willRemoveImage =
    Boolean(initialValues.image) && (removeExistingImage || !tabSupportsImage) && !imageFile;

  const previewUrl = useMemo(() => {
    if (imageFile) return URL.createObjectURL(imageFile);
    if (hasExistingImage) return initialValues.image;
    return '';
  }, [imageFile, hasExistingImage, initialValues.image]);

  useEffect(() => {
    if (!imageFile || !previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile, previewUrl]);

  const initialType = initialValues.type || 'text';
  const initialTitle = (initialValues.title || '').trim();
  const initialBody = (initialValues.body || '').trim();
  const initialUrl = (initialValues.url || '').trim();

  const effectiveTitle = title.trim();
  const effectiveBody = body.trim();
  const effectiveUrl = tabSupportsUrl ? url.trim() : '';

  const effectiveType = (() => {
    const finalHasImage = tabSupportsImage && hasAnyImage;
    const shouldInspectBody = !isEditMode || effectiveBody !== initialBody;
    const bodyHasUrl = shouldInspectBody && URL_IN_TEXT_REGEX.test(effectiveBody);
    const finalHasUrl = Boolean(effectiveUrl) || bodyHasUrl;

    if (finalHasImage && finalHasUrl) return 'image_link';
    if (finalHasImage) return 'image';
    if (finalHasUrl) return 'link';
    return 'text';
  })();

  const isChanged = isEditMode
    ? effectiveTitle !== initialTitle ||
      effectiveBody !== initialBody ||
      effectiveUrl !== initialUrl ||
      Boolean(imageFile) ||
      willRemoveImage ||
      effectiveType !== initialType
    : true;

  // Require tab fields when creating a new post; in edit mode allow removing the image or link
  const missingRequiredImage = !isEditMode && tabSupportsImage && !hasAnyImage;
  const missingRequiredUrl = !isEditMode && tabSupportsUrl && !effectiveUrl;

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
    setRemoveExistingImage(false);
  }

  function handleClearImage() {
    setImageFile(null);
    if (initialValues.image) {
      setRemoveExistingImage(true);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (isEditMode && !isChanged) return;

    if (!effectiveTitle) {
      setError('Title is required.');
      return;
    }

    if (tabSupportsUrl) {
      if (!isEditMode && !effectiveUrl) {
        setError('Please enter a URL.');
        return;
      }
      if (effectiveUrl && !isValidHttpUrl(effectiveUrl)) {
        setError('Please enter a valid URL starting with http:// or https://');
        return;
      }
    }

    if (missingRequiredImage) {
      setError('Please choose a JPG or PNG image to upload.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: effectiveTitle,
        type: effectiveType,
        body: effectiveBody,
        url: effectiveUrl,
        imageFile: tabSupportsImage ? imageFile : null,
        removeImage: willRemoveImage,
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
    !isChanged ||
    !effectiveTitle ||
    missingRequiredUrl ||
    missingRequiredImage;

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

        {tabSupportsUrl && (
          <div className="post-form-field">
            <input
              type="url"
              className="post-form-input"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
        )}

        {tabSupportsImage && (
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
                <button
                  type="button"
                  className="post-form-preview-remove"
                  onClick={handleClearImage}
                  aria-label="Remove image from post"
                  title="Remove image"
                >
                  <FiX aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="post-form-field">
          <textarea
            className="post-form-textarea"
            placeholder={type === 'text' ? 'Text / Notes (optional)' : 'Notes (optional)'}
            rows={type === 'text' ? 6 : 3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>

        {error && (
          <p className="post-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="post-form-actions">
          {onCancel && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={isSubmitDisabled}>
            {submitting ? (isEditMode ? 'Saving...' : 'Posting...') : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}