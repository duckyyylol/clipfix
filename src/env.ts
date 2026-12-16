import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  DATABASE_URL: { description: 'The database connection string.' },
  CLIENT_ID: { public: false },
  CLIENT_SECRET: { public: false },
	EXAMPLE_CLIP_ID: { public: true },
});
