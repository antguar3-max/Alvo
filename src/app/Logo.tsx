/** The app's name and mark. The same shape is in `public/icon.svg`. */
export function Logo() {
  return (
    <span className="logo">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 21 12 3l9 18"
          stroke="#d3d6da"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="17.5" r="3.1" fill="#e03441" />
      </svg>
      <b>Alvo</b>
    </span>
  );
}
