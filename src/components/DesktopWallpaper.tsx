export default function DesktopWallpaper() {
  return (
    <>
      <div className="os-wallpaper" aria-hidden="true">
        <span className="tk-ambient-glow tk-ambient-glow-one" />
        <span className="tk-ambient-glow tk-ambient-glow-two" />
        <span className="tk-signal tk-signal-one" />
        <span className="tk-signal tk-signal-two" />
        <div className="os-wallpaper-grid" />
      </div>
      <div className="tk-vignette" aria-hidden="true" />
      <div className="tk-scanlines" aria-hidden="true" />
    </>
  );
}
