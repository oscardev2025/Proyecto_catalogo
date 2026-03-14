const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const getToken = () => localStorage.getItem('access_token');

interface RequestOptions extends RequestInit {
  auth?: boolean; // If true, adds Authorization header (default: true)
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  };

  // Skip Content-Type for FormData (browser will set it with boundary)
  if (fetchOptions.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  if (auth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('access_token');
      // Redirect to login if user is unauthorized
      window.location.href = '/login';
    }
    const error = await res.json().catch(() => ({ detail: 'Error desconocido' }));
    throw new Error(error.detail || `Error ${res.status}`);
  }

  if (res.status === 204) {
    return null as T;
  }
  
  return res.json();
}

export const api = {
  get: <T>(endpoint: string, auth = true) => 
    request<T>(endpoint, { method: 'GET', auth }),

  post: <T>(endpoint: string, body: unknown, auth = true) => 
    request<T>(endpoint, { 
      method: 'POST', 
      body: JSON.stringify(body), 
      auth 
    }),

  patch: <T>(endpoint: string, body: unknown, auth = true) => 
    request<T>(endpoint, { 
      method: 'PATCH', 
      body: JSON.stringify(body), 
      auth 
    }),

  delete: <T>(endpoint: string, auth = true) => 
    request<T>(endpoint, { method: 'DELETE', auth }),

  postForm: <T>(endpoint: string, formData: FormData, auth = true) => 
    request<T>(endpoint, { 
      method: 'POST', 
      body: formData,
      auth
    }),
};
