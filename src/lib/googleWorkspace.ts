import { signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { auth } from './firebase';

// Google Workspace Scopes
export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.readonly',
];

let cachedAccessToken: string | null = null;
let cachedUser: User | null = null;

export function getCachedAccessToken(): string | null {
  return cachedAccessToken;
}

export function getCachedUser(): User | null {
  return cachedUser;
}

export async function signInWithGoogleWorkspace(): Promise<{ user: User; accessToken: string }> {
  const provider = new GoogleAuthProvider();
  WORKSPACE_SCOPES.forEach((scope) => provider.addScope(scope));

  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan Access Token dari Google Sign-In.');
    }

    cachedAccessToken = credential.accessToken;
    cachedUser = result.user;
    return { user: result.user, accessToken: credential.accessToken };
  } catch (error: any) {
    console.error('Google Workspace Sign In Error:', error);
    throw error;
  }
}

export async function signOutGoogleWorkspace(): Promise<void> {
  await signOut(auth);
  cachedAccessToken = null;
  cachedUser = null;
}

// ----------------------------------------------------
// GOOGLE SHEETS API HELPERS
// ----------------------------------------------------

export interface CreateSheetResponse {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

export async function createGoogleSheet(
  title: string,
  headers: string[],
  rows: string[][],
  token: string
): Promise<CreateSheetResponse> {
  // 1. Create a new spreadsheet
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title || 'SatSetify Export - Data',
      },
      sheets: [
        {
          properties: {
            title: 'Sheet1',
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const errData = await createRes.json();
    throw new Error(errData.error?.message || 'Gagal membuat Google Sheet baru.');
  }

  const sheetData = await createRes.json();
  const spreadsheetId = sheetData.spreadsheetId;
  const spreadsheetUrl = sheetData.spreadsheetUrl;

  // 2. Populate data (headers + rows)
  const values = [headers, ...rows];
  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: 'Sheet1!A1',
        majorDimension: 'ROWS',
        values: values,
      }),
    }
  );

  if (!updateRes.ok) {
    const errData = await updateRes.json();
    throw new Error(errData.error?.message || 'Gagal memasukkan data ke Google Sheet.');
  }

  return { spreadsheetId, spreadsheetUrl };
}

export async function appendToGoogleSheet(
  spreadsheetId: string,
  rows: string[][],
  token: string
): Promise<void> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        majorDimension: 'ROWS',
        values: rows,
      }),
    }
  );

  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error?.message || 'Gagal menambahkan baris ke Google Sheet.');
  }
}

export async function getGoogleSheetValues(
  spreadsheetId: string,
  range: string,
  token: string
): Promise<string[][]> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error?.message || 'Gagal membaca data Google Sheet.');
  }

  const data = await res.json();
  return data.values || [];
}

// ----------------------------------------------------
// GMAIL API HELPERS
// ----------------------------------------------------

export interface SendEmailPayload {
  to: string;
  subject: string;
  bodyText: string;
}

/**
 * Builds RFC 2822 formatted string and encodes it into base64url format for Gmail API
 */
function buildRfc2822Email(to: string, subject: string, bodyText: string): string {
  const emailLines = [
    `To: ${to}`,
    'Content-Type: text/plain; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${subject}`,
    '',
    bodyText,
  ];

  const emailRaw = emailLines.join('\r\n');

  // Convert string to base64url encoding without padding
  const base64Encoded = btoa(unescape(encodeURIComponent(emailRaw)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return base64Encoded;
}

export async function sendGmailEmail(
  to: string,
  subject: string,
  bodyText: string,
  token: string
): Promise<any> {
  const raw = buildRfc2822Email(to, subject, bodyText);

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error?.message || 'Gagal mengirim email via Gmail API.');
  }

  return await res.json();
}

export async function listGmailMessages(token: string, maxResults = 5): Promise<any[]> {
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error?.message || 'Gagal membaca daftar email dari Gmail.');
  }

  const data = await res.json();
  return data.messages || [];
}
