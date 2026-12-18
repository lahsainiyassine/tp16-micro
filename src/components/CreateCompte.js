import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { SAVE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeCompte } from '../graphql/types';

const CreateCompte = () => {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState(TypeCompte.COURANT);
  const [errorMsg, setErrorMsg] = useState('');

  const [saveCompte, { loading }] = useMutation(SAVE_COMPTE, {
    refetchQueries: [
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
    ],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const parsedSolde = parseFloat(solde);
    if (Number.isNaN(parsedSolde) || parsedSolde < 0) {
      setErrorMsg('Veuillez saisir un solde valide.');
      return;
    }

    try {
      await saveCompte({
        variables: {
          compte: {
            solde: parsedSolde,
            type,
          },
        },
      });
      setSolde('');
      setType(TypeCompte.COURANT);
    } catch (error) {
      console.error('Erreur lors de la création du compte :', error);
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Créer un Compte</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="compte-solde" className="block text-sm font-medium text-gray-700 mb-1">
            Solde initial (€)
          </label>
          <input
            id="compte-solde"
            type="number"
            step="0.01"
            min="0"
            value={solde}
            onChange={(e) => setSolde(e.target.value)}
            required
            placeholder="Entrez le solde initial"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="compte-type" className="block text-sm font-medium text-gray-700 mb-1">
            Type de compte
          </label>
          <select
            id="compte-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value={TypeCompte.COURANT}>Courant</option>
            <option value={TypeCompte.EPARGNE}>Épargne</option>
          </select>
        </div>

        {errorMsg && (
          <p className="text-sm text-red-600">{errorMsg}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition disabled:opacity-50"
        >
          {loading ? 'Création...' : 'Créer un compte'}
        </button>
      </form>
    </div>
  );
};

export default CreateCompte;
