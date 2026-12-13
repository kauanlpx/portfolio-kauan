# Portfólio de Kauan Lopes

Portfólio interativo como desenvolvedor de software, com foco em backend, banco de dados e engenharia de dados, construído com arquitetura modular e visualizações 3D em tempo real.

**Site:** https://kauantech.netlify.app

## Arquitetura do Projeto

```text
portfolio-kauan/
├── index.html          # Estrutura semântica HTML5, SEO e JSON-LD
├── css/
│   ├── tokens.css      # Design tokens (Obsidian & Champagne Gold + Light/Dark)
│   ├── base.css        # Tipografia, barra de progresso, canvas 3D e acessibilidade
│   ├── layout.css      # Navbar glassmórfica, grids responsivos e rodapé
│   └── components.css  # Cards 3D, esfera orbital, pipeline 3D, terminal e modal
├── js/
│   ├── data.js         # Dados estruturados (stack, snippets, certificados)
│   ├── scene3d.js      # Motores 3D (Three.js WebGL + fallback 3D, esfera Fibonacci, pipeline 3D, cards e CV 3D)
│   └── app.js          # Tema, filtros, API do GitHub, Code Lab, lightbox e contato
└── certificados/       # Imagens dos certificados técnicos
```

## Recursos e Métodos 3D

- **Fundo WebGL 3D (Three.js + fallback Canvas 3D):** Malha geodésica rotativa e campo de partículas com paralaxe de mouse e resposta ao scroll.
- **Esfera Orbital 3D (Fibonacci Lattice):** Tecnologias distribuídas em 3D ao redor do retrato, com ordenação por profundidade, inércia de arraste e seleção de stack.
- **Data Pipeline 3D Interativo:** Visualização 3D rotacionável (`API/Kafka → Python/Docker → PostgreSQL/Iceberg → Prometheus/Grafana`) sincronizada com a execução do Code Lab.
- **Cards com Perspectiva 3D & Reflexo Especular:** Inclinação dinâmica nos eixos X/Y e iluminação radial acompanhando o cursor.
- **Estúdio de Currículo em 3D:** Folha interativa rotacionável frente e verso com brilho dinâmico, zoom e download em PDF.

## Tecnologias

HTML5, CSS3, JavaScript (sem etapa de build) e Three.js.

## Como rodar

Baixe o repositório e abra `index.html` no navegador ou sirva com qualquer servidor estático.

## Contato

- **LinkedIn:** https://www.linkedin.com/in/kauan-lopes-922348354/
- **GitHub:** https://github.com/kauanlpx
- **E-mail:** sac.kauanlopes@gmail.com
