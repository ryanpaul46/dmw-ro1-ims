import { useState, useEffect } from 'react';

const PSGC = 'https://psgc.gitlab.io/api';

// Region 1 province codes
const PROVINCE_CODES = {
  'Ilocos Norte': '012800000',
  'Ilocos Sur':   '012900000',
  'La Union':     '013300000',
  'Pangasinan':   '015500000',
};

const cache = {};

const fetchJson = async (url) => {
  if (cache[url]) return cache[url];
  const res = await fetch(url);
  const data = await res.json();
  cache[url] = data;
  return data;
};

export const usePSGC = (province, municipality) => {
  const [municipalities, setMunicipalities] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [loadingMun, setLoadingMun] = useState(false);
  const [loadingBrgy, setLoadingBrgy] = useState(false);

  useEffect(() => {
    if (!province || !PROVINCE_CODES[province]) {
      setMunicipalities([]);
      setBarangays([]);
      return;
    }
    setLoadingMun(true);
    setMunicipalities([]);
    setBarangays([]);
    const code = PROVINCE_CODES[province];
    fetchJson(`${PSGC}/provinces/${code}/cities-municipalities/`)
      .then(data => setMunicipalities(data.sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => setMunicipalities([]))
      .finally(() => setLoadingMun(false));
  }, [province]);

  useEffect(() => {
    if (!municipality) { setBarangays([]); return; }
    const munObj = municipalities.find(m => m.name === municipality);
    if (!munObj) { setBarangays([]); return; }
    setLoadingBrgy(true);
    setBarangays([]);
    fetchJson(`${PSGC}/cities-municipalities/${munObj.code}/barangays/`)
      .then(data => setBarangays(data.sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => setBarangays([]))
      .finally(() => setLoadingBrgy(false));
  }, [municipality, municipalities]);

  return { municipalities, barangays, loadingMun, loadingBrgy };
};
