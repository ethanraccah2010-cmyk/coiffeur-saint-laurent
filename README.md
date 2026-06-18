# Coiffure Saint Laurent — site vitrine

Site vitrine statique pour **Coiffure Saint Laurent**, salon visagiste mixte &
cabinet de curiosités situé au **20 rue Saint-Laurent, 75010 Paris** (Porte
Saint-Denis / Gare de l'Est).

Direction artistique : éditorial-brocante, vintage assumé, lumière tungstène
dorée. Hero sombre plein-cadre, en-têtes de section à index éditorial, carte-menu
des prestations, galerie mosaïque, encart « à domicile ».

## Stack

- **HTML / CSS / JS pur**, aucun framework, aucune dépendance de build.
- Google Fonts (**Fraunces** + **Inter**) et **Font Awesome 6** via CDN.
- Mobile-first, responsive, accessible (skip-link, ARIA, focus visibles,
  `prefers-reduced-motion`).
- SEO par page (title, meta description, canonical, Open Graph) +
  **JSON-LD HairSalon** sur l'accueil.
- Images en placeholder via `data-fallback` : un cadre élégant s'affiche si une
  photo manque (jamais d'image cassée).

## Arborescence

```
index.html          Accueil (hero, réassurance, le lieu, savoir-faire, carte,
                    galerie, avis, à domicile, CTA)
prestations.html    Carte-menu complète par familles (#coupe #couleur #soin #beaute)
galerie.html        Mosaïque + lightbox
contact.html        Coordonnées, horaires, plan Google Maps, demande de RDV
style.css           Tout le style (palette & typo en variables :root)
script.js           Nav, reveal, fallback images, lightbox, formulaire
images/             Photos du salon (voir images/README.txt)
robots.txt · sitemap.xml · vercel.json
```

## Personnalisation rapide

- **Couleurs & typographie** : tout est centralisé dans `:root` en haut de
  `style.css`.
- **Contenus à modifier** : repérés par des commentaires `★ … ★` dans le HTML.
- **Photos** : déposez les fichiers attendus dans `/images` (liste détaillée
  dans `images/README.txt`). Le **logo cursif** va dans `images/logo.png`
  (PNG transparent).
- **Horaires** : marqués « à confirmer » — Mar–Sam 10h–19h30, Lun & Dim sur RDV.

## Formulaire de rendez-vous (sans backend)

`contact.html` contient une simple **demande de rendez-vous** (le salon
fonctionne avec & sans RDV + à domicile, donc pas d'agenda en ligne).

1. Créez un formulaire sur [Formspree](https://formspree.io/).
2. Dans `contact.html`, remplacez l'identifiant dans
   `action="https://formspree.io/f/XXXXXXXX"` par le vôtre.

Tant que le placeholder `XXXXXXXX` est présent, le formulaire fonctionne en
**mode maquette** : il valide les champs et affiche une confirmation sans
envoi réel. Un **honeypot** (`_gotcha`) bloque les bots. L'envoi se fait en
AJAX, sans rechargement de page.

## Déploiement

Site 100 % statique : déployable tel quel sur **Vercel**, Netlify, GitHub Pages,
ou tout hébergement classique. `vercel.json` active les URLs propres
(`/prestations` au lieu de `/prestations.html`) et quelques en-têtes de sécurité.
