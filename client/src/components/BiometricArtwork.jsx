export default function BiometricArtwork({ compact = false }) {
  return (
    <div className={`biometric-artwork${compact ? ' is-compact' : ''}`} aria-hidden="true">
      <svg className="artwork-hand" viewBox="0 0 240 260" fill="none">
        <path
          className="hand-outline"
          d="M78 235 67 182c-2-12 1-21 8-24 8-3 14 2 17 12l-2-50c0-12 6-19 14-19 8 0 13 6 13 18l1-32c0-12 6-19 14-18 9 0 13 7 13 18l-1 35 5-60c1-12 7-18 15-17 9 1 13 7 12 19l-4 64 7-30c3-10 9-14 16-11 8 3 10 10 8 20l-9 68c-4 27-16 46-37 60l-3 2-76-2Z"
        />
        <path className="hand-vein" d="M116 217c8-26 13-47 13-67m0 0-19-22m19 22 17-28m-17 28-29 1m29-1 24 11m-24-11 1-39m-21 106c4-19 3-37-4-55m57 55c-8-17-10-33-7-51m-38-38 2-28m25 39 15-26" />
      </svg>
    </div>
  )
}
