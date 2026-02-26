# PRD — Tower Defense Isométrique

> Version 1.0 | Stack : React + Canvas 2D + Vite

---

## 1. Vision

Application web de **Tower Defense en vue isométrique** jouable dans le navigateur. Le joueur place des tours défensives sur une grille losange pour éliminer des vagues infinies d'ennemis progressant le long d'un chemin généré aléatoirement, jusqu'à ce que sa base soit détruite.

---

## 2. Utilisateurs cibles

| Persona | Profil | Besoin principal |
|---------|--------|-----------------|
| Joueur grand public | Tous âges, desktop, non expert TD | Prise en main immédiate, plaisir rapide |
| Évaluateur (jury/recruteur) | Technique, portfolio review | Lire un code propre, voir une démo fonctionnelle |

---

## 3. Fonctionnalités

### Must Have
- [ ] Grille isométrique (losanges) rendue sur Canvas 2D
- [ ] Génération aléatoire d'un chemin d'ennemis (point A → point B) à chaque partie
- [ ] Placement d'une tour par clic sur une case libre (non-chemin)
- [ ] 3 types de tours : Base, Zone (splash), Sniper
- [ ] 3 types d'ennemis : Basique, Rapide, Tank
- [ ] Système d'or : gagné en tuant des ennemis, dépensé pour placer des tours
- [ ] Vagues infinies avec difficulté croissante
- [ ] Bouton "Envoyer vague" pour lancement manuel
- [ ] HUD : vie de la base, numéro de vague, or disponible
- [ ] Game Over quand la vie de la base atteint 0
- [ ] Sauvegarde du meilleur score en localStorage

### Should Have
- [ ] Indicateur de portée au survol/sélection d'une tour
- [ ] Animation des projectiles (tour → ennemi)
- [ ] Barre de vie visible sur chaque ennemi
- [ ] Feedback visuel sur les cases non-constructibles (chemin)

### Could Have
- [ ] Amélioration des tours (upgrade niveau 2)
- [ ] Effet de ralentissement visuel pour la tour Zone
- [ ] Compteur de kills dans le HUD

### Won't Have (v1)
- [ ] Multijoueur
- [ ] Niveaux prédéfinis / map editor
- [ ] Sons / musique
- [ ] Mobile / touch support

---

## 4. Interactions utilisateur

| Action | Réaction système |
|--------|-----------------|
| Clic sur case libre (non-chemin) | Ouvre un menu de sélection de tour si assez d'or |
| Sélection d'une tour dans le menu | Place la tour, déduit le coût en or |
| Clic sur case occupée par une tour | Affiche les stats de la tour + sa portée |
| Clic sur case de chemin | Aucune action (feedback visuel "case invalide") |
| Clic sur "Envoyer vague" | Spawn la vague suivante, désactive le bouton pendant la vague |
| Ennemi atteint la base | Déduit des PV à la base |
| Base à 0 PV | Déclenche l'écran Game Over avec score final |
| Écran Game Over → "Rejouer" | Reset complet de la partie, nouveau chemin généré |

**Cas limites :**
- Si l'or est insuffisant pour la tour sélectionnée → message d'erreur sans placement
- Si toutes les cases libres sont occupées → bouton "Envoyer vague" reste accessible
- Clics multiples rapides sur "Envoyer vague" → ignorés pendant une vague active

---

## 5. Spécifications visuelles

### 5.1 Rendu isométrique

La vue isométrique est simulée sur Canvas 2D via une transformation de coordonnées :
```
screenX = (col - row) * (tileWidth / 2) + offsetX
screenY = (col + row) * (tileHeight / 2) + offsetY
```
- **Taille d'une tuile** : 64px de large × 32px de haut (ratio 2:1 standard isométrique)
- **Grille** : 16 × 12 tuiles (ajustable selon la résolution)

### 5.2 Types de tuiles

