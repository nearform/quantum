const noTransitions = document.createElement('style')
noTransitions.textContent =
  '*, *::before, *::after { transition: none !important; }'
document.head.append(noTransitions)
