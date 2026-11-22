const sizeTable = [
  { size: "XS", chest: "82-86", waist: "60-64", hip: "86-90" },
  { size: "S", chest: "87-91", waist: "65-69", hip: "91-95" },
  { size: "M", chest: "92-97", waist: "70-75", hip: "96-101" },
  { size: "L", chest: "98-104", waist: "76-82", hip: "102-108" },
  { size: "XL", chest: "105-111", waist: "83-89", hip: "109-115" },
]

export function SizeGuide() {
  return (
    <section id="guia-tallas" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 className="mb-2 text-2xl font-semibold text-primary sm:text-3xl">Guía de tallas</h2>
      <p className="mb-8 max-w-2xl text-muted-foreground">
        Mide tu cuerpo con una huincha, sin apretar, y compara con la tabla para elegir tu talla ideal.
        Si estás entre dos medidas, te recomendamos la talla más grande.
      </p>

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-muted/60 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Talla</th>
                <th className="px-4 py-3 font-medium">Pecho (cm)</th>
                <th className="px-4 py-3 font-medium">Cintura (cm)</th>
                <th className="px-4 py-3 font-medium">Cadera (cm)</th>
              </tr>
            </thead>
            <tbody>
              {sizeTable.map((row) => (
                <tr key={row.size} className="border-t">
                  <td className="px-4 py-3 font-medium">{row.size}</td>
                  <td className="px-4 py-3">{row.chest}</td>
                  <td className="px-4 py-3">{row.waist}</td>
                  <td className="px-4 py-3">{row.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-muted/40 p-5">
          <h3 className="mb-3 font-medium text-primary">¿Cómo medirte?</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">Pecho:</span> mide alrededor de la parte más
              ancha del pecho, pasando por las axilas.
            </li>
            <li>
              <span className="font-medium text-foreground">Cintura:</span> mide en la parte más
              angosta del torso, sobre el ombligo.
            </li>
            <li>
              <span className="font-medium text-foreground">Cadera:</span> mide alrededor de la parte
              más ancha de la cadera y glúteos.
            </li>
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            ¿Dudas con tu talla? Escríbenos por WhatsApp y te ayudamos a elegir.
          </p>
        </div>
      </div>
    </section>
  )
}
