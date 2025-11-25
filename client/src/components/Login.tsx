import { FormEvent, ChangeEvent, useState } from 'react';
import axios from 'axios';
import './Login.css';
import type { User } from '../types';

const API_URL = 'http://localhost:5000/api';

interface LoginProps {
  onLogin: (user: User) => void;
}

interface FormData {
  username: string;
  email: string;
  password: string;
}

function Login({ onLogin }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const response = await axios.post<{ user: User }>(`${API_URL}${endpoint}`, formData);
      onLogin(response.data.user);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'An error occurred');
      } else {
        setError('An error occurred');
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>ChatClone</h1>
        <p className="subtitle">Team communication made simple</p>

        <form onSubmit={handleSubmit} className="login-form">
          {isRegister && (
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="submit-button">
            {isRegister ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <p className="toggle-form">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <button onClick={() => setIsRegister(false)} className="link-button" type="button">
                Sign In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <button onClick={() => setIsRegister(true)} className="link-button" type="button">
                Sign Up
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default Login;

