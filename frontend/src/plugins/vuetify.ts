import 'vuetify/styles';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { aliases, mdi } from 'vuetify/iconsets/mdi';
import '@mdi/font/css/materialdesignicons.css';

export default createVuetify({
  components,
  directives,
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: {
      mdi,
    },
  },
  theme: {
    defaultTheme: 'slateDark',
    themes: {
      slateDark: {
        dark: true,
        colors: {
          primary: '#6366f1',      // Standard Indigo accent
          secondary: '#475569',    // Standard Slate
          background: '#0f172a',   // Standard Slate body background
          surface: '#1e293b',      // Solid Slate card background
          'surface-variant': '#334155',
          error: '#ef4444',
          info: '#3b82f6',
          success: '#10b981',
          warning: '#f59e0b',
        },
      },
    },
  },
});
