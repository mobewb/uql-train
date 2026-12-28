# UQL Train

PWA personnelle pour s'entraîner au QCM de passage PN → AP. Application non officielle, sans lien avec Uniqlo.

- **Fiches** : les notions à mémoriser, par thème
- **Entraînement** : correction immédiate et répétition espacée
- **Examen blanc** : 100 ou 20 questions, réussite à partir de 80/100

La progression reste sur l'appareil. Elle peut être exportée et réimportée depuis les réglages.

## Développement

```sh
npm install
npm run dev      # développement
npm test         # tests
npm run build    # version de production dans dist/
npm run preview  # tester la version de production
```

## Ajouter des questions

Le contenu est dans `src/content/` :

- `verified.ts` : questions tirées d'un support interne ou d'une source officielle
- `unverified.ts` : questions « à vérifier », exclues de l'examen blanc par défaut

La première réponse de `choices` est toujours la bonne ; l'ordre est mélangé à l'affichage. Ne change pas l'`id` d'une question existante, car la progression y est rattachée.

Le vocabulaire du projet est défini dans [GLOSSARY.md](GLOSSARY.md).
