import { AppTokenAuthProvider } from '@twurple/auth';
import { CLIENT_ID, CLIENT_SECRET } from "$app/env/private";


export const handle = async ({ event, resolve }) => {

  if (!event.locals.access_token) {
    const authProvider = new AppTokenAuthProvider(CLIENT_ID, CLIENT_SECRET);

    const token = await authProvider.getAppAccessToken(true);
    if (token.accessToken) {
      event.locals.access_token = token.accessToken;
    }
  }

  return resolve(event);
}