| Tuile | Couleur / style | Description |
|-------|----------------|-------------|
| Case libre | `#4a7c59` (vert herbe) avec contour `#3a6a49` | Constructible |
| Case chemin | `#c8a96e` (terre/sable) avec contour `#b8996e` | Non constructible |
| Case survolée | Overlay `rgba(255,255,255,0.15)` | Feedback hover |
| Case invalide au clic | Flash `rgba(255,0,0,0.3)` | Feedback erreur |

### 5.3 Tours

Les tours sont des formes géométriques 3D simplifiées dessinées sur Canvas (pas de sprites externes).

| Tour | Coût | Forme | Couleur | Portée | Dégâts | Cadence |
|------|------|-------|---------|--------|--------|---------|
| **Base** | 50g | Prisme carré (cube iso) | `#5b8dd9` (bleu) | 3 cases | 10 | 1 tir/s |
| **Zone (Splash)** | 100g | Prisme large + anneau | `#e07b39` (orange) | 2 cases | 5 (zone) | 0.5 tir/s |
| **Sniper** | 150g | Tour fine + pointe | `#9b59b6` (violet) | 7 cases | 40 | 0.3 tir/s |

Représentation isométrique d'une tour (cube) :
```
      ___
     /   \       ← face supérieure (plus claire)
    / TOP /\
    \    /  \    ← face droite (sombre)
     \  / RT \
      \/______\
```

### 5.4 Ennemis

| Ennemi | Forme | Couleur | PV | Vitesse | Or donné |
|--------|-------|---------|-----|---------|----------|
| **Basique** | Ellipse + corps | `#e74c3c` (rouge) | 100 | 1 case/s | 10g |
| **Rapide** | Ellipse aplatie | `#f39c12` (jaune) | 40 | 2.5 cases/s | 15g |
| **Tank** | Ellipse large | `#2c3e50` (gris-noir) | 400 | 0.5 case/s | 30g |

Barre de vie : rectangle rouge/vert de 2px de hauteur, flottant au-dessus de l'ennemi.

### 5.5 Projectiles

| Source | Forme | Couleur |
|--------|-------|---------|
| Tour Base | Petit cercle (r=3px) | `#ffffff` |
| Tour Zone | Cercle pulsant (r=8px) | `#e07b39` opacity 0.7 |
| Tour Sniper | Ligne fine (rayon laser) | `#9b59b6` |

### 5.6 HUD & UI

```
┌──────────────────────────────────────────────────────┐
│  ❤ Base : ████████░░  80/100    Vague : 5    💰 120  │  ← Barre HUD fixe en haut
├──────────────────────────────────────────────────────┤
│                                                      │
│              [Canvas isométrique]                    │
│                                                      │
├──────────────────────────────────────────────────────┤
│  [Tour Base 50g]  [Tour Zone 100g]  [Sniper 150g]   │  ← Panneau sélection bas
│                          [ ▶ Envoyer vague ]         │
└──────────────────────────────────────────────────────┘
```

- **Palette HUD** : fond `#1a1a2e`, texte `#eaeaea`, accents `#e2b714`
- **Police** : monospace (ex: `'Courier New'`) pour les valeurs numériques
- **Panneau tour sélectionnée** : overlay semi-transparent `rgba(0,0,0,0.85)` centré sur la tour

### 5.7 Écrans

| Écran | Contenu |
|-------|---------|
| **Menu principal** | Titre, bouton "Jouer", meilleur score |
| **Jeu** | Canvas + HUD |
| **Game Over** | Score final, vague atteinte, kills, record, bouton "Rejouer" |

---

## 6. Architecture & Contraintes techniques

### 6.1 Stack

| Élément | Technologie | Justification |
|---------|-------------|--------------|
| Framework | React 18 | Gestion UI/HUD hors canvas |
| Build | Vite | Dev rapide, HMR |
| Rendu jeu | Canvas 2D | Performance particules/entités |
| State | useRef + requestAnimationFrame | Game loop sans re-render React |
| Persistance | localStorage | Meilleur score hors-ligne |

### 6.2 Séparation React / Canvas

