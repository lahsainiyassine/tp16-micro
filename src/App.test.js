import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import CompteList from './components/CompteList';
import CreateCompte from './components/CreateCompte';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import {
  GET_ALL_COMPTES,
  GET_TOTAL_SOLDE,
  GET_ALL_TRANSACTIONS,
  GET_TRANSACTION_STATS,
} from './graphql/queries';

const compte1 = {
  __typename: 'Compte',
  id: '1',
  solde: 2500,
  dateCreation: '2026-12-01T10:00:00Z',
  type: 'COURANT',
};
const compte2 = {
  __typename: 'Compte',
  id: '2',
  solde: 12000,
  dateCreation: '2026-12-03T14:30:00Z',
  type: 'EPARGNE',
};

const mocks = [
  {
    request: { query: GET_ALL_COMPTES },
    result: { data: { allComptes: [compte1, compte2] } },
  },
  {
    request: { query: GET_ALL_COMPTES },
    result: { data: { allComptes: [compte1, compte2] } },
  },
  {
    request: { query: GET_TOTAL_SOLDE },
    result: {
      data: {
        totalSolde: { __typename: 'SoldeStats', count: 2, sum: 14500, average: 7250 },
      },
    },
  },
  {
    request: { query: GET_ALL_TRANSACTIONS },
    result: {
      data: {
        allTransactions: [
          {
            __typename: 'Transaction',
            id: '1',
            type: 'DEPOT',
            montant: 1500,
            date: '2026-12-05T09:00:00Z',
            compte: { __typename: 'Compte', id: '1', solde: 2500, type: 'COURANT' },
          },
        ],
      },
    },
  },
  {
    request: { query: GET_TRANSACTION_STATS },
    result: {
      data: {
        transactionStats: {
          __typename: 'TransactionStats',
          count: 1,
          sumDepots: 1500,
          sumRetraits: 0,
        },
      },
    },
  },
];

test('renders comptes and transactions components with Apollo MockedProvider', async () => {
  render(
    <MockedProvider mocks={mocks}>
      <div>
        <CreateCompte />
        <CompteList />
        <TransactionForm />
        <TransactionList />
      </div>
    </MockedProvider>
  );

  expect(screen.getByRole('heading', { name: /Créer un Compte/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Ajouter une Transaction/i })).toBeInTheDocument();
  const matches = await screen.findAllByText(/Compte #1/i);
  expect(matches.length).toBeGreaterThan(0);
  const soldeMatches = await screen.findAllByText(/2500\.00 €/i);
  expect(soldeMatches.length).toBeGreaterThan(0);
  expect(await screen.findByText(/Transaction #1/i)).toBeInTheDocument();
});
