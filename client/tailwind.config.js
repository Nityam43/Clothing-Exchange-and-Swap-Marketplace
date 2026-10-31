/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#08080d',
        foreground: '#e8e8ec',
        surface: {
          DEFAULT: '#111118',
          2: '#18181f',
          3: '#1e1e26',
          4: '#26262f',
        },
        primary: {
          50: '#f7ffe0',
          100: '#eeffa3',
          200: '#e2ff66',
          300: '#d4ff33',
          400: '#c8ff00', // Neon Lime — main accent
          500: '#b8e600',
          600: '#99bf00',
          700: '#739900',
          800: '#4d6600',
          900: '#2a3800',
        },
        secondary: {
          DEFAULT: '#a0a0b0',
          foreground: '#08080d',
        },
        accent: {
          DEFAULT: '#c8ff00',
          foreground: '#08080d',
        },
        destructive: {
          DEFAULT: '#ff3b5c',
          foreground: '#ffffff',
        },
        muted: {
          DEFAULT: '#1e1e26',
          foreground: '#6e6e80',
        },
        card: {
          DEFAULT: '#111118',
          foreground: '#e8e8ec',
        },
        border: '#2a2a35',
        input: '#2a2a35',
        ring: '#c8ff00',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"SF Mono"', 'Consolas', 'monospace'],
      },
      borderRadius: {
        lg: '0.75rem',
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'soft': '0 4px 24px -4px rgba(0, 0, 0, 0.3)',
        'float': '0 10px 40px -10px rgba(0, 0, 0, 0.5)',
        'glow': '0 0 20px rgba(200, 255, 0, 0.15)',
        'glow-lg': '0 0 40px rgba(200, 255, 0, 0.2)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(200,255,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(200,255,0,0.03) 1px, transparent 1px)',
        'radial-glow': 'radial-gradient(ellipse at center, rgba(200,255,0,0.08) 0%, transparent 70%)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite alternate',
      },
      keyframes: {
        'glow-pulse': {
          '0%': { boxShadow: '0 0 5px rgba(200,255,0,0.1)' },
          '100%': { boxShadow: '0 0 20px rgba(200,255,0,0.3)' },
        },
      },
    },
  },
  plugins: [],
}
