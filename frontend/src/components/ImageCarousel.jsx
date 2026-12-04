import { useState, useRef, useEffect, useCallback } from 'react';
import './ImageCarousel.css';

export default function ImageCarousel({ images = [] }) {
  const [current, setCurrent] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const trackRef = useRef(null);

  const total = images.length;

  const goTo = useCallback((index) => {
    if (index < 0) setCurrent(total - 1);
    else if (index >= total) setCurrent(0);
    else setCurrent(index);
  }, [total]);

  const prev = () => goTo(current - 1);
  const next = () => goTo(current + 1);

  // Keyboard
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  // Touch
  const handleTouchStart = (e) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd = (e) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
      else prev();
    }
    setTouchStart(null);
  };

  if (!total) {
    return (
      <div className="carousel__empty">
        <span>🖼️</span>
        <p>No images available</p>
      </div>
    );
  }

  return (
    <div
      className="carousel"
      role="region"
      aria-label="Image carousel"
      aria-roledescription="carousel"
    >
      <div
        className="carousel__track"
        ref={trackRef}
        style={{ transform: `translateX(-${current * 100}%)` }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {images.map((img, i) => (
          <div
            key={img.id || i}
            className="carousel__slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`Image ${i + 1} of ${total}`}
          >
            <img src={img.url} alt={`Listing image ${i + 1}`} className="carousel__image" />
          </div>
        ))}
      </div>

      {total > 1 && (
        <>
          <button
            className="carousel__btn carousel__btn--prev"
            onClick={prev}
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            className="carousel__btn carousel__btn--next"
            onClick={next}
            aria-label="Next image"
          >
            ›
          </button>

          <div className="carousel__dots">
            {images.map((_, i) => (
              <button
                key={i}
                className={`carousel__dot ${i === current ? 'carousel__dot--active' : ''}`}
                onClick={() => goTo(i)}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>

          <div className="carousel__counter">
            {current + 1} / {total}
          </div>
        </>
      )}
    </div>
  );
}
