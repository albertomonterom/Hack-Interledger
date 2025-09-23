// Servicio de pagos: unifica la llamada HTTP para que la use la cola y la UI
export async function startPayment(receiverUrl: string, amount: number) {
  const baseUrl =
    "https://denyse-unorganisable-cunningly.ngrok-free.dev/api/start-payment";
  amount = amount * 100; // Convertir a centavos
  const res = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ receiverUrl, amount }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Error HTTP ${res.status}`);
  }

  const data = await res.json();

  const finishURL =
    "https://denyse-unorganisable-cunningly.ngrok-free.dev/api/finish-payment";

  // Esperar 10 segundos antes de hacer el segundo fetch
  await new Promise((resolve) => setTimeout(resolve, 15000));
  const res2 = await fetch(finishURL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      continueUri: data.continueUri,
      senderUrl: data.senderUrl,
      walletAddress: data.walletAddress,
      pendingAccessToken: data.pendingAccessToken,
      quoteId: data.quoteId,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Error HTTP ${res.status}`);
  }
  // no necesitamos devolver URL aquí para el procesamiento en background;
  // si en el futuro se requiere, se puede ampliar.
}
