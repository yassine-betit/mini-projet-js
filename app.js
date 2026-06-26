const API_URL = "https://670ed5b73e7151861655eaa3.mockapi.io/Stagiaire";

// ==========================================
// B - LOGIQUE PAGE : LOGIN
// ==========================================
function initLoginPage() {
    let attempts = 0;
    const loginForm = document.getElementById('loginForm');
    const errorList = document.getElementById('errorList');
    const loginBtn = document.getElementById('loginBtn');

    // Remplissage automatique "Se rappeler de moi"
    if (localStorage.getItem('rememberedUser')) {
        document.getElementById('username').value = localStorage.getItem('rememberedUser');
        document.getElementById('rememberMe').checked = true;
    }

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        errorList.innerHTML = ""; // Reset erreurs

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!username || !password) {
            errorList.innerHTML = "<li>Le nom d'utilisateur et le mot de passe sont obligatoires.</li>";
            return;
        }

        // Requête Fetch API pour vérification
        fetch(API_URL)
            .then(res => res.json())
            .then(users => {
                // Recherche par pseudo (username) et MotDePasse
                const user = users.find(u => u.pseudo === username && u.MotDePasse === password);

                if (user) {
                    // Option "Se Rappeler de moi"
                    if (document.getElementById('rememberMe').checked) {
                        localStorage.setItem('rememberedUser', username);
                    } else {
                        localStorage.removeItem('rememberedUser');
                    }

                    // Stockage Session (A.1)
                    sessionStorage.setItem('currentUser', JSON.stringify(user));
                    window.location.href = "index.html"; // Redirection Layout
                } else {
                    attempts++;
                    errorList.innerHTML = "<li>Identifiants incorrects.</li>";
                    if (attempts >= 3) {
                        loginBtn.disabled = true;
                        errorList.innerHTML += "<li>Bouton désactivé après 3 tentatives infructueuses.</li>";
                    }
                }
            })
            .catch(err => {
                errorList.innerHTML = "<li>Erreur lors de la connexion à l'API.</li>";
                console.error(err);
            });
    });
}

// ==========================================
// C - LOGIQUE PAGE : CREATE ACCOUNT
// ==========================================
function initRegisterPage() {
    const registerForm = document.getElementById('registerForm');
    const regErrorList = document.getElementById('regErrorList');

    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        regErrorList.innerHTML = "";
        let errors = [];

        const nom = document.getElementById('regNom').value.trim();
        const prenom = document.getElementById('regPrenom').value.trim();
        const pseudo = document.getElementById('regPseudo').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const age = document.getElementById('regAge').value.trim();
        const pays = document.getElementById('regPays').value.trim();
        const couleur = document.getElementById('regCouleur').value;
        const admin = document.getElementById('regAdmin').value === "true";
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

        // Validation Obligatoire
        if (!nom || !prenom || !pseudo || !email || !age || !pays || !password) {
            errors.push("Tous les champs sont obligatoires.");
        }

        // Sécurité Mot de Passe RegEx
        const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!pwdRegex.test(password)) {
            errors.push("Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.");
        }

        // Confirmation mot de passe
        if (password !== confirmPassword) {
            errors.push("Le mot de passe et sa confirmation ne correspondent pas.");
        }

        if (errors.length > 0) {
            errors.forEach(err => {
                regErrorList.innerHTML += `<li>${err}</li>`;
            });
            return;
        }

        // Payload de création
        const newUser = {
            nom, prenom, pseudo, email, age, Pays: pays, couleur, admin, MotDePasse: password,
            avatar: "https://cloudflare-ipfs.com/ipfs/Qmd3W5DuhgHirLHGVixi6V76LhCkZUz6pnFt5AJBiyvHye/avatar/831.jpg",
            photo: "https://loremflickr.com/640/480/people",
            Devise: "DH"
        };

        // Envoi POST API
        fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        })
        .then(res => {
            if (res.ok) {
                alert("Compte créé avec succès !");
                window.location.href = "login.html";
            }
        })
        .catch(err => console.error(err));
    });
}

// ==========================================
// D & E - LOGIQUE : LAYOUT & MENUS
// ==========================================
let currentUser = null;

function initLayoutPage() {
    // Vérification de sécurité de la session
    const sessionData = sessionStorage.getItem('currentUser');
    if (!sessionData) {
        window.location.href = "login.html";
        return;
    }
    currentUser = JSON.parse(sessionData);

    // Injection couleur de fond lue depuis le stockage client
    document.documentElement.style.setProperty('--main-color', currentUser.couleur);

    // Configuration Header
    document.getElementById('userDisplay').textContent = `${currentUser.nom} ${currentUser.prenom}`;

    // Déconnexion
    document.getElementById('logoutBtn').addEventListener('click', function() {
        sessionStorage.removeItem('currentUser'); // A.2
        window.location.href = "login.html";
    });

    // Génération des Menus selon le Rôle (Admin vs Visiteur)
    renderMenus();

    // Charger la page d'accueil par défaut
    loadView('accueil');
}

function renderMenus() {
    const hNav = document.getElementById('horizontalNav');
    const vNav = document.getElementById('verticalNav');

    // Structure des menus autorisés
    let links = [
        { id: 'accueil', label: 'Accueil' },
        { id: 'profile', label: 'Voir Mon Profil' },
        { id: 'modifierCouleur', label: 'Modifier Couleur' }
    ];

    // Menu Supplémentaire si l'utilisateur est Admin
    if (currentUser.admin === true || currentUser.admin === "true") {
        links.push({ id: 'listeUtilisateurs', label: 'Liste Utilisateurs' });
        links.push({ id: 'ajouterUtilisateur', label: 'Ajouter Utilisateur' });
    }

    const htmlContent = links.map(link => `<a href="#" onclick="loadView('${link.id}')">${link.label}</a>`).join('');
    hNav.innerHTML = htmlContent;
    vNav.innerHTML = htmlContent;
}

