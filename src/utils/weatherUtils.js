/**
 * @file src/utils/weatherUtils.js
 * @description Fornisce funzioni di utilità per l'interpretazione e la mappatura
 * dei dati meteorologici provenienti dall'API di Open-Meteo.
 */

/**
 * Mappa un codice meteo WMO (World Meteorological Organization) a una descrizione testuale
 * e a una classe per un'icona di Bootstrap.
 * @param {number} code - Il codice numerico del meteo fornito da Open-Meteo.
 * @returns {{description: string, icon: string}} Un oggetto contenente la descrizione
 * del meteo e la classe CSS dell'icona corrispondente. Se il codice non è riconosciuto,
 * restituisce valori di default.
 */
export const getWeatherInfo = (code) => {
  const weatherMap = {
    0: { description: 'Sereno', icon: 'bi-sun-fill text-warning' },
    1: { description: 'Prevalentemente sereno', icon: 'bi-cloud-sun-fill text-warning' },
    2: { description: 'Parzialmente nuvoloso', icon: 'bi-cloud-sun-fill text-secondary' },
    3: { description: 'Nuvoloso', icon: 'bi-cloud-fill text-secondary' },
    45: { description: 'Nebbia', icon: 'bi-cloud-fog2-fill text-muted' },
    48: { description: 'Nebbia con brina', icon: 'bi-cloud-fog2-fill text-primary' },
    51: { description: 'Pioggerella leggera', icon: 'bi-cloud-drizzle-fill text-info' },
    53: { description: 'Pioggerella moderata', icon: 'bi-cloud-drizzle-fill text-info' },
    55: { description: 'Pioggerella intensa', icon: 'bi-cloud-drizzle-fill text-info' },
    61: { description: 'Pioggia leggera', icon: 'bi-cloud-rain-fill text-primary' },
    63: { description: 'Pioggia moderata', icon: 'bi-cloud-rain-fill text-primary' },
    65: { description: 'Pioggia intensa', icon: 'bi-cloud-rain-heavy-fill text-primary' },
    80: { description: 'Rovescio leggero', icon: 'bi-cloud-sleet-fill text-primary' },
    81: { description: 'Rovescio moderato', icon: 'bi-cloud-sleet-fill text-primary' },
    82: { description: 'Rovescio violento', icon: 'bi-cloud-sleet-fill text-primary' },
    95: { description: 'Temporale', icon: 'bi-cloud-lightning-rain-fill text-dark' },
  };
  // Restituisce l'oggetto corrispondente al codice o un valore di default.
  return weatherMap[code] || { description: 'Sconosciuto', icon: 'bi-question-circle-fill' };
};