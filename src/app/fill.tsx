// Emplacement discret tant que la valeur n'est pas remplie dans le dashboard (Site public).
export function Todo({ children, block = false }: { children: string; block?: boolean }) {
  return (
    <span
      className={`font-editorial text-bone-dim font-normal tracking-normal normal-case italic ${
        block ? "block" : ""
      }`}
    >
      {children} à compléter
    </span>
  );
}

export function Fill({
  value,
  todo,
  block,
}: {
  value: string | null;
  todo: string;
  block?: boolean;
}) {
  return value ? <>{value}</> : <Todo block={block}>{todo}</Todo>;
}
