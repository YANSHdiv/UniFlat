import { useState, useRef } from 'react';
import api from '../utils/api';
import { showToast } from './Toast';
import { MAX_IMAGES } from '../utils/constants';
import './ImageUploader.css';

export default function ImageUploader({ images = [], onChange, listingId = null }) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = async (files) => {
    const fileList = Array.from(files);
    const remaining = MAX_IMAGES - images.length;

    if (remaining <= 0) {
      showToast(`Maximum ${MAX_IMAGES} images allowed`, 'warning');
      return;
    }

    const toUpload = fileList.slice(0, remaining);
    setUploading(true);

    try {
      const added = [];
      for (let i = 0; i < toUpload.length; i++) {
        const file = toUpload[i];
        if (!file.type.startsWith('image/')) {
          showToast(`${file.name} is not an image`, 'error');
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          showToast(`${file.name} exceeds 5MB limit`, 'error');
          continue;
        }

        if (listingId) {
          const formData = new FormData();
          formData.append('image', file);
          formData.append('listing_id', listingId);
          formData.append('position', String(images.length + added.length));
          const res = await api.post('/images/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          added.push(res.data);
        } else {
          added.push({
            id: `pending-${Date.now()}-${i}`,
            url: URL.createObjectURL(file),
            file,
            pending: true,
          });
        }
      }
      onChange([...images, ...added]);
      if (added.length > 0) {
        showToast(
          listingId
            ? `${added.length} image(s) uploaded`
            : `${added.length} image(s) ready to upload`,
          'success'
        );
      }
    } catch {
      showToast('Failed to upload image', 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async (image, index) => {
    try {
      if (!image.pending && image.id) {
        await api.delete(`/images/${image.id}`);
      } else if (image.url?.startsWith('blob:')) {
        URL.revokeObjectURL(image.url);
      }
      const updated = images.filter((_, i) => i !== index);
      onChange(updated);
      showToast('Image removed', 'success');
    } catch {
      showToast('Failed to remove image', 'error');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragIn = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragOut = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="image-uploader">
      {/* Drag & Drop Zone */}
      <div
        className={`image-uploader__dropzone ${dragActive ? 'image-uploader__dropzone--active' : ''} ${uploading ? 'image-uploader__dropzone--uploading' : ''}`}
        onDragOver={handleDrag}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload images by clicking or dragging"
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="image-uploader__input"
          aria-hidden="true"
        />
        <div className="image-uploader__dropzone-content">
          <span className="image-uploader__icon">{uploading ? '⏳' : '📸'}</span>
          <p className="image-uploader__text">
            {uploading ? 'Uploading...' : 'Drag & drop images here, or click to browse'}
          </p>
          <p className="image-uploader__hint">
            Max {MAX_IMAGES} images, up to 5MB each
          </p>
        </div>
      </div>

      {/* Previews */}
      {images.length > 0 && (
        <div className="image-uploader__previews">
          {images.map((img, i) => (
            <div key={img.id || i} className="image-uploader__preview animate-scale-in">
              <img src={img.url} alt={`Upload ${i + 1}`} className="image-uploader__preview-img" />
              <button
                type="button"
                className="image-uploader__remove"
                onClick={() => handleRemove(img, i)}
                aria-label={`Remove image ${i + 1}`}
              >
                ✕
              </button>
              {i === 0 && <span className="image-uploader__primary-badge">Cover</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
