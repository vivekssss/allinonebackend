export default function Home() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui', background: '#0A0E27', color: '#fff', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚀 ClosingAll API Server</h1>
      <p style={{ color: '#8B8FA3', marginBottom: '1.5rem' }}>Backend is running. All endpoints active.</p>

      <h3 style={{ color: '#6C5CE7', marginBottom: '0.5rem' }}>🔐 Authentication</h3>
      <ul style={{ lineHeight: '2', marginBottom: '1rem' }}>
        <li><code>POST /api/auth/register</code> — Register a new user</li>
        <li><code>POST /api/auth/login</code> — Login with JWT</li>
        <li><code>POST /api/auth/logout</code> — Logout (invalidate session)</li>
      </ul>

      <h3 style={{ color: '#00D2FF', marginBottom: '0.5rem' }}>📱 Apps Management</h3>
      <ul style={{ lineHeight: '2', marginBottom: '1rem' }}>
        <li><code>GET /api/apps</code> — Get all apps with CPU/RAM/danger details</li>
        <li><code>POST /api/apps</code> — Sync device app list</li>
        <li><code>PUT /api/apps</code> — Kill a specific app process</li>
      </ul>

      <h3 style={{ color: '#FF6B6B', marginBottom: '0.5rem' }}>⚡ Optimization</h3>
      <ul style={{ lineHeight: '2', marginBottom: '1rem' }}>
        <li><code>POST /api/optimization</code> — Run optimization with detailed results</li>
        <li><code>GET /api/optimization</code> — Get optimization history + lifetime stats</li>
      </ul>

      <h3 style={{ color: '#00E676', marginBottom: '0.5rem' }}>📊 Snapshots & Stats</h3>
      <ul style={{ lineHeight: '2', marginBottom: '1rem' }}>
        <li><code>POST /api/snapshots</code> — Capture detailed CPU/RAM/Battery snapshot</li>
        <li><code>GET /api/snapshots</code> — Get snapshot history with comparisons</li>
        <li><code>GET|POST /api/device-stats</code> — Legacy device stats</li>
      </ul>

      <h3 style={{ color: '#FFD93D', marginBottom: '0.5rem' }}>📷 Photos</h3>
      <ul style={{ lineHeight: '2', marginBottom: '1rem' }}>
        <li><code>POST /api/photos</code> — Save photo metadata</li>
        <li><code>GET /api/photos</code> — Get photo gallery</li>
        <li><code>PUT /api/photos</code> — Toggle favorite, update tags</li>
        <li><code>DELETE /api/photos</code> — Delete photo</li>
      </ul>

      <h3 style={{ color: '#A29BFE', marginBottom: '0.5rem' }}>🎵 Media & Preferences</h3>
      <ul style={{ lineHeight: '2', marginBottom: '1rem' }}>
        <li><code>GET|POST|PUT /api/media-metadata</code> — Media library</li>
        <li><code>GET|POST /api/boost-history</code> — Boost history</li>
        <li><code>GET|PUT /api/user-preferences</code> — User settings</li>
      </ul>
    </main>
  );
}
