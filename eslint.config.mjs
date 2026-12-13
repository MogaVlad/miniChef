import next from 'eslint-config-next/core-web-vitals'

const config = [
  { ignores: ['.next/**', 'next-env.d.ts'] },
  ...next,
  {
    rules: {
      // The saved state lives in localStorage, which only exists after the page loads, so it is read in effects.
      'react-hooks/set-state-in-effect': 'off',
      // Community photos can come from any address, and next/image needs a fixed list of hosts.
      '@next/next/no-img-element': 'off',
    },
  },
]

export default config
