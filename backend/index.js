// Realizar un pago entre pares entre dos direcciones de billeteras

// $ilp.interledger-test.dev/alberto -> Cliente
// $ilp.interledger-test.dev/albertotest -> Remitente
// $ilp.interledger-test.dev/waltest -> Receptor

// Configuración inicial
import { createAuthenticatedClient, isFinalizedGrant } from "@interledger/open-payments";
import fs from "fs";
import Readline from "readline/promises";

// a. Importar dependencias y configurar el cliente

// Flujo de pago entre pares

(async () => {
    // 1. Obtener una concesión para un pago entrante - Wallet Address
    const privateKey = fs.readFileSync("./private.key", "utf8");

    // b. Crear una instancia del Cliente Open Payments
    const client = await createAuthenticatedClient({
        walletAddressUrl: "https://ilp.interledger-test.dev/alberto",
        // c. Cargar la clave privada del archivo
        privateKey,
        // d. Configurar las direcciones de las billeteras del remitente y el receptor
        keyId: "106c8a07-d9c6-4933-9b40-c3a53891c39e",
    });

    // Obtener las direcciones de las billeteras del remitente
    const sendingWalletAddress = await client.walletAddress.get({
        url: "https://ilp.interledger-test.dev/albertotest",
    });

    // Obtener las direcciones de las billeteras del receptor
    const receivingWalletAddress = await client.walletAddress.get({
        url: "https://ilp.interledger-test.dev/waltest",
    });
    console.log("Sending Wallet Address:", JSON.stringify(sendingWalletAddress, null, 2));
    console.log("Receiving Wallet Address:", JSON.stringify(receivingWalletAddress, null, 2));


    // 2. Obtener una concesión para un pago entrante
    const incomingPaymentGrant = await client.grant.request(
        {
            url: receivingWalletAddress.authServer,
        },
        {
            // Devuelve un token de acceso para crear un pago entrante
            access_token: {
                access: [
                    {
                        type: "incoming-payment",
                        actions: ["create"],
                        // b. Definir los límites del pago entrante
                    }
                ]
            }
        }
    );

    if (!isFinalizedGrant(incomingPaymentGrant)) {
        throw new Error("Se espera finalice la concesión");
    }
    console.log(incomingPaymentGrant);

    // 3. Crear un pago entrante para el receptor
    const incomingPayment = await client.incomingPayment.create(
        {
            url: receivingWalletAddress.resourceServer,
            accessToken: incomingPaymentGrant.access_token.value,
        },
        {
            // Definir los detalles del pago entrante
            walletAddress: receivingWalletAddress.id,
            incomingAmount: {
                assetCode: receivingWalletAddress.assetCode,
                assetScale: receivingWalletAddress.assetScale,
                value: "2000", // Monto en la unidad más pequeña del activo (por ejemplo, centavos para USD)|
            }
        }
    );
    console.log({ incomingPayment });
    
    // 4. Crear una concesión para una cotización
    const quoteGrant = await client.grant.request(
        {
            url: sendingWalletAddress.authServer,
        },
        {
            access_token: {
                access: [
                    {
                        type: "quote",
                        actions: ["create"],
                    }
                ]
            }
        }
    );
    if (!isFinalizedGrant(quoteGrant)) {
        throw new Error("Se espera finalice la concesión");
    }
    console.log(quoteGrant);

    // 5. Obtener una cotización para el remitente
    const quote = await client.quote.create(
        {
            url: sendingWalletAddress.resourceServer,
            accessToken: quoteGrant.access_token.value,
        },
        {
            walletAddress: sendingWalletAddress.id,
            receiver: incomingPayment.id,
            method: "ilp", // protocolo interladger
        }
    );
    console.log({ quote });

    // 6. Obtener una concesión para un pago saliente
    const outgoingPaymentGrant = await client.grant.request(
        {
            url: sendingWalletAddress.authServer,
        },
        {
            access_token: {
                access: [
                    {
                        type: "outgoing-payment",
                        actions: ["create"],
                        limits: {
                            debitAmount: quote.debitAmount,
                        },
                        identifier: sendingWalletAddress.id,
                    }
                ],
            },
            interact: {
                // redireccionar al usuario de vuelta a la aplicación después de la interacción
                start: ["redirect"],
            }   
        }
    );
    console.log({ outgoingPaymentGrant });
    console.log(outgoingPaymentGrant.continue.access_token.value);


    // 7. Continuar con la concesión del pago saliente
    await Readline
        .createInterface({
            input: process.stdin,
            output: process.stdout
        })
        .question("Presiona Enter para continuar con el pago saliente...");

    // 8. Finalizar la concesión del pago saliente
    const finalizedOutgoingPaymentGrant = await client.grant.continue({
        url: outgoingPaymentGrant.continue.uri,
        accessToken: outgoingPaymentGrant.continue.access_token.value,
    });
    console.log(outgoingPaymentGrant.continue.access_token.value);
    if (!isFinalizedGrant(finalizedOutgoingPaymentGrant)) {
        throw new Error("Se espera finalice la concesión");
    }


    // 9. Continuar con la cotización de pago saliente
    const outgoingPayment = await client.outgoingPayment.create(
        {
            url: sendingWalletAddress.resourceServer,
            accessToken: finalizedOutgoingPaymentGrant.access_token.value,
        },
        {
            walletAddress: sendingWalletAddress.id,
            quoteId: quote.id,
        }
    )
    console.log(sendingWalletAddress.resourceServer);
    console.log(finalizedOutgoingPaymentGrant.access_token.value);
    console.log({ outgoingPayment });

})();