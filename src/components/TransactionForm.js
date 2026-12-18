import React, { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION } from '../graphql/mutations';
import {
  GET_ALL_COMPTES,
  GET_ALL_TRANSACTIONS,
  GET_TOTAL_SOLDE,
  GET_TRANSACTION_STATS,
} from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

const TransactionForm = () => {
  const { data: comptesData } = useQuery(GET_ALL_COMPTES);
  const comptes = useMemo(() => comptesData?.allComptes || [], [comptesData]);

  const [compteId, setCompteId] = useState('');
  const [type, setType] = useState(TypeTransaction.DEPOT);
  const [montant, setMontant] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!compteId && comptes.length > 0) {
      setCompteId(comptes[0].id);
    }
  }, [comptes, compteId]);

  const [addTransaction, { loading }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [
      { query: GET_ALL_TRANSACTIONS },
      { query: GET_TRANSACTION_STATS },
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
    ],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const parsedMontant = parseFloat(montant);
    if (!compteId) {
      setErrorMsg('Veuillez sélectionner un compte.');
      return;
    }
    if (Number.isNaN(parsedMontant) || parsedMontant <= 0) {
      setErrorMsg('Veuillez saisir un montant positif.');
      return;
    }

    try {
      await addTransaction({
        variables: {
          transactionRequest: {
            type,
            montant: parsedMontant,
            compteId,
          },
        },
      });
      setMontant('');
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la transaction :', error);
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Ajouter une Transaction</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="tx-compte" className="block text-sm font-medium text-gray-700 mb-1">
            Compte cible
          </label>
          <select
            id="tx-compte"
            value={compteId}
            onChange={(e) => setCompteId(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {comptes.length === 0 ? (
              <option value="">Aucun compte disponible</option>
            ) : (
              comptes.map((c) => (
                <option key={c.id} value={c.id}>
                  Compte #{c.id} ({c.type}) — {Number(c.solde).toFixed(2)} €
                </option>
              ))
            )}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tx-type" className="block text-sm font-medium text-gray-700 mb-1">
              Type de transaction
            </label>
            <select
              id="tx-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value={TypeTransaction.DEPOT}>Dépôt</option>
              <option value={TypeTransaction.RETRAIT}>Retrait</option>
            </select>
          </div>

          <div>
            <label htmlFor="tx-montant" className="block text-sm font-medium text-gray-700 mb-1">
              Montant (€)
            </label>
            <input
              id="tx-montant"
              type="number"
              step="0.01"
              min="0.01"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              required
              placeholder="Ex: 500"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {errorMsg && (
          <p className="text-sm text-red-600">{errorMsg}</p>
        )}

        <button
          type="submit"
          disabled={loading || comptes.length === 0}
          className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition disabled:opacity-50"
        >
          {loading ? 'Enregistrement...' : 'Valider la transaction'}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
