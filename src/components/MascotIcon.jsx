export default function MascotIcon({ name, size = 40 }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true">
      <use href={`#mon-${name}`} />
    </svg>
  );
}
