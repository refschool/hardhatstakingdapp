# Staking DApp

Projet educatif Web3 avec :

- un token ERC20 YNAV minte integralement au TGE (`1_000_000_000` tokens)
- un contrat de staking a rewards continus sur `24h`
- un frontend web en JavaScript pur avec `ethers`

## Stack

- Solidity
- Hardhat
- OpenZeppelin
- Vite
- JavaScript navigateur
- ethers.js

## Installation

PowerShell :

```powershell
npm.cmd install
```

## Lancer localement

Terminal 1, PowerShell :

```powershell
npm.cmd run node
```

Terminal 2, PowerShell :

```powershell
npm.cmd run deploy:local
```

Terminal 3, PowerShell :

```powershell
npm.cmd run dev:front
```

## Contrats

- [contracts/Token.sol](contracts/Token.sol)
- [contracts/Staking.sol](contracts/Staking.sol)

Le script [scripts/deploy.js](scripts/deploy.js) transfere `10_000` YNAV dans le contrat de staking, initialise la campagne de rewards, puis ecrit `frontend/contracts.json` pour le frontend.
