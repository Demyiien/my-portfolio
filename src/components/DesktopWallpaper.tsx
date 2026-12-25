/**
 * Clean, grounded Stark HUD Emerald CRT phosphor wallpaper.
 * Deep radial phosphor glow, gentle GPU-composited atmospheric wash,
 * crisp subtle coordinate micro-grid, and corner calibration hairlines.
 */
export default function DesktopWallpaper() {
  return (
    <div className="ag-wallpaper" aria-hidden="true">
      <span className="ag-wp-aurora ag-wp-aurora-one" />
      <span className="ag-wp-aurora ag-wp-aurora-two" />
      <div className="ag-wp-microgrid" />

      {/* Crisp desktop CRT calibration corner brackets inset inside curved tube shoulders */}
      <span className="ag-wp-reticle ag-wp-reticle-tl" />
      <span className="ag-wp-reticle ag-wp-reticle-tr" />
      <span className="ag-wp-reticle ag-wp-reticle-bl" />
      <span className="ag-wp-reticle ag-wp-reticle-br" />
    </div>
  );
}
