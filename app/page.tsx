import Link from 'next/link';

export default function Home(): JSX.Element {
  return (
    <div className="home">
      <section className="hero">
        <h2>Welcome to testDaemon</h2>
        <p>
          A production-ready Next.js application demonstrating Clean Architecture
          principles with TypeScript.
        </p>
      </section>

      <section className="features">
        <h3>Features</h3>
        <ul>
          <li>✅ Clean Architecture with strict layer separation</li>
          <li>✅ Domain-driven design with entities and value objects</li>
          <li>✅ Use case-driven application layer</li>
          <li>✅ Dependency injection and inversion of control</li>
          <li>✅ Type-safe with TypeScript</li>
          <li>✅ RESTful API with Next.js App Router</li>
        </ul>
      </section>

      <section className="quick-start">
        <h3>Quick Start</h3>
        <div className="card-grid">
          <div className="card">
            <h4>API Endpoints</h4>
            <p>Test the RESTful API:</p>
            <ul>
              <li>GET /api/tasks - List all tasks</li>
              <li>POST /api/tasks - Create a task</li>
              <li>GET /api/tasks/[id] - Get a task</li>
              <li>PUT /api/tasks/[id] - Update a task</li>
              <li>DELETE /api/tasks/[id] - Delete a task</li>
            </ul>
          </div>

          <div className="card">
            <h4>Architecture Layers</h4>
            <ul>
              <li><strong>Domain</strong> - Business logic core</li>
              <li><strong>Application</strong> - Use cases</li>
              <li><strong>Infrastructure</strong> - External integrations</li>
              <li><strong>Interfaces</strong> - Entry points</li>
            </ul>
          </div>

          <div className="card">
            <h4>Example: Create a Task</h4>
            <pre className="code-block">
{`curl -X POST http://localhost:3000/api/tasks \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "My First Task",
    "description": "Test the API"
  }'`}
            </pre>
          </div>
        </div>
      </section>

      <section className="documentation">
        <h3>Documentation</h3>
        <div className="links">
          <Link href="/api/tasks" className="button">
            View Tasks API
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="button secondary"
          >
            View on GitHub
          </a>
        </div>
      </section>
    </div>
  );
}
