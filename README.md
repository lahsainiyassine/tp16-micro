# TP 16 : Projet React avec GraphQL et Apollo Client (`gestion-comptes`)

Application web **React 18** interfacée avec une API **GraphQL** via **Apollo Client 3**, stylisée avec **Tailwind CSS 3**, permettant de gérer des comptes bancaires et leurs transactions (dépôts et retraits).

## Structure du projet

```text
gestion-comptes/
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── docs/screenshots/
├── server/
│   └── graphql-server.js                # Serveur GraphQL local (port 4000, proxy /graphql)
└── src/
    ├── index.css                        # Directives Tailwind (@tailwind base/components/utilities)
    ├── App.js                           # Intégration ApolloProvider + grille Tailwind
    ├── App.test.js                      # Test Jest + Apollo MockedProvider
    ├── apollo/
    │   └── client.js                    # ApolloClient (uri: '/graphql', InMemoryCache, network-only)
    ├── graphql/
    │   ├── mutations.js                 # SAVE_COMPTE, DELETE_COMPTE, ADD_TRANSACTION
    │   ├── queries.js                   # GET_ALL_COMPTES, GET_COMPTE_BY_ID, GET_TOTAL_SOLDE, ...
    │   ├── types.js                     # TypeCompte, TypeTransaction
    │   └── interfaces.js                # Interfaces TypeScript de référence
    └── components/
        ├── CompteList.js                # Liste des comptes + stats + suppression
        ├── CreateCompte.js              # Formulaire de création de compte
        ├── TransactionForm.js           # Formulaire d'ajout de transaction (DEPOT / RETRAIT)
        └── TransactionList.js           # Historique des transactions + statistiques
```

## Installation et exécution (Windows CMD / PowerShell)

```cmd
cd C:\Users\pc\.gemini\antigravity\scratch\gestion-comptes
npm install
```

### 1. Lancer les tests et le build
```cmd
npm test -- --watchAll=false
npm run build
```

### 2. Lancer le serveur GraphQL local et l'application React
**Terminal 1 (API GraphQL sur `:4000`) :**
```cmd
npm run graphql-server
```
**Terminal 2 (React sur `:3000`, proxy `/graphql` → `http://localhost:4000`) :**
```cmd
npm start
```
Puis ouvrir `http://localhost:3000`.

---

## Captures d'écran d'exécution

### 1. Interface initiale (`GET_ALL_COMPTES`, `GET_TOTAL_SOLDE`)
![Interface initiale GraphQL](docs/screenshots/01-accueil-graphql.png)

### 2. Après exécution des mutations (`saveCompte` + `addTransaction`)
![Transactions après mutation](docs/screenshots/02-transactions-apres-mutation.png)

### 3. Tests Jest / React Testing Library et build de production
![Tests et build TP 16](docs/screenshots/03-tests-et-build.png)

## Capture d'écran d'exécution

Commande exécutée : `npm run build`

![Capture d'exécution - tp16-micro](screenshots/execution.png)
