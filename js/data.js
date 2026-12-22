/* ==========================================================================
   Structured Portfolio Data
   ========================================================================== */
window.PORTFOLIO_DATA = {
  githubUser: "kauanlpx",
  liveLinks: {
    "portfolio-kauan": "https://kauantech.netlify.app/"
  },
  projectPreviews: {
    "IndustrialGuard": "projetos/IndustrialGuard.png",
    "sentinel": "projetos/sentinel.png",
    "pizzaria-do-detinho": "projetos/pizzaria-do-detinho.png",
    "portfolio-kauan": "projetos/portfolio-kauan.png",
    "projeto-monitoramento": "projetos/projeto-monitoramento.png",
    "projeto-landing.page": "projetos/projeto-landing.page.png",
    "projeto-html-css": "projetos/projeto-html-css.png",
    "projeto-Site-cardapiointerativo": "projetos/projeto-Site-cardapiointerativo.png",
    "projeto-sitedimensionado-eletrodex": "projetos/projeto-sitedimensionado-eletrodex.png",
    "projetoreal-empresa-gn-producoes": "projetos/projetoreal-empresa-gn-producoes.png",
    "projetoreal-gestaodeempresareal-html-api-python-css-javascript": "projetos/projetoreal-gestaodeempresareal-html-api-python-css-javascript.png"
  },
  contact: {
    whatsappNumber: "5575988605283",
    email: "sac.kauanlopes@gmail.com"
  },
  orbitTechs: [
    { name: "Python", icon: "python", role: "Automação, ETL & Backend" },
    { name: "TypeScript", icon: "typescript", role: "Aplicações tipadas & APIs" },
    { name: "JavaScript", icon: "javascript", role: "Web interativa & Node" },
    { name: "Docker", icon: "docker", role: "Containers & Padronização" },
    { name: "Kubernetes", icon: "kubernetes", role: "Orquestração (em estudo)" },
    { name: "PostgreSQL", icon: "postgresql", role: "Modelagem & Queries SQL" },
    { name: "Kafka", icon: "apachekafka", role: "Streaming de eventos (em estudo)" },
    { name: "Grafana", icon: "grafana", role: "Dashboards & Métricas" },
    { name: "Prometheus", icon: "prometheus", role: "Observabilidade & Alertas" },
    { name: "Git", icon: "git", role: "Versionamento & Branches" },
    { name: "Linux", icon: "linux", role: "Servidores & Shell" },
    { name: "Iceberg", icon: "", role: "Lakehouse Tables (em estudo)" }
  ],
  snippets: {
    py: {
      code: `# pipeline.py — higienização e agregação de eventos\nevents = [\n    {"origem": "api", "valor": 120.5},\n    {"origem": "webhook", "valor": None},\n    {"origem": "kafka", "valor": 340.0},\n    {"origem": "api", "valor": 90.5}\n]\n\nvalidos = [e["valor"] for e in events if e["valor"] is not None]\nprint(f"registros_validos={len(validos)}")\nprint(f"volume_total=R$ {sum(validos):.2f}")`,
      output: `[python 3.12] pipeline executado em 14ms\nregistros_validos=3\nvolume_total=R$ 551.00\nstatus: OK -> enviado para PostgreSQL`
    },
    sql: {
      code: `-- consulta.sql — distribuição de certificados por trilha\nSELECT\n    area,\n    COUNT(*) AS total_cursos,\n    SUM(COALESCE(horas, 0)) AS carga_horaria\nFROM certificados\nGROUP BY area\nORDER BY total_cursos DESC;`,
      output: `area           | total_cursos | carga_horaria\n---------------+--------------+--------------\nprogramacao    |            6 |         628.5\ndados          |            4 |         185.0\ncloud_devops   |            3 |           0.0\nia_seguranca   |            2 |           0.0`
    },
    kafka: {
      code: `# stream_kafka.py — consumidor com telemetria Prometheus\nfrom dataclasses import dataclass\n\n@dataclass\nclass MetricEvent:\n    topic: str\n    partition: int\n    latency_ms: float\n\nevento = MetricEvent("orders.ingested", partition=2, latency_ms=8.4)\nprint(f"[{evento.topic}] p={evento.partition} latency={evento.latency_ms}ms")`,
      output: `[orders.ingested] p=2 latency=8.4ms\nprometheus_gauge{stage="transform"} 1.0\ngrafana_panel: fluxo saudável`
    }
  },
  certFilters: [
    { id: "all", label: "Todos" },
    { id: "programacao", label: "Programação" },
    { id: "cloud", label: "Cloud e DevOps" },
    { id: "dados", label: "Dados" },
    { id: "ia", label: "IA e Segurança" }
  ],
  certificates: [
    {
      img: "certificados/13.jpg",
      title: "Banco de Dados: Oracle PL/SQL",
      issuer: "IFRS",
      date: "dez 2026",
      hours: 20,
      meta: "IFRS · dez 2026 · 20 h · 86,67%",
      category: "dados",
      isNew: true,
      summary: "Blocos anônimos, Procedures, Functions, Cursores, Exception, Packages e Triggers."
    },
    {
      img: "certificados/14.jpg",
      title: "Exploração Tecnológica e Cultura Digital",
      issuer: "UNIFACS",
      date: "jul 2026",
      hours: 160,
      meta: "UNIFACS · jul 2026 · 160 h",
      category: "programacao",
      isNew: true,
      verifyUrl: "https://cloudapp.animaeducacao.com.br/validador-documento/?code=30a17d4b601d4651920941d0ca93d27f",
      summary: "UC: Exploração Digital e Fundamentos Tecnológicos."
    },
    {
      img: "certificados/15.jpg",
      title: "Especialista em Matemática Aplicada à Computação",
      issuer: "UNIFACS",
      date: "jul 2026",
      hours: 160,
      meta: "UNIFACS · jul 2026 · 160 h",
      category: "dados",
      isNew: true,
      verifyUrl: "https://cloudapp.animaeducacao.com.br/validador-documento/?code=c1ebf88eab1d4c5b8853b81fa9b6960b",
      summary: "UC: Matemática Computacional Aplicada."
    },
    {
      img: "certificados/1.jpg",
      title: "Python 3 do básico ao avançado",
      issuer: "Udemy",
      date: "dez 2026",
      hours: 141.5,
      meta: "Udemy · dez 2026 · 141,5 h",
      category: "programacao"
    },
    {
      img: "certificados/8.jpg",
      title: "Programação de Soluções Computacionais",
      issuer: "UNIFACS",
      date: "dez 2025",
      hours: 160,
      meta: "UNIFACS · dez 2025 · 160 h",
      category: "programacao"
    },
    {
      img: "certificados/9.jpg",
      title: "Modelagem de Software",
      issuer: "UNIFACS",
      date: "dez 2025",
      hours: 160,
      meta: "UNIFACS · dez 2025 · 160 h",
      category: "programacao"
    },
    {
      img: "certificados/7.jpg",
      title: "Kubernetes in Practice",
      issuer: "Bang Ti Lenydoor",
      date: "dez 2026",
      hours: 0,
      meta: "Bang Ti Lenydoor · dez 2026",
      category: "cloud"
    },
    {
      img: "certificados/5.jpg",
      title: "Docker and Kubernetes",
      issuer: "Jefedemia",
      date: "dez 2026",
      hours: 0,
      meta: "Jefedemia · dez 2026",
      category: "cloud"
    },
    {
      img: "certificados/6.jpg",
      title: "Google Cloud Platform",
      issuer: "Jefedemia",
      date: "dez 2026",
      hours: 0,
      meta: "Jefedemia · dez 2026",
      category: "cloud"
    },
    {
      img: "certificados/3.jpg",
      title: "Build AI Agents with GitHub Copilot",
      issuer: "LinkedIn Learning",
      date: "dez 2026",
      hours: 0,
      meta: "LinkedIn Learning · dez 2026",
      category: "ia"
    },
    {
      img: "certificados/2.jpg",
      title: "Microsoft Security Essentials",
      issuer: "LinkedIn Learning",
      date: "dez 2026",
      hours: 0,
      meta: "LinkedIn Learning · dez 2026",
      category: "ia"
    },
    {
      img: "certificados/4.jpg",
      title: "Career Skills in Data Analytics",
      issuer: "LinkedIn Learning",
      date: "dez 2026",
      hours: 0,
      meta: "LinkedIn Learning · dez 2026",
      category: "dados"
    },
    {
      img: "certificados/11.jpg",
      title: "Programação Orientada a Objetos",
      issuer: "Fundação Bradesco",
      date: "abr 2026",
      hours: 5,
      meta: "Fundação Bradesco · abr 2026 · 5 h",
      category: "programacao"
    },
    {
      img: "certificados/10.jpg",
      title: "Análise de Dados com Power BI",
      issuer: "Fundação Bradesco",
      date: "mai 2026",
      hours: 5,
      meta: "Fundação Bradesco · mai 2026 · 5 h",
      category: "dados"
    },
    {
      img: "certificados/12.jpg",
      title: "Site com HTML, CSS e JavaScript",
      issuer: "Fundação Bradesco",
      date: "abr 2026",
      hours: 2,
      meta: "Fundação Bradesco · abr 2026 · 2 h",
      category: "programacao"
    }
  ]
};
