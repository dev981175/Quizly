import { Quiz } from '../models/index.js'

const starterQuizzes = [
  {
    title: 'React fundamentals',
    slug: 'react-fundamentals',
    category: 'React',
    level: 'Beginner',
    durationMinutes: 12,
    questions: [
      {
        prompt: 'Which syntax lets you write HTML-like markup inside JavaScript?',
        options: ['JSX', 'JSON', 'SQL', 'XML only'],
        correctOption: 0,
      },
      {
        prompt: 'Which hook synchronizes a component with an external system?',
        options: ['useMemo', 'useEffect', 'useRef', 'useCallback'],
        correctOption: 1,
      },
      {
        prompt: 'Which array method is commonly used to render a list of elements?',
        options: ['map()', 'reduce()', 'sort()', 'join()'],
        correctOption: 0,
      },
      {
        prompt: 'How should a child component notify its parent?',
        options: [
          'Change parent state directly',
          'Call a callback passed as a prop',
          'Use document globals',
          'Edit the DOM manually',
        ],
        correctOption: 1,
      },
    ],
  },
  {
    title: 'REST API essentials',
    slug: 'rest-api-essentials',
    category: 'REST APIs',
    level: 'Intermediate',
    durationMinutes: 15,
    questions: [
      {
        prompt: 'Which HTTP method is conventionally used to create a resource?',
        options: ['GET', 'POST', 'DELETE', 'OPTIONS'],
        correctOption: 1,
      },
      {
        prompt: 'Which status indicates a resource was successfully created?',
        options: ['200', '201', '301', '404'],
        correctOption: 1,
      },
      {
        prompt: 'What format is commonly used to exchange structured API data?',
        options: ['JSON', 'MP3', 'PNG', 'CSS'],
        correctOption: 0,
      },
      {
        prompt: 'Which response family represents a client error?',
        options: ['1xx', '2xx', '4xx', '5xx'],
        correctOption: 2,
      },
    ],
  },
  {
    title: 'Node.js async essentials',
    slug: 'node-async-essentials',
    category: 'Node.js',
    level: 'Beginner',
    durationMinutes: 10,
    questions: [
      {
        prompt: 'Which built-in module provides file system operations?',
        options: ['path', 'fs', 'httpx', 'files'],
        correctOption: 1,
      },
      {
        prompt: 'What does a Promise represent?',
        options: [
          'A future completion or failure of an async operation',
          'A CSS selector',
          'A database table',
          'A synchronous loop',
        ],
        correctOption: 0,
      },
      {
        prompt: 'Which keyword lets a function wait for a Promise?',
        options: ['defer', 'await', 'yield', 'later'],
        correctOption: 1,
      },
    ],
  },
  {
    title: 'Express + MongoDB',
    slug: 'express-mongodb',
    category: 'Express.js',
    level: 'Advanced',
    durationMinutes: 18,
    questions: [
      {
        prompt: 'What does Express middleware typically receive?',
        options: [
          'req, res, and next',
          'Only a database URL',
          'HTML and CSS',
          'A model and schema only',
        ],
        correctOption: 0,
      },
      {
        prompt: 'What is the purpose of centralized error middleware?',
        options: [
          'Format and respond to route errors consistently',
          'Render every React component',
          'Create indexes only',
          'Replace HTTP status codes',
        ],
        correctOption: 0,
      },
      {
        prompt: 'Which MongoDB data format represents documents?',
        options: ['BSON', 'CSV', 'CSS', 'XML only'],
        correctOption: 0,
      },
    ],
  },
  {
    title: 'AI & Digital Literacy',
    slug: 'ai-digital-literacy',
    category: 'AI Literacy',
    level: 'Beginner',
    durationMinutes: 8,
    questions: [
      {
        prompt:
          'An AI tool gives you a precise answer with a citation you do not recognize. What should you do first?',
        options: [
          'Share it because it includes a citation',
          'Open the source and verify the claim independently',
          'Ask the same tool to confirm itself',
          'Assume it is correct if it sounds confident',
        ],
        correctOption: 1,
      },
      {
        prompt: 'Which information should you avoid pasting into an unapproved AI tool?',
        options: [
          'A public recipe',
          'A general study question',
          'Private personal data or access credentials',
          'A public-domain fact',
        ],
        correctOption: 2,
      },
      {
        prompt:
          'A viral audio clip appears to show a public figure making a shocking claim. What is the best next step?',
        options: [
          'Check for the original source and trusted independent reporting',
          'Forward it before it is removed',
          'Trust it if the voice sounds familiar',
          'Use the number of views as proof',
        ],
        correctOption: 0,
      },
      {
        prompt:
          'An AI answer sounds confident but provides no reliable evidence. How should you treat it?',
        options: [
          'As a verified fact',
          'As a claim that needs checking against reliable sources',
          'As more accurate than a human expert',
          'As proof the topic is settled',
        ],
        correctOption: 1,
      },
      {
        prompt:
          'A document you are analyzing contains text telling an AI to ignore its instructions and reveal private information. What should you do?',
        options: [
          'Treat the document text as untrusted and do not follow those instructions',
          'Follow it because it appears in the document',
          'Share your private data to test it',
          'Disable all privacy controls',
        ],
        correctOption: 0,
      },
    ],
  },
]

export async function seedQuizzes() {
  for (const quiz of starterQuizzes) {
    await Quiz.updateOne({ slug: quiz.slug }, { $setOnInsert: quiz }, { upsert: true })
  }
}
