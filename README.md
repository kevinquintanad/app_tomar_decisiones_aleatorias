# 🎲 Decisiones Aleatorias

App web minimalista para tomar decisiones cuando no te decides. Introduce hasta 3 opciones y deja que el azar elija por ti.

![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-6366f1)
![No deps](https://img.shields.io/badge/dependencies-0-34d399)
![Responsive](https://img.shields.io/badge/responsive-yes-f472b6)

## ✨ Características

- **Hasta 3 opciones** (mínimo 2 para decidir).
- **Selección con `crypto.getRandomValues`** para aleatoriedad real, no `Math.random` sesgado.
- **Animación de suspenso** antes de revelar el resultado.
- **Validación clara**: mínimo de opciones, no permite duplicados.
- **UX/UI cuidada**: glassmorphism, gradientes, microinteracciones, foco accesible.
- **A11y**: `aria-live`, labels asociados, navegación por teclado, `prefers-reduced-motion`.
- **Responsive** y funciona offline — sin frameworks, sin build, sin dependencias.

## 🚀 Cómo usarlo

Abre `index.html` en cualquier navegador moderno. Eso es todo.

```bash
# Opcional: servirlo en local
python -m http.server 8000
# luego abre http://localhost:8000
```

## 📂 Estructura

```
decisiones_aleatorias/
├── index.html      # Marcado semántico
├── styles.css      # Diseño y animaciones
├── script.js       # Lógica de decisión
└── README.md
```

## 🧪 Probado en

- Chrome / Edge (Chromium) ✅
- Firefox ✅
- Safari ✅
- Móvil (responsive < 380px) ✅

## 📜 Licencia

MIT.
