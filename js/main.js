// FIREBASE CONFIG
    const firebaseConfig = {
        apiKey: "AIzaSyAGpNLpjiY2KZFRUQdTiButZ5IXXUp4Svg",
        authDomain: "commonkind-app.firebaseapp.com",
        databaseURL: "https://commonkind-app-default-rtdb.firebaseio.com",
        projectId: "commonkind-app",
        storageBucket: "commonkind-app.firebasestorage.app",
        messagingSenderId: "1094774218911",
        appId: "1:1094774218911:web:d745b1db3926580cc6c2aa",
        measurementId: "G-2EQBNS4WD3"
    };

    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);
    const db = firebase.database();

    // helpers
    function formatCurrency(num) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(num || 0);
    }

    function timeAgo(timestamp) {
      if (!timestamp) return '';
      const seconds = Math.floor((Date.now() - timestamp) / 1000);
      if (seconds < 60) return 'just now';
      if (seconds < 3600) return Math.floor(seconds / 60) + ' min ago';
      if (seconds < 86400) return Math.floor(seconds / 3600) + ' hr ago';
      return Math.floor(seconds / 86400) + ' days ago';
    }

    function getInitials(name) {
      if (!name || name === 'Anonymous') return '♡';
      return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }

    // render stats
    function renderStats(data) {
      const container = document.getElementById('stats-container');
      if (!data) {
        container.innerHTML = '<div class="empty">No stats available</div>';
        return;
      }

      // lots of SVGs
      container.innerHTML = `
        <div class="stat">
          <div class="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div class="stat-number">${(data.livesTouched || 0).toLocaleString()}+</div>
          <div class="stat-label">Lives touched</div>
        </div>
        <div class="stat">
          <div class="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M7 20h10"/>
              <path d="M12 20V10"/>
              <path d="M12 14c-4.42 0-8-3.58-8-8 4.42 0 8 3.58 8 8Z"/>
              <path d="M12 10c0-4.42 3.58-8 8-8 0 4.42-3.58 8-8 8Z"/>
            </svg>
          </div>
          <div class="stat-number">${data.projectsFunded || 0}</div>
          <div class="stat-label">Projects funded</div>
        </div>
        <div class="stat">
          <div class="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9"/>
              <path d="M3 12h18"/>
              <path d="M12 3a14.5 14.5 0 0 1 0 18"/>
              <path d="M12 3a14.5 14.5 0 0 0 0 18"/>
            </svg>
          </div>
          <div class="stat-number">${data.countriesReached || 0}</div>
          <div class="stat-label">Countries reached</div>
        </div>
      `;
    }

    // render causes
    function renderCauses(causes) {
      const container = document.getElementById('causes-container');
      
      if (!causes || Object.keys(causes).length === 0) {
        container.innerHTML = '<div class="empty">No active causes right now.</div>';
        return;
      }

      // Convert object → array and sort by raised amount (highest first)
      const list = Object.entries(causes).map(([id, c]) => ({ id, ...c }));
      list.sort((a, b) => (b.raised || 0) - (a.raised || 0));

      container.innerHTML = list.map(cause => {
        const raised = cause.raised || 0;
        const goal = cause.goal || 1;
        const percent = Math.min(100, Math.round((raised / goal) * 100));

        return `
          <article class="cause-card" data-id="${cause.id}">
            <div class="cause-image">
              <span class="cause-tag">${cause.tag || 'Cause'}</span>
            </div>
            <div class="cause-body">
              <h3>${cause.title || 'Untitled Cause'}</h3>
              <p>${cause.description || ''}</p>
              <div class="progress-info">
                <span><strong>${formatCurrency(raised)}</strong> raised</span>
                <span>of ${formatCurrency(goal)}</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${percent}%"></div>
              </div>
              <button class="btn-support">
                Support this cause <span>↗</span>
              </button>
            </div>
          </article>
        `;
      }).join('');
    }

    // render supporters
    function renderSupporters(supporters) {
      const container = document.getElementById('supporters-container');

      if (!supporters || Object.keys(supporters).length === 0) {
        container.innerHTML = '<div class="empty">Be the first to support!</div>';
        return;
      }

      // Convert to array, sort by most recent
      const list = Object.entries(supporters).map(([id, s]) => ({ id, ...s }));
      list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

      // Limit to latest 8 for the list
      const recent = list.slice(0, 8);

      const avatarColors = ['#f0d9d4', '#d4e8d9', '#f0e8c9', '#d4e0f0', '#e8d4f0', '#d4f0e8'];

      container.innerHTML = recent.map((s, i) => `
        <div class="supporter">
          <div class="supporter-avatar" style="background:${avatarColors[i % avatarColors.length]}">
            ${getInitials(s.name)}
          </div>
          <div class="supporter-info">
            <div class="supporter-name">${s.name || 'Anonymous'}</div>
            <div class="supporter-cause">${s.cause || ''}</div>
          </div>
          <div class="supporter-meta">
            <div class="supporter-amount">${formatCurrency(s.amount)}</div>
            <div class="supporter-time">${timeAgo(s.timestamp)}</div>
          </div>
        </div>
      `).join('');
    }

    // LIVE LISTENERS 
    // Stats
    db.ref('stats').on('value', snapshot => {
      renderStats(snapshot.val());
    });

    // Causes (handles any number of causes)
    db.ref('causes').on('value', snapshot => {
      renderCauses(snapshot.val());
    });

    // Supporters (handles any number + real-time updates)
    db.ref('supporters').on('value', snapshot => {
      renderSupporters(snapshot.val());
    });