// Routeur Frontend Dynamique
function loadView(viewId) {
    const content = document.getElementById('contentSection');

    switch(viewId) {
        case 'accueil':
            content.innerHTML = `<h2>Accueil</h2><p>Bienvenue dans votre espace, ${currentUser.prenom} !</p>`;
            break;

        case 'profile':
            content.innerHTML = `
                <h2>Mon Profil (Lecture Seule)</h2>
                <p><strong>Nom:</strong> ${currentUser.nom}</p>
                <p><strong>Prénom:</strong> ${currentUser.prenom}</p>
                <p><strong>Pseudo:</strong> ${currentUser.pseudo}</p>
                <p><strong>Email:</strong> ${currentUser.email}</p>
                <p><strong>Rôle:</strong> ${currentUser.admin ? 'Administrateur' : 'Visiteur'}</p>
            `;
            break;

        case 'modifierCouleur':
            if ((currentUser.admin === false || currentUser.admin === "false") && parseInt(currentUser.age) < 15) {
                content.innerHTML = `<h2>Modifier Couleur</h2><p style="color:red;">Désolé, les visiteurs de moins de 15 ans ne peuvent pas changer de couleur.</p>`;
            } else {
                content.innerHTML = `
                    <h2>Modifier Ma Couleur Préférée</h2>
                    <div class="form-group">
                        <select id="newCouleur">
                            <option value="maroon" ${currentUser.couleur === 'maroon' ? 'selected':''}>Maroon</option>
                            <option value="blue" ${currentUser.couleur === 'blue' ? 'selected':''}>Blue</option>
                            <option value="green" ${currentUser.couleur === 'green' ? 'selected':''}>Green</option>
                            <option value="purple" ${currentUser.couleur === 'purple' ? 'selected':''}>Purple</option>
                        </select>
                    </div>
                    <button onclick="updateCouleur()">Valider la couleur</button>
                `;
            }
            break;

        case 'listeUtilisateurs':
            content.innerHTML = `<h2>Liste des utilisateurs</h2><div id="tableContainer">Chargement...</div>`;
            fetchAndRenderUserTable();
            break;

        case 'ajouterUtilisateur':
            content.innerHTML = `
                <h2>Ajouter un Utilisateur (Mode Admin)</h2>
                <div class="form-group"><input type="text" id="addNom" placeholder="Nom"></div>
                <div class="form-group"><input type="text" id="addPrenom" placeholder="Prénom"></div>
                <div class="form-group"><input type="text" id="addPseudo" placeholder="Pseudo"></div>
                <div class="form-group"><input type="password" id="addPassword" placeholder="Mot de Passe"></div>
                <button onclick="adminAddUser()">Ajouter via API</button>
            `;
            break;
    }
}

// Fonction : Changement Couleur Côté Client + API
function updateCouleur() {
    const chosenColor = document.getElementById('newCouleur').value;
    
    // Modification API en PUT
    fetch(`${API_URL}/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ couleur: chosenColor })
    })
    .then(res => {
        if(res.ok) {
            // Mettre à jour Session et CSS instantanément
            currentUser.couleur = chosenColor;
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            document.documentElement.style.setProperty('--main-color', chosenColor);
            alert("Couleur mise à jour !");
        }
    });
}

// Fonction : Chargement Tableau CRUD (Admin unique)
function fetchAndRenderUserTable() {
    fetch(API_URL)
        .then(res => res.json())
        .then(users => {
            let html = `<table border="1" style="width:100%; border-collapse: collapse; text-align:left;">
                <thead>
                    <tr style="background:#ddd;">
                        <th>ID</th><th>Nom</th><th>Prénom</th><th>Pseudo</th><th>Actions</th>
                    </tr>
                </thead>
                <tbody>`;
            users.forEach(u => {
                html += `<tr>
                    <td>${u.id}</td>
                    <td>${u.nom}</td>
                    <td>${u.prenom}</td>
                    <td>${u.pseudo}</td>
                    <td>
                        <button style="width:auto; padding:2px 5px; background:red;" onclick="deleteUser('${u.id}')">Supprimer</button>
                    </td>
                </tr>`;
            });
            html += `</tbody></table>`;
            document.getElementById('tableContainer').innerHTML = html;
        });
}

// Action CRUD : Supprimer un utilisateur
function deleteUser(id) {
    if(confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) {
        fetch(`${API_URL}/${id}`, { method: 'DELETE' })
        .then(res => {
            if(res.ok) {
                alert("Utilisateur supprimé !");
                fetchAndRenderUserTable(); // Recharger le tableau
            }
        });
    }
}

// Action CRUD : Ajouter un utilisateur par l'Admin
function adminAddUser() {
    const nom = document.getElementById('addNom').value;
    const prenom = document.getElementById('addPrenom').value;
    const pseudo = document.getElementById('addPseudo').value;
    const pwd = document.getElementById('addPassword').value;

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, prenom, pseudo, MotDePasse: pwd, admin: false, couleur: 'green' })
    })
    .then(res => {
        if(res.ok) {
            alert("Ajout réussi !");
            loadView('listeUtilisateurs');
        }
    });
}