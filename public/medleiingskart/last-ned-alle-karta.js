// Eksporter alt som ligg på denne nettlesaren, utan å endre lagringa.
(() => {
  const knapp = document.querySelector('#last-ned-alle-karta')
  const status = document.querySelector('#alle-karta-status')

  function les(nokkel) {
    const tekst = localStorage.getItem(nokkel)
    if (tekst === null) return null
    const verdi = JSON.parse(tekst)
    if (!verdi || typeof verdi !== 'object' || Array.isArray(verdi)) {
      throw new Error('Ugyldig lagring')
    }
    return verdi
  }

  function kart(id, namn, data) {
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        !data.verdiar || typeof data.verdiar !== 'object' || Array.isArray(data.verdiar) ||
        typeof data.gruppenamn !== 'string' || typeof data.tidspunkt !== 'string' ||
        !Number.isFinite(Date.parse(data.tidspunkt))) {
      throw new Error('Ugyldig kart')
    }
    return {
      id,
      namn,
      endra: data.tidspunkt,
      innhaldsversjon: 'eldre-1',
      data,
    }
  }

  knapp.addEventListener('click', async () => {
    knapp.disabled = true
    status.textContent = 'Vent litt medan me gir autolagringa tid. Ikkje endre kartet no.'
    try {
      // Den gamle sida autolagrar etter 400 ms. Vent før me les siste lagring.
      await new Promise((ferdig) => setTimeout(ferdig, 500))
      const lagra = les('medleiingskart.kart')
      const arbeid = les('medleiingskart.arbeid')
      const alleKart = {
        verktoy: 'medleiingskartet',
        versjon: 1,
        eksportert: new Date().toISOString(),
        kart: Object.entries(lagra ?? {}).map(([namn, data]) =>
          kart('eldre:kart:' + namn, namn, data)
        ),
        arbeidsutkast: arbeid === null
          ? null
          : kart('eldre:arbeidsutkast', arbeid.gruppenamn, arbeid),
      }

      const fil = new Blob([JSON.stringify(alleKart, null, 2)], { type: 'application/json' })
      const adresse = URL.createObjectURL(fil)
      const lenkje = document.createElement('a')
      lenkje.href = adresse
      lenkje.download = 'medleiingskart-alle-karta-' + alleKart.eksportert.slice(0, 10) + '.json'
      document.body.appendChild(lenkje)
      lenkje.click()
      lenkje.remove()
      setTimeout(() => URL.revokeObjectURL(adresse), 2000)
      status.textContent = 'Fila med dei sist lagra karta er klar til nedlasting.'
    } catch {
      status.textContent = 'Me fekk ikkje lese alle karta. Inga fil vart laga. Ikkje slett lagringa i nettlesaren.'
    } finally {
      knapp.disabled = false
    }
  })
})()
