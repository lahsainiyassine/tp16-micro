import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS } from '../graphql/queries';

const TransactionList = () => {
  const { loading, error, data } = useQuery(GET_ALL_TRANSACTIONS);
  const { data: statsData } = useQuery(GET_TRANSACTION_STATS);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <p className="text-gray-500">Chargement des transactions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 rounded-xl border border-red-200 p-6">
        <p className="text-red-700 font-medium">Erreur : {error.message}</p>
      </div>
    );
  }

  const transactions = data?.allTransactions || [];
  const stats = statsData?.transactionStats;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-xl font-bold text-gray-800">Historique des Transactions</h2>
        {stats && (
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
              {stats.count} op.
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
              +{stats.sumDepots.toFixed(2)} €
            </span>
            <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700">
              -{stats.sumRetraits.toFixed(2)} €
            </span>
          </div>
        )}
      </div>

      {transactions.length === 0 ? (
        <p className="text-gray-500 text-sm">Aucune transaction enregistrée.</p>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => {
            const isDepot = tx.type === 'DEPOT';
            return (
              <div
                key={tx.id}
                className="flex items-center justify-between p-4 rounded-lg border border-gray-100 bg-gray-50"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isDepot
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {tx.type}
                    </span>
                    <span className="text-sm font-medium text-gray-700">
                      Compte #{tx.compte?.id} ({tx.compte?.type})
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Transaction #{tx.id} • {new Date(tx.date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-base font-bold ${
                      isDepot ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isDepot ? '+' : '-'}{Number(tx.montant).toFixed(2)} €
                  </p>
                  {tx.compte && (
                    <p className="text-xs text-gray-500">
                      Solde : {Number(tx.compte.solde).toFixed(2)} €
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TransactionList;
