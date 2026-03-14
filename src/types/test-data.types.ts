
/** Credentials for authentication */
export interface UserCredentials {
  username: string;
  password: string;
}

/** User data for tests */
export interface UserData {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: 'admin' | 'user' | 'viewer';
}

/** Generic API response wrapper */
export interface ApiResponse<T = unknown> {
  status: number;
  statusText: string;
  data: T;
  headers: Record<string, string>;
}

/** Test context metadata — passed through fixtures */
export interface TestMeta {
  testName: string;
  tags: string[];
  startTime: number;
}