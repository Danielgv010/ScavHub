export function Avatar({ name, image, size = 44 }: { name: string; image?: string | null; size?: number }) {
  const style = { width: size, height: size };
  return image ? (
    <img src={image} alt="" style={style} className="rounded-full" />
  ) : (
    <span style={style} className="grid place-items-center rounded-full border border-line bg-card font-serif text-fg">
      {name[0]}
    </span>
  );
}
