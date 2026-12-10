const base = (import.meta.env.VITE_API_URL || "https://api.apriltroldan.maktechgroup.tech").replace(/\/$/, "");

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.payload = data;
    throw error;
  }
  return data;
}

export async function getHealth() {
  try {
    const response = await fetch(`${base}/api/health`);
    return await readJson(response);
  } catch (error) {
    if (error.payload) throw error;
    throw new Error("Backend is not running. Start it with npm run dev in the backend folder.");
  }
}

export function getProduct() {
  return fetch(`${base}/api/products`).then(readJson);
}

export function getPrices() {
  return fetch(`${base}/api/prices`).then(readJson);
}

export function refreshPrices(zipCode) {
  return fetch(`${base}/api/prices/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ zipCode }),
  }).then(readJson);
}
