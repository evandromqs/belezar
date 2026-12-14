/** Logo do Belezar: símbolo (flor de três pétalas sobre fundo vinho) + nome. */
export default function Logo({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <span className="logo-marca">
      <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" role="img" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b02a69" /><stop offset="1" stopColor="#6d1440" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#logo-g)" />
        <g fill="#fff">
          <path d="M32 11C44.5 21.5 44.5 37 32 50C19.5 37 19.5 21.5 32 11Z" />
          <path opacity=".5" transform="rotate(-52 32 50)" d="M32 15C42 23.5 42 36 32 47C22 36 22 23.5 32 15Z" />
          <path opacity=".5" transform="rotate(52 32 50)" d="M32 15C42 23.5 42 36 32 47C22 36 22 23.5 32 15Z" />
        </g>
        <circle cx="32" cy="50" r="3.6" fill="#f2c14e" />
      </svg>
      <span className="logo-nome">Belez<span>ar</span></span>
    </span>
  );
}
