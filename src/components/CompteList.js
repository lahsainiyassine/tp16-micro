import React from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE, GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS } from '../graphql/queries';
import { DELETE_COMPTE } from '../graphql/mutations';

const CompteList = () => {
  const { loading, error, data } = useQuery(GET_ALL_COMPTES);
  const { data: statsData } = useQuery(GET_TOTAL_SOLDE);
  const [deleteCompte] = useMutation(DELETE_COMPTE, {
    refetchQueries: [
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
      { query: GET_ALL_TRANSACTIONS },
      { query: GET_TRANSACTION_STATS },
    ],
  });

  const handleDelete = async (id) => {
    try {
      await deleteCompte({ variables: { id } });
    } catch (err) {
      console.error('Erreur lors de la suppression du compte :', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <p className="text-gray-500">Chargement des comptes...</p>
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

  const comptes = data?.allComptes || [];
  const totalSolde = statsData?.totalSolde;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-xl font-bold text-gray-800">Liste des Comptes</h2>
        {totalSolde && (
          <div className="flex gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              {totalSolde.count} compte(s)
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
              Total : {totalSolde.sum.toFixed(2)} €
            </span>
          </div>
        )}
      </div>

      {comptes.length === 0 ? (
        <p className="text-gray-500 text-sm">Aucun compte enregistré.</p>
      ) : (
        <div className="space-y-3">
          {comptes.map((compte) => (
            <div
              key={compte.id}
              className="flex items-center justify-between p-4 rounded-lg border border-gray-100 bg-gray-50 hover:bg-gray-100/70 transition"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-700">
                    Compte #{compte.id}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      compte.type === 'COURANT'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {compte.type}
                  </span>
                </div>
                <p className="text-lg font-bold text-emerald-600">
                  {Number(compte.solde).toFixed(2)} €
                </p>
                <p className="text-xs text-gray-500">
                  Date de création : {new Date(compte.dateCreation).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(compte.id)}
                className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompteList;
