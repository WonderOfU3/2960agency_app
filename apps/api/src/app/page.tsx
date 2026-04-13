export default function Home() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>2960 Agency API</h1>
      <p>API is running.</p>
      <ul>
        <li>
          <a href="/api/health">Health check</a>
        </li>
      </ul>
    </div>
  );
}
