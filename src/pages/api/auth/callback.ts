process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
import { NextApiRequest, NextApiResponse } from 'next';
import {
  AccessToken,
  API_ENDPOINT,
  CLIENT_ID,
  CLIENT_SECRET,
  setServerSession,
} from '@/utils/auth/server';
import { i18n } from 'next.config';
import { z } from 'zod';
import { getAbsoluteUrl } from '@/utils/get-absolute-url';

async function exchangeToken(code: string): Promise<AccessToken> {
  const data = {
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    grant_type: 'authorization_code',
    code: code,
    redirect_uri: `${getAbsoluteUrl()}/api/auth/callback`,
  };

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
  };

  // 1. كنديروا الطلب أولاً
  const response = await fetch('https://discord.com/api/oauth2/token', {
    headers,
    method: 'POST',
    body: new URLSearchParams(data),
  });

  // 2. كنشوفوا واش الطلب نجح
  if (response.ok) {
    return (await response.json()) as AccessToken;
  } else {
    // 3. إلى فشل، كنطبعوا السبب الحقيقي فـ الـ Terminal
    const errorBody = await response.json();
    console.error("❌ Discord API Error Details:", errorBody);
    throw new Error(`Failed to exchange token: ${JSON.stringify(errorBody)}`);
  }
}

const querySchema = z.object({
  code: z.string(),
  state: z
    .string()
    .optional()
    .transform((v) => {
      if (i18n == null || v == null) return undefined;
      return i18n.locales.find((locale) => locale === v);
    }),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const query = querySchema.safeParse(req.query);

  if (!query.success) {
    return res.status(400).json('Invalid query param');
  }

  try {
    const { code, state } = query.data;
    const token = await exchangeToken(code);

    setServerSession(req, res, token);
    res.redirect(state ? `/${state}/user/home` : `/user/home`);
  } catch (error) {
    console.error("Auth Handler Error:", error);
    res.status(500).send("Authentication failed. Check server logs.");
  }
}