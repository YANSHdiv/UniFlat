import './Avatar.css';

export default function Avatar({ name, src, size = 40 }) {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  const colors = [
    '#6c5ce7', '#00cec9', '#e17055', '#00b894',
    '#fdcb6e', '#74b9ff', '#fd79a8', '#a29bfe',
  ];

  const colorIndex = name
    ? name.charCodeAt(0) % colors.length
    : 0;

  return (
    <div
      className="avatar"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${size * 0.38}px`,
      }}
      role="img"
      aria-label={name || 'User avatar'}
    >
      {src ? (
        <img src={src} alt={name || 'Avatar'} className="avatar__img" />
      ) : (
        <div
          className="avatar__fallback"
          style={{ backgroundColor: colors[colorIndex] }}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
