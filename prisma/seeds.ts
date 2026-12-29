// import 'dotenv/config';
// import { PrismaPg } from '@prisma/adapter-pg';
// import { PrismaClient } from '../src/generated/prisma/client.js';

// const connectionString = process.env.DATABASE_URL;
// if (!connectionString) {
//   throw new Error('DATABASE_URL is missing. Create a .env file first.');
// }

// const adapter = new PrismaPg({ connectionString });
// const prisma = new PrismaClient({ adapter });

// async function main() {
//   for (const code of ['JEUNE', 'ADMIN', 'VALIDATEUR']) {
//     await prisma.role.upsert({
//       where: { code },
//       update: {},
//       create: { code },
//     });
//   }

//   console.info(
//     'Seed completed: roles JEUNE, ADMIN and VALIDATEUR are available.',
//   );
// }

// main()
//   .catch((error: unknown) => {
//     console.error('Seed failed:', error);
//     process.exitCode = 1;
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });

import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const fr = (texte: string) => ({ fr: texte });

async function main() {
  for (const code of ['JEUNE', 'ADMIN', 'VALIDATEUR']) {
    await prisma.role.upsert({ where: { code }, update: {}, create: { code } });
  }

  const badge = await prisma.badge.upsert({
    where: { code: 'FBM' },
    update: {},
    create: {
      code: 'FBM',
      titleI18n: fr('Libre d’être Moi'),
      descriptionI18n: fr(
        'Cinq séances pour gagner en confiance en son corps.',
      ),
      status: 'PUBLIE',
    },
  });

  const seance = {
    titleI18n: fr('Séance 1 – Comprendre les normes de beauté'),
    keyMessageI18n: fr(
      'Les normes de beauté sont omniprésentes. Elles nous font croire que nous devons avoir une apparence précise pour avoir de la valeur, alors qu’elles sont irréalistes, excluantes et changeantes selon les époques et les cultures.',
    ),
  };
  const module1 = await prisma.learningModule.upsert({
    where: { badgeId_order: { badgeId: badge.id, order: 1 } },
    update: seance,
    create: { badgeId: badge.id, order: 1, ...seance },
  });

  const activites = [
    {
      legacyTitles: ['Bienvenue'],
      order: 1,
      type: 'LECTURE' as const,
      titleI18n: fr('Bienvenue'),
      instructionI18n: fr(
        'Bienvenue à la première des cinq séances de Libre d’être Moi. Nous allons apprendre à nous sentir bien dans notre corps et à aider les autres à se sentir bien également.',
      ),
      durationMinutes: 25,
      configuration: {
        etapes: [
          'Qu’est-ce que la confiance en son corps ? Accepter et être content·e de son apparence et de ce que son corps peut faire.',
          'Construisez ensemble un Espace de courage : participez et exprimez-vous, soyez curieux·ses, incluez tout le monde, écoutez-vous, ne vous moquez pas et parlez à un·e adulte si quelque chose vous inquiète.',
          'Faites le serment LEM : êtes-vous prêt·es à participer, à vous exprimer et à protéger l’Espace de courage ?',
        ],
        videoDisponible: false,
      },
    },
    {
      legacyTitles: ['Course à la beauté'],
      order: 2,
      type: 'TEXTE' as const,
      titleI18n: fr('Course à la beauté'),
      objectiveI18n: fr(
        'Définir et déconstruire le « physique idéal » que la société nous pousse à atteindre.',
      ),
      instructionI18n: fr(
        'En équipe, imaginez les attentes de la société concernant le « physique idéal ». Cette liste sert à comprendre et à remettre en question les normes, jamais à évaluer le corps réel d’une personne.',
      ),
      durationMinutes: 15,
      privateResponse: true,
      configuration: {
        dureeCourseMinutes: 5,
        materiel: [
          'Deux silhouettes affichées de chaque côté de l’espace',
          'Deux marqueurs de couleurs différentes',
          'Un chronomètre',
        ],
        deroulement: [
          'Formez deux équipes face aux silhouettes ; donnez une couleur à chaque équipe.',
          'À tour de rôle, chaque personne ajoute sur la silhouette un exemple précis d’attente portant sur l’apparence physique, puis passe le marqueur à la personne suivante.',
          'Après cinq minutes, comptez un point par exemple et retirez un point par répétition. On peut jouer sans désigner de gagnant.',
          'Lisez les exemples et repérez les contradictions : par exemple, des fesses rebondies avec un ventre plat, ou de longues jambes avec de petits pieds.',
          'Écrivez « Normes de beauté » sur les silhouettes : cette accumulation d’attentes est impossible à atteindre.',
        ],
        questionsDiscussion: [
          {
            question:
              'Est-il vraiment possible de ressembler à toutes ces attentes ?',
            pistes: ['Non : elles sont nombreuses et peuvent se contredire.'],
          },
          {
            question:
              'Ces attentes seraient-elles les mêmes dans un autre pays ou il y a cent ans ?',
            pistes: [
              'Non, elles changent selon les cultures et les époques.',
              'Les normes concernant la couleur de la peau peuvent même se contredire.',
            ],
          },
          {
            question: 'Où voit-on ou entend-on ces normes ?',
            pistes: [
              'Télévision, radio, publicités, chansons et réseaux sociaux',
              'Famille, ami·es, mode, beauté et industrie des régimes',
            ],
          },
          {
            question:
              'Pourquoi les attentes peuvent-elles être différentes selon le genre ?',
            pistes: [
              'La société exerce souvent une pression particulière sur les filles et les femmes et les valorise davantage pour leur apparence.',
            ],
          },
        ],
        rappelPhotos:
          'Les images de célébrités ou d’influenceur·ses peuvent être retouchées ; elles ne représentent pas nécessairement des corps réels.',
      },
    },
    {
      legacyTitles: [
        'Chaîne de conséquences',
        'Chaîne de conséquences – Scénarios néfastes',
      ],
      order: 3,
      type: 'TEXTE' as const,
      titleI18n: fr('Chaîne de conséquences – Scénarios néfastes'),
      objectiveI18n: fr(
        'Comprendre comment la pression des normes de beauté peut faire du mal aux personnes, à leurs relations et à leur communauté.',
      ),
      instructionI18n: fr(
        'Choisis un scénario. À tour de rôle, ajoute une conséquence en commençant par « Également… ». Réfléchis aux effets sur la personne, sa famille, ses ami·es, sa vie scolaire et sa communauté. Les situations sont fictives ; ne partage pas d’expérience personnelle si tu ne le souhaites pas.',
      ),
      durationMinutes: 25,
      privateResponse: true,
      configuration: {
        dureeParScenarioMinutes: 2,
        scenariosAExplorer: 3,
        consignes: [
          'Lis le scénario et choisis une première conséquence possible.',
          'La personne suivante ajoute un maillon en commençant par « Également… ».',
          'Après deux minutes, change de scénario. Explore trois scénarios différents.',
          'Terminez par une discussion : est-il logique d’essayer d’atteindre ces normes ? Que diriez-vous à une entreprise qui les utilise pour vendre un produit ?',
        ],
        personnages: [
          {
            nom: 'Duma',
            origine: 'Zimbabwe',
            situation:
              'Elle rêve de devenir présidente, mais pense que sa peau foncée l’en empêchera. Elle utilise des crèmes dangereuses pour essayer d’éclaircir sa peau.',
            question:
              'Quelles conséquences cela pourrait-il avoir sur sa santé, son avenir et son pays ?',
          },
          {
            nom: 'Amir',
            origine: 'Népal',
            situation:
              'Son frère se moque de lui parce qu’il a l’air « faible ». Amir passe alors des heures à faire du sport après l’école.',
            question:
              'Quelles conséquences cela pourrait-il avoir sur sa santé, son temps et sa famille ?',
          },
          {
            nom: 'Salma',
            origine: 'Égypte',
            situation:
              'Elle aimerait être plus mince et ressembler à sa chanteuse préférée. Elle arrive souvent en retard à l’école après avoir essayé de nombreux vêtements.',
            question:
              'Quelles conséquences cela pourrait-il avoir sur sa vie scolaire et personnelle ?',
          },
          {
            nom: 'Jessie',
            origine: 'États-Unis',
            situation:
              'Jessie est une personne non binaire. Avant de publier des photos sur les réseaux sociaux, iel passe des heures à les retoucher pour que tout soit « parfait ».',
            question:
              'Quelles conséquences cela pourrait-il avoir sur sa santé et le temps consacré à ses photos ?',
          },
          {
            nom: 'Un groupe d’amies',
            origine: 'Portugal',
            situation:
              'Elles comparent chaque détail de leur corps. Après qu’une mère a dit que l’une d’elles était « poilue », elles essaient différentes façons de s’épiler.',
            question:
              'Quelles conséquences cela pourrait-il avoir sur leur amitié et leurs dépenses ?',
          },
        ],
        pistesSiBesoin: [
          'Inquiétude, anxiété, honte ou manque de confiance en soi',
          'Temps et occasions perdus à se comparer ou à s’inquiéter de son apparence',
          'Difficultés à l’école, au travail ou dans les relations',
          'Risques pour la santé liés à des produits ou à un entraînement excessif',
          'Dépenses, pollution et diminution de la diversité dans la société',
        ],
        questionFinale:
          'Que dirais-tu à la direction d’une entreprise dont les publicités font sentir les gens exclus ou pas à la hauteur ?',
      },
    },
    {
      legacyTitles: ['Quiz de fin de séance – Bonus numérique'],
      order: 4,
      type: 'QUIZ' as const,
      titleI18n: fr('Quiz de fin de séance – Bonus numérique'),
      objectiveI18n: fr(
        'Réviser les notions clés de la séance 1 : définition, évolution, sources et conséquences des normes de beauté.',
      ),
      instructionI18n: fr(
        'Réponds aux cinq questions pour réviser. Ce quiz est actuellement une activité de lecture : l’enregistrement des réponses, le score et les corrections automatiques ne sont pas encore disponibles.',
      ),
      durationMinutes: 5,
      mandatory: false,
      configuration: {
        bonus: true,
        nombreDeQuestions: 5,
        feedbackAutomatiqueDisponible: false,
      },
    },
    {
      legacyTitles: ['Mon Journal LEM'],
      order: 5,
      type: 'TEXTE' as const,
      titleI18n: fr('Mon Journal LEM'),
      instructionI18n: fr(
        'Dans ton journal, écris ou dessine tes pensées. Tu peux garder tes réponses privées et passer une question si tu le souhaites.',
      ),
      durationMinutes: 15,
      privateResponse: true,
      configuration: {
        questionsReflexion: [
          'Comment te sens-tu après cette séance ?',
          'Que peux-tu faire, en tant que citoyen·ne du monde, pour contester les normes de beauté ?',
        ],
        activitePostIt:
          'Si tu le souhaites, écris aux autres des compliments qui ne portent pas sur leur apparence.',
      },
    },
    {
      legacyTitles: ['Défi à la maison : Détectives médiatiques'],
      order: 6,
      type: 'DEFI' as const,
      titleI18n: fr('Défi à la maison : Détectives médiatiques'),
      instructionI18n: fr(
        'Trouve trois exemples de normes de beauté dans différents médias (télévision, publicité, vidéos, réseaux sociaux ou films). Pour chaque exemple, note deux conséquences néfastes possibles. Décris-les avec des mots : ne prends ni ne partage de photo.',
      ),
      proofType: 'TEXTE' as const,
      mandatory: false,
      configuration: {
        nombreExemples: 3,
        nombreConsequencesParExemple: 2,
        supportsPossibles: [
          'Télévision',
          'Publicité',
          'Vidéos en ligne',
          'Réseaux sociaux',
          'Films',
        ],
      },
    },
  ];

  const existingActivities = await prisma.activity.findMany({
    where: { moduleId: module1.id },
  });
  const matchedActivities = activites.map((activity) =>
    existingActivities.find((existing) =>
      activity.legacyTitles.includes(
        (existing.titleI18n as { fr?: string }).fr ?? '',
      ),
    ),
  );

  for (const [index, existing] of matchedActivities.entries()) {
    if (existing) {
      await prisma.activity.update({
        where: { id: existing.id },
        data: { order: 10000 + index },
      });
    }
  }

  const savedActivities: Awaited<ReturnType<typeof prisma.activity.create>>[] =
    [];
  for (const activity of activites) {
    const { legacyTitles, order, ...data } = activity;
    const existing = existingActivities.find((candidate) =>
      legacyTitles.includes((candidate.titleI18n as { fr?: string }).fr ?? ''),
    );
    const saved = existing
      ? await prisma.activity.update({
          where: { id: existing.id },
          data: { ...data, order },
        })
      : await prisma.activity.create({
          data: { ...data, moduleId: module1.id, order },
        });
    savedActivities.push(saved);
  }

  const quiz = savedActivities[3];
  const quizQuestions = [
    {
      statement: 'Qu’est-ce qu’une norme de beauté ?',
      choices: [
        {
          text: 'Une idée de l’apparence considérée comme idéale par une société.',
          correct: true,
        },
        {
          text: 'Une règle médicale qui s’applique à tous les corps.',
          correct: false,
        },
        {
          text: 'Une caractéristique identique chez toutes les personnes.',
          correct: false,
        },
      ],
    },
    {
      statement:
        'Les normes de beauté restent-elles identiques dans toutes les cultures et à toutes les époques ?',
      choices: [
        { text: 'Oui, elles ne changent jamais.', correct: false },
        {
          text: 'Non, elles varient selon les cultures et les époques.',
          correct: true,
        },
        {
          text: 'Oui, mais seulement depuis l’apparition des réseaux sociaux.',
          correct: false,
        },
      ],
    },
    {
      statement: 'Où peut-on rencontrer des normes de beauté ?',
      choices: [
        { text: 'Uniquement dans les magazines de mode.', correct: false },
        {
          text: 'Dans les médias, les publicités, les réseaux sociaux, la famille ou les chansons.',
          correct: true,
        },
        { text: 'Seulement à l’école.', correct: false },
      ],
    },
    {
      statement:
        'Quelle conséquence une norme de beauté peut-elle avoir sur une personne ?',
      choices: [
        {
          text: 'Elle peut créer de l’inquiétude et pousser à se comparer ou à changer son apparence.',
          correct: true,
        },
        {
          text: 'Elle garantit que tout le monde se sent accepté.',
          correct: false,
        },
        {
          text: 'Elle n’a jamais d’effet sur la vie quotidienne.',
          correct: false,
        },
      ],
    },
    {
      statement:
        'Une personne doit-elle correspondre à un idéal de beauté pour avoir de la valeur ?',
      choices: [
        { text: 'Oui, c’est nécessaire pour être respectée.', correct: false },
        {
          text: 'Non, sa valeur ne dépend pas de son apparence.',
          correct: true,
        },
        {
          text: 'Oui, mais uniquement à l’adolescence.',
          correct: false,
        },
      ],
    },
  ];

  for (const [questionIndex, questionData] of quizQuestions.entries()) {
    const order = questionIndex + 1;
    const question = await prisma.question.upsert({
      where: { activityId_order: { activityId: quiz.id, order } },
      update: {
        type: 'QCM',
        statementI18n: fr(questionData.statement),
      },
      create: {
        activityId: quiz.id,
        order,
        type: 'QCM',
        statementI18n: fr(questionData.statement),
      },
    });

    for (const [choiceIndex, choiceData] of questionData.choices.entries()) {
      const choiceOrder = choiceIndex + 1;
      await prisma.choice.upsert({
        where: {
          questionId_order: { questionId: question.id, order: choiceOrder },
        },
        update: {
          textI18n: fr(choiceData.text),
          correct: choiceData.correct,
        },
        create: {
          questionId: question.id,
          order: choiceOrder,
          textI18n: fr(choiceData.text),
          correct: choiceData.correct,
        },
      });
    }
  }

  const seance2 = {
    titleI18n: fr('Séance 2 – Remettre en question les médias'),
    keyMessageI18n: fr(
      'Les médias peuvent diffuser des normes de beauté qui nous poussent à vouloir changer notre apparence. Nous pouvons apprendre à les reconnaître et à les contester.',
    ),
  };
  const module2 = await prisma.learningModule.upsert({
    where: { badgeId_order: { badgeId: badge.id, order: 2 } },
    update: seance2,
    create: { badgeId: badge.id, order: 2, ...seance2 },
  });

  const activitesSeance2 = [
    {
      legacyTitles: ['Folie médiatique'],
      order: 1,
      type: 'LECTURE' as const,
      titleI18n: fr('Folie médiatique'),
      objectiveI18n: fr(
        'Identifier les façons dont les médias diffusent des normes de beauté problématiques.',
      ),
      instructionI18n: fr(
        'Observe chaque carte en équipe. Identifie les images retouchées, le manque de diversité, les comparaisons trompeuses et les fausses promesses. Prépare ensuite un argumentaire de 30 secondes pour expliquer pourquoi le message est néfaste et comment le contester.',
      ),
      durationMinutes: 15,
      privateResponse: false,
      configuration: {
        format: 'Cartes illustrées à analyser en paires',
        consigneTemps:
          'Quelques minutes pour observer, puis 30 secondes pour présenter',
        cartes: [
          {
            titre: 'Selfie filtré',
            avantApres:
              'Un visage est modifié par un filtre : peau plus lisse, traits symétriques, yeux agrandis et couleurs transformées.',
            questions: [
              'Cette image est-elle réaliste pour la plupart des gens ?',
              'Que cherche-t-elle à nous faire croire ?',
            ],
          },
          {
            titre: 'Célébrité qui vend un produit',
            avantApres:
              'Une célébrité associe son succès ou son bonheur à un produit de beauté.',
            questions: [
              'L’association entre produit et réussite est-elle prouvée ?',
              'Quelle fausse promesse peut-on reconnaître ?',
            ],
          },
          {
            titre: 'Mannequins peu diversifiés',
            avantApres:
              'La majorité des personnes représentées ont une morphologie mince et une peau très claire.',
            questions: [
              'Qui est invisible dans cette représentation ?',
              'Pourquoi cette absence peut-elle être nuisible ?',
            ],
          },
          {
            titre: 'Silhouette retouchée',
            avantApres:
              'Une photo publicitaire a aminci la silhouette et supprimé les marques naturelles du corps.',
            questions: [
              'La photo montre-t-elle un corps réel ?',
              'Comment peut-on demander « qu’essaie-t-elle vraiment de me dire ? »',
            ],
          },
        ],
        formulationDeFin:
          'Essayer de se conformer aux normes de beauté que l’on voit dans les médias est néfaste et n’en vaut pas la peine car...',
        pisteDeContestations: [
          'Cette photo n’est pas réelle : elle a été lourdement retouchée.',
          'Cette représentation manque de diversité.',
          'La publicité fait une fausse promesse pour nous faire acheter un produit.',
          'Mon apparence ne détermine pas ma valeur, mon bonheur ou mon succès.',
        ],
      },
    },
    {
      legacyTitles: ['Réflexion – Créer une publicité positive'],
      order: 2,
      type: 'TEXTE' as const,
      titleI18n: fr('Réflexion – Créer une publicité positive'),
      objectiveI18n: fr(
        'Transformer une réflexion sur les médias en message positif pour soutenir la confiance en son corps.',
      ),
      instructionI18n: fr(
        'Dans ton journal numérique LEM, note la chose la plus importante que tu as appris. Puis utilise un éditeur de création pour réaliser une publicité positive : valorise plusieurs morphologies, évite les promesses trompeuses et utilise un message encourageant.',
      ),
      durationMinutes: 15,
      privateResponse: true,
      proofType: 'TEXTE' as const,
      configuration: {
        journal:
          'Écris une réflexion personnelle sur ce que tu veux retenir de la séance.',
        creation: {
          titrePossible: 'Tu suffis comme tu es',
          elementsAttendus: [
            'Une représentation variée des corps et des apparences',
            'Un message positif sur la confiance en soi',
            'Aucun produit présenté comme solution à la valeur personnelle',
            'Une mention du fait que les images peuvent être retouchées',
          ],
          outils: ['Modèles', 'Illustrations', 'Formes', 'Couleurs', 'Texte'],
        },
        questionReflexion:
          'Quelle information de cette séance te permettra désormais de prendre du recul face à une publicité ?',
      },
    },
    {
      legacyTitles: [
        'Quiz de fin de séance – Séance 2',
        'Quiz de fin de séance – Bonus numérique',
      ],
      order: 3,
      type: 'QUIZ' as const,
      titleI18n: fr('Quiz de fin de séance – Bonus numérique'),
      objectiveI18n: fr(
        'Réviser les notions clés de la séance 2 : médias, retouches, diversité, publicités trompeuses et recul critique.',
      ),
      instructionI18n: fr(
        'Réponds aux cinq questions. Après chaque réponse, une correction est proposée et ton score peut être enregistré à la fin du quiz.',
      ),
      durationMinutes: 5,
      mandatory: false,
      privateResponse: false,
      configuration: {
        bonus: true,
        nombreDeQuestions: 5,
        feedbackAutomatiqueDisponible: true,
      },
    },
  ];

  const existingActivities2 = await prisma.activity.findMany({
    where: { moduleId: module2.id },
  });

  const savedActivities2: Awaited<ReturnType<typeof prisma.activity.create>>[] =
    [];
  for (const activity of activitesSeance2) {
    const { legacyTitles, order, ...data } = activity;
    const existing = existingActivities2.find((candidate) =>
      legacyTitles.includes((candidate.titleI18n as { fr?: string }).fr ?? ''),
    );
    const saved = existing
      ? await prisma.activity.update({
          where: { id: existing.id },
          data: { ...data, order },
        })
      : await prisma.activity.create({
          data: { ...data, moduleId: module2.id, order },
        });
    savedActivities2.push(saved);
  }

  const quiz2 = savedActivities2[2];
  const quiz2Questions = [
    {
      statement:
        'Quel est le problème lorsqu’une publicité présente une seule apparence comme idéale ?',
      choices: [
        {
          text: 'Elle exclut les personnes qui ne ressemblent pas à cette apparence et peut nuire à leur confiance.',
          correct: true,
          feedback:
            'Une norme unique rend les corps variés invisibles ou insignifiants, alors que chacun mérite de prendre sa place.',
        },
        {
          text: 'Elle permet à toutes les personnes de se sentir représentées.',
          correct: false,
          feedback:
            'Une seule apparence ne représente pas la diversité réelle des corps, des âges et des identités.',
        },
        {
          text: 'Elle prouve qu’une apparence est universelle.',
          correct: false,
          feedback:
            'Les normes de beauté changent selon les cultures et les époques ; elles ne sont pas universelles.',
        },
      ],
    },
    {
      statement: 'Pourquoi une image retouchée peut-elle être trompeuse ?',
      choices: [
        {
          text: 'Elle peut faire croire qu’un aspect physique modifié est naturel ou facile à obtenir.',
          correct: true,
          feedback:
            'La retouche supprime ou modifie des détails du corps ; l’image ne montre donc pas une apparence réelle.',
        },
        {
          text: 'Elle garantit que la personne est en bonne santé.',
          correct: false,
          feedback:
            'Une apparence modifiée ne dit rien de la santé d’une personne.',
        },
        {
          text: 'Elle montre toujours exactement la réalité.',
          correct: false,
          feedback:
            'Une image peut être filtrée, éclairée, recadrée ou fortement retouchée.',
        },
      ],
    },
    {
      statement:
        'Pourquoi certains médias associent-ils l’apparence à la réussite ou au bonheur ?',
      choices: [
        {
          text: 'Pour rendre un produit plus désirable et créer le sentiment qu’il nous aidera à être heureux ou réussi.',
          correct: true,
          feedback:
            'Cette association est une technique publicitaire : elle cherche à vendre une émotion ou un produit.',
        },
        {
          text: 'Pour prouver que le bonheur dépend uniquement d’un corps mince.',
          correct: false,
          feedback:
            'Le bonheur ne dépend pas d’une seule morphologie et une publicité ne donne pas cette preuve.',
        },
        {
          text: 'Parce que toutes les apparences garantissent le succès.',
          correct: false,
          feedback:
            'Aucune apparence ne garantit la réussite ; cela dépend d’une multitude de facteurs.',
        },
      ],
    },
    {
      statement: 'Quelle réaction permet de contester une norme de beauté ?',
      choices: [
        {
          text: 'Demander qui est représenté, comment l’image a été modifiée et quelle promesse est faite.',
          correct: true,
          feedback:
            'Prendre du recul consiste à examiner les choix de représentation, la retouche et l’objectif commercial du message.',
        },
        {
          text: 'Essayer immédiatement de reproduire l’apparence montrée.',
          correct: false,
          feedback:
            'Chercher à reproduire une image retouchée peut augmenter la pression et mener à des attentes irréalistes.',
        },
        {
          text: 'Accepter sans rien remettre en question.',
          correct: false,
          feedback:
            'Le contester permet de nommer les pièges des médias et de protéger sa confiance en soi.',
        },
      ],
    },
    {
      statement:
        'Quel message pourrait aider une personne à prendre du recul face à ces pressions ?',
      choices: [
        {
          text: 'Je suffis comme je suis ; une publicité peut chercher à me faire douter pour me vendre quelque chose.',
          correct: true,
          feedback:
            'Ce rappel affirme la valeur personnelle et aide à reconnaître l’objectif commercial du message.',
        },
        {
          text: 'Je suis plus digne lorsque je ressemble aux personnes retouchées.',
          correct: false,
          feedback:
            'La dignité ne dépend pas de la ressemblance à une image idéale et souvent irréelle.',
        },
        {
          text: 'Tout ce que je vois dans les médias est nécessairement vrai.',
          correct: false,
          feedback:
            'Les médias peuvent retoucher les images, sélectionner les personnes représentées et utiliser des promesses persuasives.',
        },
      ],
    },
  ];

  for (const [questionIndex, questionData] of quiz2Questions.entries()) {
    const order = questionIndex + 1;
    const question = await prisma.question.upsert({
      where: { activityId_order: { activityId: quiz2.id, order } },
      update: {
        type: 'QCM',
        statementI18n: fr(questionData.statement),
      },
      create: {
        activityId: quiz2.id,
        order,
        type: 'QCM',
        statementI18n: fr(questionData.statement),
      },
    });

    for (const [choiceIndex, choiceData] of questionData.choices.entries()) {
      const choiceOrder = choiceIndex + 1;
      await prisma.choice.upsert({
        where: {
          questionId_order: { questionId: question.id, order: choiceOrder },
        },
        update: {
          textI18n: fr(choiceData.text),
          correct: choiceData.correct,
        },
        create: {
          questionId: question.id,
          order: choiceOrder,
          textI18n: fr(choiceData.text),
          correct: choiceData.correct,
        },
      });
    }
  }

  const seance3 = {
    titleI18n: fr('Séance 3 – Réagir aux pressions des proches'),
    keyMessageI18n: fr(
      'Les amis et la famille peuvent nous pousser à changer notre apparence, parfois sans s’en rendre compte. Nous pouvons apprendre à reconnaître ces pressions et à les contester.',
    ),
  };
  const module3 = await prisma.learningModule.upsert({
    where: { badgeId_order: { badgeId: badge.id, order: 3 } },
    update: seance3,
    create: { badgeId: badge.id, order: 3, ...seance3 },
  });

  const activitesSeance3 = [
    {
      legacyTitles: ['Patrouille Pression'],
      order: 1,
      type: 'LECTURE' as const,
      titleI18n: fr('Patrouille Pression'),
      objectiveI18n: fr(
        'Tenir tête aux normes de beauté en identifiant les pressions exercées par les proches et en proposant des réponses adaptées.',
      ),
      instructionI18n: fr(
        'Pour chaque scénario, lis la situation et réponds aux trois étapes P-C-A : Quel est le problème ? Quelles sont les conséquences néfastes ? Que ferais-tu à la place de la personne ? Passe ensuite à un autre personnage et termine avec les pistes de conseil proposées.',
      ),
      durationMinutes: 30,
      privateResponse: true,
      configuration: {
        format: 'Patrouille de trois personnes puis synthèse en Super Brigade',
        methode: [
          {
            lettre: 'P',
            question: 'Quel est le problème ?',
            aide: 'Nommer la norme de beauté ou le commentaire problématique.',
          },
          {
            lettre: 'C',
            question: 'Quelles sont les conséquences néfastes ?',
            aide: 'Décrire les effets possibles sur les émotions, la santé, les relations ou les habitudes.',
          },
          {
            lettre: 'A',
            question: 'Que ferais-tu à sa place ?',
            aide: 'Proposer une réponse respectueuse, ferme et utile pour soutenir la personne.',
          },
        ],
        scenarios: [
          {
            personnage: 'Duma',
            situation:
              'Sa grand-mère repropose du riz à tout le monde sauf à Duma et lui dit : « Il faut que tu restes mince, ma chérie. »',
            conseil:
              'La grand-mère fait comprendre qu’il faut moins manger et perdre du poids. Duma pourrait demander à quelqu’un de lui passer le riz, puis expliquer calmement qu’elle essaie d’aimer son corps sans le changer.',
          },
          {
            personnage: 'Amir',
            situation:
              'Après un match de cricket, le père d’Amir commente que les autres joueurs sont bien plus grands que lui.',
            conseil:
              'Ce commentaire associe la taille à la valeur ou à la capacité. Amir pourrait dire qu’il est fier de sa famille et qu’il est là pour pratiquer le sport qu’il aime.',
          },
          {
            personnage: 'Salma',
            situation:
              'À l’école, une amie s’empêche de manger au régime et une autre dit qu’elle ne porte pas de short ou de jupe parce qu’elle déteste ses jambes.',
            conseil:
              'Salma pourrait encourager ses amies à manger suffisamment, à porter les vêtements qu’elles aiment et à s’habiller ensemble pour se soutenir.',
          },
          {
            personnage: 'Jessie',
            situation:
              'Sur les réseaux sociaux, les amis de Jessie partagent des astuces pour avoir les dents plus blanches, et Jessie voit beaucoup de commentaires sur son apparence.',
            conseil:
              'Jessie pourrait faire une pause sur les réseaux sociaux, réfléchir aux comptes qui lui font du mal et choisir des contenus plus positifs.',
          },
          {
            personnage: 'Un groupe de copines',
            situation:
              'À une fête, les filles entendent une mère dire : « Impossible de laisser qui que ce soit voir mes poils aux jambes – c’est affreux ! »',
            conseil:
              'Les copines pourraient remarquer que cette remarque répand l’idée selon laquelle les femmes ne devraient pas avoir de poils, puis se rappeler qu’elles n’ont pas besoin de se conformer à cette norme.',
          },
        ],
        rappel:
          'Notre poids, notre taille, les poils de notre corps ou l’apparence de nos dents ne définissent pas notre beauté, notre santé ou notre valeur.',
      },
    },
    {
      legacyTitles: ['Réflexions – Mon journal LEM'],
      order: 2,
      type: 'TEXTE' as const,
      titleI18n: fr('Réflexions – Mon journal LEM'),
      objectiveI18n: fr(
        'Réconforter la personne dans son rapport à son corps à partir de ses fonctions, de ses qualités vécues et de son apparence.',
      ),
      instructionI18n: fr(
        'Réponds personnellement aux trois questions ci-dessous. Tes réponses restent privées par défaut et tu peux passer une question si tu le souhaites.',
      ),
      durationMinutes: 10,
      privateResponse: true,
      proofType: 'TEXTE' as const,
      configuration: {
        questionsReflexion: [
          'Quelles sont trois parties de ton corps que tu apprécies pour ce qu’elles te permettent de faire ?',
          'Quelles sont trois choses positives que tu peux dire à ton corps quand tu es mécontente de ton apparence ?',
          'Quelles sont trois parties de ton corps dont tu apprécies l’apparence ?',
        ],
        consigne:
          'Tu peux choisir des parties faciles à aimer, mais aussi celles que la société rend plus difficile d’apprécier, comme le ventre, les jambes ou la peau.',
        exemples: [
          'Mes jambes me permettent de marcher, de courir et de danser.',
          'Mon corps fait de son mieux pour moi.',
          'Merci à mes yeux de me permettre de découvrir le monde.',
        ],
      },
    },
    {
      legacyTitles: ['Quiz de fin de séance – Séance 3'],
      order: 3,
      type: 'QUIZ' as const,
      titleI18n: fr('Quiz de fin de séance – Bonus numérique'),
      objectiveI18n: fr(
        'Réviser les notions clés de la séance 3 : pressions des proches, méthode P-C-A, conséquences et réponses de soutien.',
      ),
      instructionI18n: fr(
        'Réponds aux cinq questions pour vérifier ta compréhension. Chaque réponse affiche une correction avec une courte explication.',
      ),
      durationMinutes: 5,
      mandatory: false,
      privateResponse: false,
      configuration: {
        bonus: true,
        nombreDeQuestions: 5,
        feedbackAutomatiqueDisponible: true,
      },
    },
  ];

  const existingActivities3 = await prisma.activity.findMany({
    where: { moduleId: module3.id },
  });
  const savedActivities3: Awaited<ReturnType<typeof prisma.activity.create>>[] =
    [];
  for (const activity of activitesSeance3) {
    const { legacyTitles, order, ...data } = activity;
    const existing = existingActivities3.find((candidate) =>
      legacyTitles.includes((candidate.titleI18n as { fr?: string }).fr ?? ''),
    );
    const saved = existing
      ? await prisma.activity.update({
          where: { id: existing.id },
          data: { ...data, order },
        })
      : await prisma.activity.create({
          data: { ...data, moduleId: module3.id, order },
        });
    savedActivities3.push(saved);
  }

  const quiz3 = savedActivities3[2];
  const quiz3Questions = [
    {
      statement:
        'Une personne peut-elle diffuser une norme de beauté sans s’en rendre compte ?',
      choices: [
        {
          text: 'Oui, un commentaire peut reprendre une norme sociale même avec de bonnes intentions.',
          correct: true,
        },
        {
          text: 'Non, les normes de beauté sont toujours diffusées volontairement.',
          correct: false,
        },
        {
          text: 'Non, seul un média professionnel peut diffuser une norme.',
          correct: false,
        },
      ],
    },
    {
      statement: 'Dans la méthode P-C-A, que signifie la lettre P ?',
      choices: [
        {
          text: 'Identifier le problème et la norme de beauté qui se cache derrière la situation.',
          correct: true,
        },
        { text: 'Accepter sans discuter la remarque reçue.', correct: false },
        { text: 'Choisir uniquement une réponse physique.', correct: false },
      ],
    },
    {
      statement:
        'Quelle conséquence un commentaire sur l’apparence peut-il avoir ?',
      choices: [
        {
          text: 'Il peut provoquer de la honte, de l’inquiétude ou le désir de changer son corps.',
          correct: true,
        },
        {
          text: 'Il améliore automatiquement la confiance en soi.',
          correct: false,
        },
        {
          text: 'Il permet toujours de savoir exactement ce qui est sain.',
          correct: false,
        },
      ],
    },
    {
      statement:
        'Quelle réponse pourrait aider une personne soumise à une pression liée à son apparence ?',
      choices: [
        {
          text: 'Nommer la pression, expliquer son ressenti et proposer une autre façon de voir la situation.',
          correct: true,
        },
        {
          text: 'Se moquer d’elle pour lui faire oublier la remarque.',
          correct: false,
        },
        {
          text: 'Lui dire qu’elle doit changer immédiatement son apparence.',
          correct: false,
        },
      ],
    },
    {
      statement: 'Quel est l’objectif d’un message de soutien ?',
      choices: [
        {
          text: 'Aider la personne à se sentir valorisée au-delà de son apparence.',
          correct: true,
        },
        {
          text: 'Comparer son apparence à celle d’une autre personne.',
          correct: false,
        },
        {
          text: 'Promettre qu’elle sera heureuse seulement si elle change.',
          correct: false,
        },
      ],
    },
  ];

  for (const [questionIndex, questionData] of quiz3Questions.entries()) {
    const order = questionIndex + 1;
    const question = await prisma.question.upsert({
      where: { activityId_order: { activityId: quiz3.id, order } },
      update: { type: 'QCM', statementI18n: fr(questionData.statement) },
      create: {
        activityId: quiz3.id,
        order,
        type: 'QCM',
        statementI18n: fr(questionData.statement),
      },
    });

    for (const [choiceIndex, choiceData] of questionData.choices.entries()) {
      const choiceOrder = choiceIndex + 1;
      await prisma.choice.upsert({
        where: {
          questionId_order: { questionId: question.id, order: choiceOrder },
        },
        update: { textI18n: fr(choiceData.text), correct: choiceData.correct },
        create: {
          questionId: question.id,
          order: choiceOrder,
          textI18n: fr(choiceData.text),
          correct: choiceData.correct,
        },
      });
    }
  }

  console.log('Seed terminé : FBM, séances 1, 2 et 3');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
