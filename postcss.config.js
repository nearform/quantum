module.exports = {
  plugins: [
    require('@tailwindcss/postcss')(),
    require('./scripts/postcss-scope-preflight.cjs')(),
    require('autoprefixer')()
  ]
}
