/**
 * 12 custom flat-illustrated tabletop character avatars for TUFA.
 * Crisp at every size (24px–48px), consistent across iOS, Android, Windows and macOS.
 */
(function () {
  const AVATAR_LIST = [
    {
      id: 'fox',
      label: 'Tilki',
      bg: '#3b2419',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <path d="M8 9L14 14H10L8 9Z" fill="#e57a3c"/>
        <path d="M28 9L22 14H26L28 9Z" fill="#e57a3c"/>
        <path d="M9 14C9 12 12 11 18 11C24 11 27 12 27 14L26 24C25.5 27 22 29 18 29C14 29 10.5 27 10 24L9 14Z" fill="#e57a3c"/>
        <path d="M11 21L18 29L25 21L21 23H15L11 21Z" fill="#f3ece0"/>
        <circle cx="14.2" cy="18.5" r="1.5" fill="#1b1814"/>
        <circle cx="21.8" cy="18.5" r="1.5" fill="#1b1814"/>
        <path d="M16.5 23.2L18 24.8L19.5 23.2H16.5Z" fill="#1b1814"/>
      </svg>`,
    },
    {
      id: 'cat',
      label: 'Kedi',
      bg: '#2c2620',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <path d="M9 10L15 14H10L9 10Z" fill="#d9a55b"/>
        <path d="M27 10L21 14H26L27 10Z" fill="#d9a55b"/>
        <rect x="9" y="13" width="18" height="15" rx="7.5" fill="#e4b872"/>
        <circle cx="14" cy="19.5" r="1.5" fill="#1b1814"/>
        <circle cx="22" cy="19.5" r="1.5" fill="#1b1814"/>
        <path d="M16.8 22.8C17.4 23.6 18.6 23.6 19.2 22.8" stroke="#1b1814" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M7 20.5H10.5M7 22.8H10.5M25.5 20.5H29M25.5 22.8H29" stroke="#8a7454" stroke-width="1.2" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'frog',
      label: 'Kurbağa',
      bg: '#1c2d22',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <circle cx="12.5" cy="13.5" r="4" fill="#63b87d"/>
        <circle cx="23.5" cy="13.5" r="4" fill="#63b87d"/>
        <circle cx="12.5" cy="13.5" r="2.2" fill="#f3ece0"/>
        <circle cx="23.5" cy="13.5" r="2.2" fill="#f3ece0"/>
        <circle cx="12.8" cy="13.5" r="1.1" fill="#1b1814"/>
        <circle cx="23.2" cy="13.5" r="1.1" fill="#1b1814"/>
        <rect x="8.5" y="15" width="19" height="13" rx="6.5" fill="#63b87d"/>
        <path d="M13 22.5C15 24.5 21 24.5 23 22.5" stroke="#1b1814" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'owl',
      label: 'Baykuş',
      bg: '#2c251d',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <path d="M10 11L14 13L11 16L10 11Z" fill="#b48a5a"/>
        <path d="M26 11L22 13L25 16L26 11Z" fill="#b48a5a"/>
        <rect x="9" y="12" width="18" height="17" rx="8.5" fill="#b48a5a"/>
        <circle cx="14" cy="19" r="3.6" fill="#f3ece0"/>
        <circle cx="22" cy="19" r="3.6" fill="#f3ece0"/>
        <circle cx="14" cy="19" r="1.6" fill="#1b1814"/>
        <circle cx="22" cy="19" r="1.6" fill="#1b1814"/>
        <path d="M16.5 22.5L18 25L19.5 22.5H16.5Z" fill="#e6a825"/>
      </svg>`,
    },
    {
      id: 'bear',
      label: 'Ayı',
      bg: '#30241e',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <circle cx="11" cy="12.5" r="3.5" fill="#9c6b49"/>
        <circle cx="25" cy="12.5" r="3.5" fill="#9c6b49"/>
        <circle cx="18" cy="20" r="9.5" fill="#9c6b49"/>
        <ellipse cx="18" cy="22.8" rx="4.5" ry="3.4" fill="#d9c2a3"/>
        <circle cx="14.3" cy="18" r="1.4" fill="#1b1814"/>
        <circle cx="21.7" cy="18" r="1.4" fill="#1b1814"/>
        <ellipse cx="18" cy="21.8" rx="1.7" ry="1.2" fill="#1b1814"/>
      </svg>`,
    },
    {
      id: 'ghost',
      label: 'Hayalet',
      bg: '#232630',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <path d="M10 18C10 12.5 13.6 9 18 9C22.4 9 26 12.5 26 18V27.5L23.3 25.3L20.7 27.5L18 25.3L15.3 27.5L12.7 25.3L10 27.5V18Z" fill="#e8e2d6"/>
        <circle cx="14.8" cy="17.5" r="1.6" fill="#1b1814"/>
        <circle cx="21.2" cy="17.5" r="1.6" fill="#1b1814"/>
        <ellipse cx="18" cy="21.5" rx="1.6" ry="2" fill="#1b1814"/>
      </svg>`,
    },
    {
      id: 'alien',
      label: 'Uzaylı',
      bg: '#1c2b2b',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <path d="M18 8V12" stroke="#6cc2b3" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="18" cy="8" r="2" fill="#e6a825"/>
        <path d="M10 17.5C10 13 13.5 11 18 11C22.5 11 26 13 26 17.5C26 23 22 28 18 28C14 28 10 23 10 17.5Z" fill="#6cc2b3"/>
        <ellipse cx="14.3" cy="18.2" rx="2.3" ry="3" transform="rotate(-14 14.3 18.2)" fill="#1b1814"/>
        <ellipse cx="21.7" cy="18.2" rx="2.3" ry="3" transform="rotate(14 21.7 18.2)" fill="#1b1814"/>
        <path d="M15.8 23.5H20.2" stroke="#1b1814" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'bot',
      label: 'Robot',
      bg: '#232832',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <path d="M18 8V12" stroke="#9aa8ba" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="18" cy="8" r="1.8" fill="#d97257"/>
        <rect x="9" y="12" width="18" height="15" rx="4" fill="#9aa8ba"/>
        <rect x="12" y="16" width="12" height="5" rx="2.5" fill="#1b1814"/>
        <circle cx="15.2" cy="18.5" r="1.4" fill="#e6a825"/>
        <circle cx="20.8" cy="18.5" r="1.4" fill="#e6a825"/>
        <path d="M14.5 24H21.5" stroke="#1b1814" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'detective',
      label: 'Dedektif',
      bg: '#2c261f',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="21.5" r="7.5" fill="#e8cfa8"/>
        <path d="M8 16H28" stroke="#6c5844" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M11.5 15.5L13.5 9.5H22.5L24.5 15.5H11.5Z" fill="#6c5844"/>
        <rect x="12.5" y="13" width="11" height="2" fill="#e6a825"/>
        <circle cx="15" cy="20.5" r="1.4" fill="#1b1814"/>
        <circle cx="21" cy="20.5" r="1.4" fill="#1b1814"/>
        <path d="M14.5 24.5C16.2 23.2 19.8 23.2 21.5 24.5" stroke="#4a3829" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'shades',
      label: 'Havalı',
      bg: '#342718',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18.5" r="9.5" fill="#e6a825"/>
        <rect x="10.5" y="15" width="6.5" height="4.5" rx="1.5" fill="#1b1814"/>
        <rect x="19" y="15" width="6.5" height="4.5" rx="1.5" fill="#1b1814"/>
        <path d="M17 16.8H19" stroke="#1b1814" stroke-width="1.6"/>
        <path d="M14.5 23C16.5 24.6 19.8 24.5 21.5 22.8" stroke="#1b1814" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'cactus',
      label: 'Kaktüs',
      bg: '#1f2d21',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <rect x="13.5" y="10" width="9" height="17" rx="4.5" fill="#5aa86e"/>
        <path d="M13.5 19H11C9.8 19 9 18 9 16.8V14.5" stroke="#5aa86e" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M22.5 17.5H25C26.2 17.5 27 16.5 27 15.3V13.5" stroke="#5aa86e" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="18" cy="9.5" r="2.2" fill="#d97257"/>
        <circle cx="16.2" cy="16.5" r="1.2" fill="#1b1814"/>
        <circle cx="19.8" cy="16.5" r="1.2" fill="#1b1814"/>
        <path d="M16.6 20C17.4 20.8 18.6 20.8 19.4 20" stroke="#1b1814" stroke-width="1.3" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'octopus',
      label: 'Ahtapot',
      bg: '#342029',
      svg: `<svg viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="16.5" r="8" fill="#d46c7a"/>
        <path d="M11 23C11 26 9.5 27.5 9.5 27.5M15.5 23.5V28M20.5 23.5V28M25 23C25 26 26.5 27.5 26.5 27.5" stroke="#d46c7a" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="15" cy="16.5" r="1.5" fill="#1b1814"/>
        <circle cx="21" cy="16.5" r="1.5" fill="#1b1814"/>
        <path d="M16.2 20C17.2 21 18.8 21 19.8 20" stroke="#1b1814" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
    },
  ];

  const AVATAR_MAP = new Map(AVATAR_LIST.map((a) => [a.id, a]));

  window.TufaAvatars = {
    list: AVATAR_LIST,
    has(id) {
      return AVATAR_MAP.has(id);
    },
    get(id) {
      return AVATAR_MAP.get(id) || AVATAR_LIST[0];
    },
    render(id, size = 'md') {
      const av = this.get(id);
      return `<span class="avatar-badge avatar-${size}" style="background-color: ${av.bg}" title="${av.label}" aria-hidden="true">${av.svg}</span>`;
    },
  };
})();
