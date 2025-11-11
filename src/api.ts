import { Platform } from 'react-native';
import type { User, BankAccount } from './types';

// Use port 5001 since 5000 is occupied on the host
const baseURL = Platform.OS === 'android' ? 'https://bank-management-server-dx7q.onrender.com' : 'https://bank-management-server-dx7q.onrender.com';

async function http<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${baseURL}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (json && (json.message || json.error)) || 'Request failed';
    throw new Error(message);
  }
  return json as T;
}

export async function register(username: string, email: string, password: string): Promise<{ token: string; user: User }> {
  return http('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) });
}

export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  return http('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function me(token: string): Promise<{ user: User }> {
  return http('/api/auth/me', { method: 'GET' }, token);
}

export async function listAccounts(token: string): Promise<{ accounts: any[] }> {
  return http('/api/accounts', { method: 'GET' }, token);
}

export async function createAccount(token: string, data: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<{ account: any }> {
  return http('/api/accounts', { method: 'POST', body: JSON.stringify(data) }, token);
}

export async function updateAccount(token: string, id: string, data: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<{ account: any }> {
  return http(`/api/accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token);
}

export async function deleteAccount(token: string, id: string): Promise<{ success: boolean }> {
  return http(`/api/accounts/${id}`, { method: 'DELETE' }, token);
}

export function mapAccount(raw: any): BankAccount {
  return {
    id: raw._id ?? raw.id,
    ifscCode: raw.ifscCode,
    branchName: raw.branchName,
    bankName: raw.bankName,
    accountNumber: String(raw.accountNumber),
    accountHolderName: raw.accountHolderName,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}