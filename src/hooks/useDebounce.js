/**
 * @file src/hooks/useDebounce.js
 * @description Hook React personalizzato che ritarda l'aggiornamento di un valore.
 * È utile per ottimizzare le prestazioni, ad esempio per evitare di eseguire una ricerca
 * ad ogni singolo carattere digitato in un campo di input, eseguendola solo dopo
 * che l'utente ha smesso di scrivere per un certo intervallo di tempo.
 */

import { useState, useEffect } from 'react';

/**
 * Hook `useDebounce`.
 *
 * @param {*} value - Il valore che si desidera "deboncare" (es. il testo di un input).
 * @param {number} delay - Il ritardo in millisecondi prima che il valore venga aggiornato.
 * @returns {*} Il valore "deboncato", che si aggiornerà solo dopo che `value` non è
 * cambiato per l'intervallo di `delay` specificato.
 */
export default function useDebounce(value, delay) {
  // Stato interno per memorizzare il valore deboncato.
  const [debouncedValue, setDebouncedValue] = useState(value);

  // L'effetto `useEffect` viene eseguito ogni volta che `value` o `delay` cambiano.
  useEffect(() => {
    // Imposta un timer (setTimeout) che aggiornerà lo stato `debouncedValue`
    // con il valore corrente (`value`) solo dopo che il `delay` è trascorso.
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Funzione di pulizia di `useEffect`.
    // Viene eseguita prima della successiva esecuzione dell'effetto o quando
    // il componente viene smontato.
    // `clearTimeout` annulla il timer precedente se l'utente digita un nuovo carattere
    // prima che il `delay` sia terminato. Questo è il cuore della logica "debounce":
    // il timer viene continuamente resettato finché l'utente non smette di interagire.
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // L'effetto si riattiva solo se il valore o il ritardo cambiano.

  // Restituisce l'ultimo valore stabile (deboncato).
  return debouncedValue;
}