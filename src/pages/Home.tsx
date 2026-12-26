
import { useState } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import './Home.css';

const Home: React.FC = () => {
  const [message, setMessage] = useState(
    'Waiting for a compatible client integration.'
  );

  const [lastCheck, setLastCheck] = useState('Not checked yet');

  const checkStatus = () => {
    setLastCheck(new Date().toLocaleTimeString());
    setMessage(
      'No SA-MP server API is connected yet. Status cannot be verified.'
    );
  };

  return (
    <IonPage>
      <IonContent fullscreen>
        <main className="dylix">

          <header className="dylix-header">
            <div className="brand">
              <div className="brand-symbol">D</div>
              <div>
                <h1>DYLIX</h1>
                <span>GAMING COMPANION</span>
              </div>
            </div>

            <div className="header-status">
              <span className="status-dot"></span>
              OFFLINE
            </div>
          </header>

          <section className="welcome">
            <p className="eyebrow">WELCOME TO YOUR CONTROL CENTER</p>
            <h2>Take control.<br />
              <span>Stay protected.</span>
            </h2>
            <p className="welcome-description">
              Your SA-MP and open.mp companion.
            </p>
          </section>

          <section className="connection-card">
            <div className="section-heading">
              <div>
                <span className="eyebrow">CONNECTION</span>
                <h3>Client status</h3>
              </div>
              <span className="offline-pill">NOT CONNECTED</span>
            </div>

            <div className="client-options">
              <div className="client-option">
                <span className="client-icon">S</span>
                <div>
                  <strong>SA-MP</strong>
                  <small>Client not detected</small>
                </div>
                <span className="status-dot"></span>
              </div>

              <div className="client-option">
                <span className="client-icon blue">O</span>
                <div>
                  <strong>open.mp</strong>
                  <small>Client not detected</small>
                </div>
                <span className="status-dot"></span>
              </div>
            </div>

            <button
              className="primary-button"
              onClick={checkStatus}
            >
              CHECK CONNECTION
            </button>
          </section>

          <section className="feature-grid">

            <article className="feature-card">
              <div className="feature-icon purple">◎</div>
              <span className="eyebrow">PLAYER STATUS</span>
              <h3>Auto Aim</h3>
              <p>Not verified</p>
              <span className="feature-label">API NOT CONNECTED</span>
            </article>

            <article className="feature-card">
              <div className="feature-icon blue">◇</div>
              <span className="eyebrow">SECURITY</span>
              <h3>Protection</h3>
              <p>Not configured</p>
              <span className="feature-label">CHECKS UNAVAILABLE</span>
            </article>

          </section>

          <section className="activity-card">
            <span className="eyebrow">SYSTEM ACTIVITY</span>
            <h3>Connection monitor</h3>

            <div className="activity-line">
              <span className="activity-indicator"></span>
              <p>{message}</p>
            </div>

            <div className="last-check">
              Last check: {lastCheck}
            </div>
          </section>

          <footer className="dylix-footer">
            <div className="footer-logo">DYLIX</div>
            <p>BUILT FOR THE NEXT GENERATION</p>
            <span>Version 1.0.0 · Development build</span>
          </footer>

        </main>
      </IonContent>
    </IonPage>
  );
};

export default Home;
