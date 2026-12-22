# Migração da ADR-004

O portal usa Docusaurus 3.8.1 e React 18.3.1. O repositório contém as cinco páginas ativas da ADR-004 adaptadas ao escopo autorizado, uma página de piloto ECS com runbook e uma homepage.

## Conteúdo e dependências

| Página | Conteúdo e dependências |
|---|---|
| Visão geral | Decisão, alternativas, jornada e arquitetura. Cards TSX, CSS Modules, ThemedImage, ícones locais e Mermaid. |
| V1 | Níveis de teste, catálogos nas abas EKS e ECS, testes estáticos e com mocks, Terraform Test, Pytest/TaaC, execução efêmera e recuperação. |
| V2 | Greenfield, Brownfield, testes de continuidade, revisão, fingerprints, evidências, pins, gates e Release Please. Simulador SemVer React e diagramas Mermaid. |
| V3 | Critérios para adotar workflows, contratos, matriz, cleanup e política de release em outro módulo. |
| Bottlerocket Watcher | Elegibilidade AND, matriz regional, evidências e distribuição. Componente `BottlerocketCertificationCard.jsx`, estilos `watcher.module.css`, Mermaid e versão portátil em `static/downloads/`. |
| Piloto ECS | Evidência pública, requisitos de instalação, execução de contratos e recuperação. Referências Git fixadas nas revisões da central e do consumidor. |

O frontend usa o preset Classic com navbar, sidebar, breadcrumbs, navegação anterior e próxima, footer e alternância de tema. MDX usa React e os componentes do preset. A configuração ativa `@docusaurus/theme-mermaid`. Lunr 3.6.0 gera um índice em português durante o build, que o navegador acessa pelo `baseUrl`. A instalação reproduzível usa npm e o lockfile. TypeScript verifica a homepage e o componente compartilhado.

### Assets

- **Visão geral e fluxo** · GitHub Actions, Terraform claro e escuro, Amazon EKS, Amazon ECS, CodeBuild e Bottlerocket.
- **Watcher** · GitHub Actions, Bottlerocket, Amazon EKS, Amazon ECS, Systems Manager, Amazon S3, Power Automate e pictogramas claro e escuro de conversa do Teams.
- **Portal** · Símbolo geométrico próprio usado na navbar e no favicon.

O conjunto reutilizado tem 12 arquivos. A revisão removeu metadados descritivos de cinco PNGs e preservou os pixels. Os SVGs são locais e foram conferidos quanto a scripts e destinos externos.

### Escopo de reutilização

A migração conservou o desenho do card, os três grupos de 6 + 2 + 2 alvos e a organização das quatro execuções regionais. Os dados operacionais do exemplo foram substituídos por valores sintéticos, explicitamente rotulados. O Markdown portátil descreve a mesma campanha fictícia.

As referências históricas de circulação restrita, identidade corporativa, regras privadas, identificadores de campanhas, arquivos de infraestrutura e outras ADRs ficaram fora do portal. As capacidades sem evidência pública no ambiente alvo aparecem como propostas ou pendências. A informação disponível permite descrever a adoção V1–V3, mas não confirmar o estado da Fase 4B.

## Estrutura

```text
containers-terraform-certification-docs/
├── docs/adr-004/
│   ├── index.md
│   ├── v1-fundacao-e-padronizacao/
│   ├── v2-governanca-e-validacao-continua/
│   ├── v3-expansao-e-adocao/
│   ├── bottlerocket-watcher/
│   ├── piloto-ecs/
│   └── assets/
├── src/
│   ├── components/Card/
│   ├── css/
│   └── pages/
├── static/
│   ├── downloads/
│   └── img/
├── docusaurus.config.js
├── sidebars.js
├── tsconfig.json
├── package.json
└── package-lock.json
```

## Validação executada

| Verificação | Resultado |
|---|---|
| Instalação limpa | `npm ci --offline --no-audit --no-fund` em cópia isolada com cache npm local. 1.460 pacotes instalados a partir do lockfile. |
| TypeScript e build | `npm run typecheck` e build de produção aprovados. Validação com o prefixo padrão e build isolado com `DOCUSAURUS_BASE_URL=/`. Erros de links e âncoras bloqueiam o build. |
| Servidores locais | Dev e produção inicializados. Homepage respondeu HTTP 200 nos dois. |
| Responsividade | Chromium, sete rotas, temas claro e escuro e larguras 320, 375, 768, 1024, 1280 e 1440 px. 84 verificações, sem overflow da página, imagens ausentes ou erros Mermaid. |
| Navegação e interações | 52 destinos internos incluindo âncoras. Menu mobile, paginação, troca de tema, abas EKS/ECS, simulador SemVer por teclado, download do Watcher e busca Lunr aprovados. |
| Referências externas | 42 URLs de destino distintas nos links Markdown tiveram resposta HTTP 200 na consulta pública. Quinze arquivos referenciados por SHA conferidos também no Git local. |
| Comparação visual | Card do Watcher, SemVer e homepage renderizados em claro e escuro. Capturas locais em `artifacts/validation/`. Os valores do card foram comparados com o Markdown sanitizado. |
| Auditoria | Revisão textual, inventário de assets, metadados PNG, SVGs, URLs do lockfile e conteúdo do download. O portal carregou sem requisições externas no teste de navegador. Build, cache, dependências instaladas e evidências locais estão ignorados. |

O build emite aviso de dados antigos do Browserslist. O Chromium foi o navegador usado na matriz local. Não houve execução de testes Terraform nem nova certificação de infraestrutura nesta migração documental.

## Git e revisão

O clone permanece em `main`, com `HEAD` e `origin/main` locais em `5a035b3` e `origin` apontando para o repositório de documentação. A migração está disponível no workspace para revisão. O histórico da origem e os dois repositórios de implementação foram preservados.

Depois da aprovação, na raiz deste repositório:

```bash
git add .gitignore README.md MIGRACAO.md docs src static docusaurus.config.js sidebars.js tsconfig.json package.json package-lock.json
git diff --cached --check
git commit -m "docs: add standalone ADR-004 certification portal"
git push origin main
```
