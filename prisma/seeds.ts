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
  console.log('Seed terminé : FBM, séance 1 et quiz de révision');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
