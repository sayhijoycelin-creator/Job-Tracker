const axios = require('axios');

const FRED_BASE = 'https://api.stlouisfed.org/fred/series/observations';

async function fetchSeries(seriesId, apiKey) {
  const { data } = await axios.get(FRED_BASE, {
    params: {
      series_id: seriesId,
      api_key: apiKey,
      file_type: 'json',
      sort_order: 'desc',
      limit: 1,
    },
  });
  const obs = data.observations?.[0];
  return obs ? { value: obs.value, date: obs.date } : null;
}

async function fetchJolts(apiKey) {
  const [openings, quitRate, hires, layoffs] = await Promise.all([
    fetchSeries('JTSJOL', apiKey),
    fetchSeries('JTSQUR', apiKey),
    fetchSeries('JTSHIL', apiKey),
    fetchSeries('JTSLDR', apiKey),
  ]);

  const period = openings?.date
    ? new Date(openings.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : null;

  return {
    job_openings: openings?.value ?? null,
    quit_rate: quitRate?.value ?? null,
    hires: hires?.value ?? null,
    layoffs: layoffs?.value ?? null,
    period,
  };
}

module.exports = { fetchJolts };
