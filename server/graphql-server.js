const http = require('http');
const { buildSchema, graphql } = require('graphql');

const schema = buildSchema(`
  enum TypeCompte {
    COURANT
    EPARGNE
  }

  enum TypeTransaction {
    DEPOT
    RETRAIT
  }

  type Compte {
    id: ID!
    solde: Float!
    dateCreation: String!
    type: TypeCompte!
  }

  type Transaction {
    id: ID!
    type: TypeTransaction!
    montant: Float!
    date: String!
    compte: Compte!
  }

  type SoldeStats {
    count: Int!
    sum: Float!
    average: Float!
  }

  type TransactionStats {
    count: Int!
    sumDepots: Float!
    sumRetraits: Float!
  }

  input CompteRequest {
    solde: Float!
    type: TypeCompte!
  }

  input TransactionRequest {
    type: TypeTransaction!
    montant: Float!
    compteId: ID!
  }

  type Query {
    allComptes: [Compte!]!
    compteById(id: ID!): Compte
    totalSolde: SoldeStats!
    findCompteByType(type: TypeCompte!): [Compte!]!
    compteTransactions(id: ID!): [Transaction!]!
    allTransactions: [Transaction!]!
    transactionStats: TransactionStats!
  }

  type Mutation {
    saveCompte(compte: CompteRequest!): Compte!
    deleteCompte(id: ID!): Boolean!
    addTransaction(transactionRequest: TransactionRequest!): Transaction!
  }
`);

let nextCompteId = 3;
let nextTxId = 3;

const comptes = [
  {
    id: '1',
    solde: 2500.0,
    dateCreation: new Date('2026-12-01T10:00:00Z').toISOString(),
    type: 'COURANT',
  },
  {
    id: '2',
    solde: 12000.0,
    dateCreation: new Date('2026-12-03T14:30:00Z').toISOString(),
    type: 'EPARGNE',
  },
];

const transactions = [
  {
    id: '1',
    type: 'DEPOT',
    montant: 1500.0,
    date: new Date('2026-12-05T09:00:00Z').toISOString(),
    compteId: '1',
  },
  {
    id: '2',
    type: 'RETRAIT',
    montant: 300.0,
    date: new Date('2026-12-06T16:15:00Z').toISOString(),
    compteId: '1',
  },
];

const hydrateTx = (tx) => ({
  ...tx,
  compte: comptes.find((c) => c.id === String(tx.compteId)) || {
    id: String(tx.compteId),
    solde: 0,
    dateCreation: new Date().toISOString(),
    type: 'COURANT',
  },
});

const rootValue = {
  allComptes: () => comptes,
  compteById: ({ id }) => comptes.find((c) => c.id === String(id)) || null,
  totalSolde: () => {
    const count = comptes.length;
    const sum = comptes.reduce((acc, c) => acc + c.solde, 0);
    return {
      count,
      sum,
      average: count > 0 ? sum / count : 0,
    };
  },
  findCompteByType: ({ type }) => comptes.filter((c) => c.type === type),
  compteTransactions: ({ id }) =>
    transactions.filter((t) => t.compteId === String(id)).map(hydrateTx),
  allTransactions: () => transactions.map(hydrateTx).slice().reverse(),
  transactionStats: () => {
    const count = transactions.length;
    const sumDepots = transactions
      .filter((t) => t.type === 'DEPOT')
      .reduce((acc, t) => acc + t.montant, 0);
    const sumRetraits = transactions
      .filter((t) => t.type === 'RETRAIT')
      .reduce((acc, t) => acc + t.montant, 0);
    return { count, sumDepots, sumRetraits };
  },
  saveCompte: ({ compte }) => {
    const created = {
      id: String(nextCompteId++),
      solde: Number(compte.solde),
      dateCreation: new Date().toISOString(),
      type: compte.type,
    };
    comptes.push(created);
    return created;
  },
  deleteCompte: ({ id }) => {
    const idx = comptes.findIndex((c) => c.id === String(id));
    if (idx === -1) return false;
    comptes.splice(idx, 1);
    for (let i = transactions.length - 1; i >= 0; i--) {
      if (transactions[i].compteId === String(id)) {
        transactions.splice(i, 1);
      }
    }
    return true;
  },
  addTransaction: ({ transactionRequest }) => {
    const target = comptes.find((c) => c.id === String(transactionRequest.compteId));
    if (!target) {
      throw new Error(`Compte #${transactionRequest.compteId} introuvable.`);
    }
    const montant = Number(transactionRequest.montant);
    if (transactionRequest.type === 'RETRAIT' && target.solde < montant) {
      throw new Error(`Solde insuffisant sur le compte #${target.id}.`);
    }
    if (transactionRequest.type === 'DEPOT') {
      target.solde += montant;
    } else {
      target.solde -= montant;
    }
    const tx = {
      id: String(nextTxId++),
      type: transactionRequest.type,
      montant,
      date: new Date().toISOString(),
      compteId: target.id,
    };
    transactions.push(tx);
    return hydrateTx(tx);
  },
};

const PORT = process.env.GRAPHQL_PORT || 4000;

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/graphql' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', async () => {
      try {
        const { query, variables, operationName } = JSON.parse(body || '{}');
        const result = await graphql({
          schema,
          source: query,
          rootValue,
          variableValues: variables,
          operationName,
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ errors: [{ message: err.message }] }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`GraphQL server running on http://localhost:${PORT}/graphql`);
});
