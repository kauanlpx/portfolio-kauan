/* ==========================================================================
   Structured Portfolio Data
   ========================================================================== */
window.PORTFOLIO_DATA = {
  githubUser: "kauanlpx",
  liveLinks: {
    // Exemplo: "nome-do-repo": "https://exemplo.com"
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
      output: `area           | total_cursos | carga_horaria\n---------------+--------------+--------------\nprogramacao    |            4 |         468.5\ncloud_devops   |            3 |           0.0\ndados          |            2 |           5.0\nia_seguranca   |            2 |           0.0`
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
      img: "certificados/1.jpg",
      title: "Python 3 do básico ao avançado",
      meta: "Udemy · dez 2026 · 141,5 h",
      category: "programacao"
    },
    {
      img: "certificados/8.jpg",
      title: "Programação de Soluções Computacionais",
      meta: "UNIFACS · dez 2025 · 160 h",
      category: "programacao"
    },
    {
      img: "certificados/9.jpg",
      title: "Modelagem de Software",
      meta: "UNIFACS · dez 2025 · 160 h",
      category: "programacao"
    },
    {
      img: "certificados/7.jpg",
      title: "Kubernetes in Practice",
      meta: "Bang Ti Lenydoor · dez 2026",
      category: "cloud"
    },
    {
      img: "certificados/5.jpg",
      title: "Docker and Kubernetes",
      meta: "Jefedemia · dez 2026",
      category: "cloud"
    },
    {
      img: "certificados/6.jpg",
      title: "Google Cloud Platform",
      meta: "Jefedemia · dez 2026",
      category: "cloud"
    },
    {
      img: "certificados/3.jpg",
      title: "Build AI Agents with GitHub Copilot",
      meta: "LinkedIn Learning · dez 2026",
      category: "ia"
    },
    {
      img: "certificados/2.jpg",
      title: "Microsoft Security Essentials",
      meta: "LinkedIn Learning · dez 2026",
      category: "ia"
    },
    {
      img: "certificados/4.jpg",
      title: "Career Skills in Data Analytics",
      meta: "LinkedIn Learning · dez 2026",
      category: "dados"
    },
    {
      img: "certificados/11.jpg",
      title: "Programação Orientada a Objetos",
      meta: "Fundação Bradesco · abr 2026 · 5 h",
      category: "programacao"
    },
    {
      img: "certificados/10.jpg",
      title: "Análise de Dados com Power BI",
      meta: "Fundação Bradesco · mai 2026 · 5 h",
      category: "dados"
    },
    {
      img: "certificados/12.jpg",
      title: "Site com HTML, CSS e JavaScript",
      meta: "Fundação Bradesco · abr 2026 · 2 h",
      category: "programacao"
    }
  ]
};
