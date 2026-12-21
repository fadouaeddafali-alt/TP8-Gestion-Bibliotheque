const API_URL = 'http://127.0.0.1:8000/api/livres';

const form = document.querySelector('#form-livre');
const champs = form.elements;
const tableau = document.querySelector('#liste-livres');
const zoneMessage = document.querySelector('#message');
const boutonEnregistrer = document.querySelector('#enregistrer');
const boutonAnnuler = document.querySelector('#annuler');

let idEnCours = null; // null = ajout ; sinon = modification

function afficherMessage(texte, type) {
    zoneMessage.className = `alert alert-${type}`;
    zoneMessage.textContent = texte;
}

async function appelerApi(methode, id = null, donnees = null) {
    const url = id === null ? API_URL : `${API_URL}/${id}`;
    const options = {
        method: methode,
        headers: { Accept: 'application/json' }
    };

    if (donnees !== null) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(donnees);
    }

    const reponse = await fetch(url, options);

    if (!reponse.ok) {
        const erreur = await reponse.json().catch(() => ({}));
        const texte = erreur.errors
            ? Object.values(erreur.errors).flat().join(' ')
            : erreur.message;

        throw new Error(texte || `Erreur HTTP ${reponse.status}`);
    }

    // DELETE renvoie 204 : il n'y a pas de JSON à lire.
    return reponse.status === 204 ? null : reponse.json();
}

function ajouterBouton(cellule, texte, classe, action) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = `btn btn-sm ${classe}`;
    bouton.textContent = texte;
    bouton.addEventListener('click', action);
    cellule.appendChild(bouton);
}

async function chargerLivres(succes = '') {
    try {
        const resultat = await appelerApi('GET');
        const livres = resultat.data ?? resultat;
        tableau.textContent = '';

        for (const livre of livres) {
            const ligne = tableau.insertRow();

            for (const valeur of [livre.id, livre.titre, livre.auteur, livre.prix, livre.quantite]) {
                ligne.insertCell().textContent = valeur;
            }

            const actions = ligne.insertCell();
            ajouterBouton(actions, 'Modifier', 'btn-outline-primary me-2',
                () => remplirFormulaire(livre));
            ajouterBouton(actions, 'Supprimer', 'btn-outline-danger',
                () => supprimerLivre(livre.id));
        }

        if (succes) afficherMessage(succes, 'success');
    } catch (erreur) {
        afficherMessage(`${succes} Impossible de charger le catalogue : ${erreur.message}`, 'danger');
    }
}

function remplirFormulaire(livre) {
    idEnCours = livre.id;
    champs.titre.value = livre.titre;
    champs.auteur.value = livre.auteur;
    champs.prix.value = livre.prix;
    champs.quantite.value = livre.quantite;
    boutonEnregistrer.textContent = 'Enregistrer la modification';
    boutonAnnuler.classList.remove('d-none');
    champs.titre.focus();
}

function revenirAuModeAjout() {
    idEnCours = null;
    form.reset();
    boutonEnregistrer.textContent = 'Ajouter';
    boutonAnnuler.classList.add('d-none');
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const modification = idEnCours !== null;
    const donnees = {
        titre: champs.titre.value.trim(),
        auteur: champs.auteur.value.trim(),
        prix: champs.prix.valueAsNumber,
        quantite: champs.quantite.valueAsNumber
    };

    try {
        await appelerApi(modification ? 'PUT' : 'POST', idEnCours, donnees);
        revenirAuModeAjout();
        await chargerLivres(modification ? 'Livre modifié.' : 'Livre ajouté.');
    } catch (erreur) {
        afficherMessage(erreur.message, 'danger');
    }
});

async function supprimerLivre(id) {
    if (!confirm('Supprimer ce livre ?')) return;

    try {
        await appelerApi('DELETE', id);
        if (idEnCours === id) revenirAuModeAjout();
        await chargerLivres('Livre supprimé.');
    } catch (erreur) {
        afficherMessage(erreur.message, 'danger');
    }
}

boutonAnnuler.addEventListener('click', revenirAuModeAjout);
chargerLivres();