```
App
├── GameCanvas (Canvas 2D — game loop, render, logique jeu)
│   ├── IsometricGrid
│   ├── EnemySystem
│   ├── TowerSystem
│   └── ProjectileSystem
└── HUD (React DOM — vie, or, vague, boutons)
    ├── StatsBar
    ├── TowerPanel
    └── WaveButton
```

**Règle critique** : Toute la logique de jeu (collisions, pathfinding, IA ennemis) réside dans des classes/modules JS purs appelés depuis le game loop Canvas. React ne gère que l'affichage des données UI.

### 6.3 Game Loop

```javascript
// Schéma de la boucle principale
function gameLoop(timestamp) {
  const delta = timestamp - lastTimestamp  // ms depuis dernier frame
  update(delta)   // logique : déplacements, collisions, timers
  render()        // dessin canvas
  requestAnimationFrame(gameLoop)
}
```

### 6.4 Génération du chemin

- Algorithme : **marche aléatoire contrainte** (random walk) sur la grille
- Entrée : coin haut-gauche ou bord gauche aléatoire
- Sortie : bord droit ou coin bas-droit aléatoire
- Contraintes : pas de retour en arrière, chemin connexe, minimum 60% de la grille traversée
- Fallback : si la marche échoue après N tentatives → chemin prédéfini en S

### 6.5 Ciblage des tours

| Tour | Cible |
|------|-------|
| Base | Ennemi le plus avancé sur le chemin (first) |
| Zone | Ennemi au centre du plus grand cluster dans la portée |
| Sniper | Ennemi avec le plus de PV dans la portée |

### 6.6 Scaling des vagues

```
Vague N :
  - Ennemis totaux = 5 + (N * 3)
  - HP multiplicateur = 1 + (N * 0.15)
  - Vitesse multiplicateur = 1 + (N * 0.05)
  - Composition :
      N < 3  → 100% Basique
      N 3-6  → 70% Basique, 30% Rapide
      N 7-10 → 50% Basique, 30% Rapide, 20% Tank
      N > 10 → 30% Basique, 30% Rapide, 40% Tank
```

### 6.7 Performance

- Canvas effacé et redessiné entièrement à chaque frame (pas de dirty regions)
- Pool d'objets pour les projectiles (réutilisation, pas de garbage collection)
- Cible : **60 FPS** avec 80+ ennemis et 30+ tours simultanément
- Résolution : **1280×720** minimum, responsive jusqu'à 1920×1080

### 6.8 Compatibilité

```
Navigateurs : Chrome 90+, Firefox 88+, Edge 90+, Safari 14+
Appareils   : Desktop uniquement
Résolution  : 1280px minimum de largeur
```

---

## 7. Critères de succès

### Fonctionnel
- [ ] Le chemin est généré aléatoirement et différent à chaque partie
- [ ] Les 3 types de tours sont plaçables et fonctionnels
- [ ] Les 3 types d'ennemis apparaissent et progressent correctement
- [ ] La vague ne démarre qu'au clic du bouton
- [ ] La base perd des PV quand un ennemi l'atteint
- [ ] Game Over déclenché à 0 PV avec affichage du score
- [ ] Le meilleur score persiste après rechargement de page
- [ ] L'or est correctement déduit/crédité

### Performance
- [ ] 60 FPS stable avec 50 ennemis simultanés
- [ ] Aucune fuite mémoire détectable après 10 vagues
- [ ] Temps de chargement initial < 3 secondes

### Expérience
- [ ] Le jeu est compréhensible sans tutoriel
- [ ] Les 3 tours sont visuellement distinctes au premier coup d'œil
- [ ] Le feedback de placement (case valide/invalide) est immédiat
- [ ] La difficulté croissante est perceptible dès la vague 5

---

## 8. Checklist de validation PRD

```
✅ Vision claire et non-technique
✅ Utilisateurs cibles identifiés
✅ Features priorisées MoSCoW
✅ Toutes les interactions listées avec cas limites
✅ Éléments visuels décrits avec valeurs concrètes
✅ Architecture React/Canvas définie
✅ Algorithmes clés spécifiés (pathfinding, ciblage, scaling)
✅ Critères de succès mesurables
✅ Document lisible en < 15 minutes
```