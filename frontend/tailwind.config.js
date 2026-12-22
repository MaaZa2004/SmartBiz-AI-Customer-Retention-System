/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        surface: {
          DEFAULT: '#FFFFFF',
          warm: '#F4EFE6',
        },
        line: {
          DEFAULT: '#E6DFD3',
          strong: '#CFC6B6',
        },
        navy: {
          DEFAULT: '#0F1B3D',
          light: '#1B2B59',
          soft: '#243666',
          muted: '#43506E',
        },
        ink: {
          DEFAULT: '#0F1B3D',
          secondary: '#3B455E',
          muted: '#525C75',
        },
        gold: {
          DEFAULT: '#C9A227',
          bright: '#E4B93C',
          dark: '#7A5E08',
          pale: '#FBF5E1',
          border: '#E8D595',
        },
        teal: {
          DEFAULT: '#0E7C86',
          dark: '#0A5E66',
          pale: '#E6F4F5',
          border: '#B5DCE0',
        },
        amber: {
          DEFAULT: '#B45309',
          dark: '#8F4700',
          pale: '#FEF3DC',
          border: '#F2D294',
        },
        danger: {
          DEFAULT: '#C0392B',
          hover: '#A53024',
          dark: '#92261C',
          pale: '#FCECEB',
          border: '#EBBAB5',
        },
        tierSlate: {
          DEFAULT: '#52607A',
          pale: '#EEF1F5',
          border: '#D4DBE4',
          dark: '#3A465C',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"DM Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 27, 61, 0.04), 0 8px 24px -8px rgba(15, 27, 61, 0.08)',
        'card-hover': '0 2px 6px rgba(15, 27, 61, 0.06), 0 18px 38px -12px rgba(15, 27, 61, 0.14)',
        gold: '0 4px 16px rgba(201, 162, 39, 0.28)',
        'gold-hover': '0 8px 28px rgba(201, 162, 39, 0.44)',
        danger: '0 4px 14px rgba(192, 57, 43, 0.25)',
        'danger-hover': '0 8px 22px rgba(192, 57, 43, 0.36)',
        glass: '0 22px 54px -18px rgba(15, 27, 61, 0.18)',
        nav: '0 8px 28px -12px rgba(15, 27, 61, 0.12)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C9A227 0%, #E4B93C 100%)',
        'danger-gradient': 'linear-gradient(135deg, #C0392B 0%, #D9534F 100%)',
        'navy-gradient': 'linear-gradient(145deg, #0F1B3D 0%, #162654 100%)',
      },
    },
  },
  plugins: [],
}
