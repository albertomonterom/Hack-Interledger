// controllers/paymentController.js
const { createAuthenticatedClient, isFinalizedGrant } = require("@interledger/open-payments");
const { response } = require("express");
const fs = require('fs');

const privateKey = fs.readFileSync("./private.key", "utf8");
const keyId = process.env.KEY_ID;
const walletAddressUrl = process.env.WALLET_AUTH_URL;

const currencyScale = {
  "PKR": 2,
  "PEB": 2,
  "EGG": 2,
  "CAD": 2,
  "SGD": 2,
  "MXN": 2,
  "GBP": 2,
  "ZAR": 2,
  "EUR": 2,
  "USD": 2,
  "JPY": 0,
  "JOD": 3,
};


// Helper para crear un cliente autenticado
const getClient = async () => {
    return createAuthenticatedClient({
        walletAddressUrl,
        privateKey,
        keyId,
    });
};

const initiatePaymentFlow = async ( senderUrl, receiverUrl, amount, currency) => {
        // Crear el cliente de Open Payments
        const client = await getClient();

        // 1. Obtener las direcciones de billeteras
        const sendingWalletAddress = await client.walletAddress.get({ url: senderUrl });
        const receivingWalletAddress = await client.walletAddress.get({ url: receiverUrl });
        // console.log("Sending Wallet Address:", JSON.stringify(sendingWalletAddress, null, 2));
        // console.log("Receiving Wallet Address:", JSON.stringify(receivingWalletAddress, null, 2));

        // 2. Obtener una concesión para un pago entrante (en la billetera del receptor)
        const incomingPaymentGrant = await client.grant.request(
            { url: receivingWalletAddress.authServer },
            { access_token: { access: [{ type: "incoming-payment", actions: ["create"] }] } }
        );
        if (!isFinalizedGrant(incomingPaymentGrant)) {
            throw new Error("Se espera finalice la concesión para el pago entrante.");
        }
        // console.log("Incoming Payment Grant:", incomingPaymentGrant);

        // 3. Crear un pago entrante para el receptor
        const incomingPayment = await client.incomingPayment.create(
            { url: receivingWalletAddress.resourceServer, accessToken: incomingPaymentGrant.access_token.value },
            {
                walletAddress: receivingWalletAddress.id,
                incomingAmount: {
                    assetCode: currency,
                    assetScale: currencyScale[currency],
                    value: String(amount)
                }
            }
        );
        // console.log("Incoming Payment:", incomingPayment);

        // 4. Crear una concesión para una cotización (en la billetera del remitente)
        const quoteGrant = await client.grant.request(
            { url: sendingWalletAddress.authServer },
            { access_token: { access: [{ type: "quote", actions: ["create"] }] } }
        );
        if (!isFinalizedGrant(quoteGrant)) {
            throw new Error("Se espera finalice la concesión para la cotización.");
        }
        // console.log("Quote Grant:", quoteGrant);

        // 5. Obtener una cotización para el remitente
        const quote = await client.quote.create(
            { url: sendingWalletAddress.resourceServer, accessToken: quoteGrant.access_token.value },
            { walletAddress: sendingWalletAddress.id, receiver: incomingPayment.id, method: "ilp" }
        );
        // console.log("Quote:", quote);

        // 6. Obtener una concesión para un pago saliente (en la billetera del remitente)
        const outgoingPaymentGrant = await client.grant.request(
            { url: sendingWalletAddress.authServer },
            {
                access_token: {
                    access: [{
                        type: "outgoing-payment",
                        actions: ["create"],
                        limits: { debitAmount: quote.debitAmount },
                        identifier: sendingWalletAddress.id,
                    }]
                },
                interact: { start: ["redirect"] }
            }
        );

        console.log("Outgoing Payment Grant:", outgoingPaymentGrant);

        return {
            continueUri: outgoingPaymentGrant.continue.uri,
            senderUrl: sendingWalletAddress.resourceServer,
            walletAddress: sendingWalletAddress.id,
            pendingAccessToken: outgoingPaymentGrant.continue.access_token.value,
            quoteId: quote.id,
            redirectURL: outgoingPaymentGrant.interact.redirect
        };
};

// Endpoint para realizar una transferencia
const startPayment = async (req, res) => {
    try {
        const { senderUrl, receiverUrl, amount, currency } = req.body;

        if (!senderUrl || !receiverUrl || !amount) {
        return res.status(400).json({ error: "Faltan parámetros requeridos: senderUrl, receiverUrl, y amount." });
        }

        // Llamada a tu función
        const paymentData = await initiatePaymentFlow(
          senderUrl,
          receiverUrl,
          amount,
          currency
        );

        res.status(200).json(
          paymentData
        );
    } catch (err) {
        console.error("Error en startPayment:", err);
        res.status(500).json({ error: err.message });
    }
};

// Paso 2: Finalizar pago usando el finish token
const finishPayment = async (req, res) => {
  try {
    const { continueUri, senderUrl, walletAddress, pendingAccessToken, quoteId } = req.body;
    
    const client = await getClient();

    // 1. Finalizar el grant con el token pendiente
    const finalizedGrant = await client.grant.continue({
      url: continueUri,
      accessToken: pendingAccessToken
    });

    if (!isFinalizedGrant(finalizedGrant)) {
      throw new Error("El grant no se finalizó correctamente.");
    }

    console.log("Finalized grant:", finalizedGrant);
    // console.log("Access Token FINAL:", finalizedGrant.access_token.value);

    // 2. Crear el pago con el token final
    const outgoingPayment = await client.outgoingPayment.create(
      { url: senderUrl, accessToken: finalizedGrant.access_token.value },
      { walletAddress, quoteId }
    );

    res.json({
      message: "Pago completado con éxito",
      outgoingPayment
    });

  } catch (err) {
    console.error("Error en finishPayment:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  startPayment,
  finishPayment
};

// Para el balance
// const getBalance = async (req, res) => {
//   try {
//     const { walletUrl } = req.params; // O req.query, dependiendo de cómo lo mandes
//     // Lógica para obtener el balance usando la URL de la billetera
//     // ...

//     res.status(200).json({
//       balance: "1000", // Ejemplo
//       assetCode: "USD"
//     });

//   } catch (error) {
//     res.status(500).json({ error: "Error al obtener el balance" });
//   }
// };