// Campo de fotos con un botón «Subir varias fotos»: abre el selector de archivos con selección múltiple
// y agrega cada foto al final de la lista. Arrastrar varias fotos sobre la lista también funciona (lo trae Sanity).
// Cada foto queda sin texto alternativo: el Studio marca el error hasta que se llena, y no deja publicar sin él.
import { useRef, useState } from 'react';
import { insert, setIfMissing, useClient, type ArrayOfObjectsInputProps } from 'sanity';

const clave = () => Math.random().toString(36).slice(2, 14);

export function SubirVariasFotos(props: ArrayOfObjectsInputProps) {
  const client = useClient({ apiVersion: '2024-06-01' });
  const selector = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);

  async function subir(archivos: FileList | null) {
    const fotos = [...(archivos ?? [])].filter((f) => f.type.startsWith('image/'));
    if (fotos.length === 0) return;
    setSubiendo(true);
    let listas = 0;
    try {
      for (const foto of fotos) {
        setAviso(`Subiendo foto ${listas + 1} de ${fotos.length}…`);
        const asset = await client.assets.upload('image', foto, { filename: foto.name });
        props.onChange([
          setIfMissing([]),
          insert([{ _type: 'imagen', _key: clave(), asset: { _type: 'reference', _ref: asset._id } }], 'after', [-1]),
        ]);
        listas++;
      }
      setAviso(
        `Listo: ${listas} ${listas === 1 ? 'foto agregada' : 'fotos agregadas'}. Abre cada una (clic en la foto) y escribe su texto alternativo.`,
      );
    } catch (e) {
      setAviso(`Se subieron ${listas} de ${fotos.length}. Hubo un error con la siguiente: ${(e as Error).message}`);
    } finally {
      setSubiendo(false);
      if (selector.current) selector.current.value = '';
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {props.renderDefault(props)}
      <input
        ref={selector}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => subir(e.currentTarget.files)}
      />
      <button
        type="button"
        disabled={subiendo || props.readOnly}
        onClick={() => selector.current?.click()}
        style={{
          font: 'inherit',
          fontSize: 14,
          fontWeight: 600,
          padding: '12px 16px',
          border: '1px dashed var(--card-border-color, #b8b8c2)',
          borderRadius: 4,
          background: 'var(--card-bg-color, #fff)',
          color: 'var(--card-fg-color, #1f1f24)',
          cursor: subiendo ? 'progress' : 'pointer',
        }}
      >
        {subiendo ? 'Subiendo…' : 'Subir varias fotos (puedes seleccionar varias a la vez)'}
      </button>
      {aviso && (
        <p role="status" style={{ margin: 0, fontSize: 13, color: 'var(--card-muted-fg-color, #555)' }}>
          {aviso}
        </p>
      )}
    </div>
  );
}
