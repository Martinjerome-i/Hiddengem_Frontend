export function CustomCursor() {
  return (
    <div aria-hidden="true" className="cursor" data-cursor="">
      <span className="cursor__dot" />
      <span className="cursor__label" data-cursor-label="" />
    </div>
  );
}
