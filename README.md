# CardForge — NFT Card Marketplace 🃏⚒️

CardForge es un marketplace descentralizado (DApp) de cartas coleccionables donde los usuarios pueden mintear, comprar, vender e intercambiar cartas como NFTs (ERC-721) en la blockchain de Ethereum (Sepolia Testnet / Localhost). Permite a los usuarios crear ("forjar") sus propias cartas subiendo imágenes y metadatos a IPFS de forma descentralizada, o explorar un catálogo de referencia.

El sistema cuenta con un panel de administración robusto que permite al creador del contrato mintear "Sets Oficiales" de forma gratuita, retirar los *fees* acumulados por las ventas del marketplace y pausar los contratos en caso de mantenimiento. Todo respaldado por una arquitectura de contratos inteligentes segura y auditada.

## 🛠️ Stack Tecnológico

| Capa | Tecnologías | Descripción |
| :--- | :--- | :--- |
| **Smart Contracts** | Solidity ^0.8.20, Hardhat, OpenZeppelin | Contratos ERC-721, Marketplace, Ownable, Pausable, ReentrancyGuard. |
| **Frontend** | Next.js 14 (App Router), React 19, TypeScript | Interfaz de usuario moderna, SSR/SSG. |
| **Estilos & UI** | Tailwind CSS v4, shadcn/ui | Sistema de diseño dark fantasy responsivo. |
| **Web3 & Wallets** | wagmi v2, viem, RainbowKit | Conexión de wallets y lectura/escritura on-chain. |
| **Autenticación** | Clerk | Login híbrido (Google, GitHub, Email) previo a wallet. |
| **Almacenamiento** | Pinata SDK (IPFS) | Alojamiento inmutable de imágenes y JSON metadata. |
| **Estado & Fetching**| TanStack Query v5 | Caché y revalidación de datos on-chain. |

## 🚀 Cómo correr localmente (Paso a paso)

### 1. Clonar e instalar dependencias

```bash
# Instalar dependencias del workspace/contratos
npm install

# Instalar dependencias del frontend
cd frontend
npm install
```

### 2. Configurar variables de entorno

Copia los archivos de ejemplo en la raíz y en el frontend:

```bash
cp .env.example .env
cp frontend/.env.local.example frontend/.env.local
```

Rellena tus claves en `frontend/.env.local`:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` y `CLERK_SECRET_KEY` (Desde Clerk Dashboard)
- `NEXT_PUBLIC_PINATA_JWT` (Desde Pinata Dashboard)
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (Desde WalletConnect Cloud)

### 3. Levantar la Blockchain local

En una terminal nueva, en la raíz del proyecto:
```bash
npx hardhat node
```
Esto iniciará una red local y te dará 20 cuentas de prueba con 10,000 ETH cada una.

### 4. Desplegar los contratos a Localhost

Abre otra terminal y ejecuta:
```bash
npx hardhat ignition deploy ignition/modules/CardForge.ts --network localhost
```

Copia las direcciones resultantes y pégalas en tu `frontend/.env.local` o asegúrate de que coincidan con las configuradas por defecto en `frontend/lib/contracts.ts`:
- `NEXT_PUBLIC_NFT_CONTRACT_ADDRESS`
- `NEXT_PUBLIC_MARKETPLACE_CONTRACT_ADDRESS`

*(El sistema ya está preconfigurado para apuntar a las direcciones estándar de despliegue de Hardhat Node).*

### 5. Iniciar el Frontend

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000). 
Para interactuar, importa una de las `Private Keys` que generó el nodo de Hardhat en tu extensión de MetaMask y cambia la red a "Localhost 8545".

---

## 🌍 Cómo deployar en Sepolia Testnet

Para hacer el paso a producción (Testnet), debes tener tu archivo `.env` en la raíz configurado con tu `ALCHEMY_SEPOLIA_URL` y tu `PRIVATE_KEY` (con Sepolia ETH).

1. Ejecuta el script de Ignition a la red Sepolia:
```bash
npx hardhat ignition deploy ignition/modules/CardForge.ts --network sepolia
```

2. Verifica el código fuente en Etherscan (requiere `ETHERSCAN_API_KEY`):
```bash
npx hardhat verify --network sepolia <ADDRESS_DEL_CONTRATO> <ARGUMENTOS_DEL_CONSTRUCTOR>
```

3. Modifica tu `frontend/.env.local` con las nuevas direcciones y haz deploy de la carpeta `frontend` a Vercel.

---

## 📜 Addresses de contratos desplegados (Sepolia)

| Contrato | Dirección |
| :--- | :--- |
| **CardForgeNFT** | `Pendiente de despliegue` |
| **CardForgeMarketplace**| `Pendiente de despliegue` |

*(Estas direcciones se actualizarán cuando hagas tu despliegue final).*

---

## 📸 Screenshots

*(Espacio reservado para las capturas de pantalla del Marketplace, Detalle de Carta y Perfil una vez esté en producción).*

---

## 🌐 Demo

🔗 **Demo en Vercel:** [Pendiente de despliegue]