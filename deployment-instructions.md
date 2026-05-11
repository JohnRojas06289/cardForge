# Guía de Despliegue - CardForge

Copia y pega desde este archivo.

---

## 1. VARIABLES DE ENTORNO (RAÍZ)

Archivo a modificar: `.env` (en la carpeta principal de cardForge)

```env
ALCHEMY_SEPOLIA_URL="https://eth-sepolia.g.alchemy.com/v2/TU_ALCHEMY_API_KEY"
PRIVATE_KEY="tu_llave_privada_de_metamask_sin_el_0x"
ETHERSCAN_API_KEY="tu_etherscan_api_key_para_verificar"
```

* Nota: Asegúrate de que la cuenta de la PRIVATE_KEY tenga Sepolia ETH.
* Faucet para Sepolia ETH: https://sepoliafaucet.com/

---

## 2. COMANDO PARA DESPLEGAR CONTRATOS EN SEPOLIA

Ejecuta este comando en la terminal (en la raíz del proyecto):

```bash
npx hardhat ignition deploy ignition/modules/CardForge.ts --network sepolia
```

Al terminar, la terminal te dará 2 direcciones (guárdalas).

---

## 3. VARIABLES DE ENTORNO (FRONTEND)

Archivo a modificar: `frontend/.env.local`

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

NEXT_PUBLIC_ALCHEMY_API_KEY=tu_alchemy_api_key
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=tu_walletconnect_project_id

NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=pega_aqui_la_direccion_del_nft_en_sepolia
NEXT_PUBLIC_MARKETPLACE_CONTRACT_ADDRESS=pega_aqui_la_direccion_del_marketplace_en_sepolia
NEXT_PUBLIC_ADMIN_ADDRESS=pega_aqui_tu_direccion_publica_de_metamask

NEXT_PUBLIC_PINATA_JWT=eyJhbG..._tu_jwt_de_pinata
```

---

## 4. DESPLIEGUE EN VERCEL

1. Sube tu código a un repositorio en GitHub.
2. Ve a https://vercel.com/ y haz click en "Add New..." -> "Project".
3. Importa tu repositorio de GitHub.
4. Framework Preset: Vercel debería detectar "Next.js" automáticamente.
5. Root Directory: Selecciona `frontend` (¡Muy importante!).
6. Environment Variables: Copia TODAS las variables de tu `frontend/.env.local` y pégalas aquí.
7. Haz click en "Deploy".