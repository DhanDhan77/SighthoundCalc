export function AdBanner() {
  return (
    <div id="frame" style={{ width: '100%', margin: 'auto', position: 'relative', zIndex: 99998 }}>
      <iframe
        data-aa="2468048"
        src="//acceptable.a-ads.com/2468048/?size=Adaptive&background_color=00293a&title_color=2eff00&title_hover_color=da68ef&link_color=4fe685&link_hover_color=6500ff"
        style={{
          border: 0,
          padding: 0,
          width: '70%',
          height: 'auto',
          overflow: 'hidden',
          display: 'block',
          margin: 'auto',
        }}
      />
    </div>
  );
}
