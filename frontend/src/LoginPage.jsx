import { useState } from 'react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) return setMessage(data.error);
      sessionStorage.setItem('token', data.token);
      window.location.assign(data.role === 'admin' ? '/admin' : '/#teacher');
      setMessage(`Welcome, ${data.name} (${data.role})`);
    } catch {
      setMessage('Cannot reach the server');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Teacher / Admin Login</h2>
      <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit">Log in</button>
      <p>{message}</p>
    </form>
  );
}