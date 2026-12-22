# Containers Terraform Certification

Portal independente da ADR-004, com a arquitetura de testes, certificação de revisões Terraform e publicação supervisionada. A documentação está em português brasileiro.

## Desenvolvimento local

Use Node.js 20 ou superior e npm. Execute na raiz deste repositório.

```bash
npm ci
npm start -- --port 3000 --no-open
```

Acesse **http://127.0.0.1:3000/containers-terraform-certification-docs/**.

### Prévia de produção e busca

```bash
npm run typecheck
npm run build
npm run serve -- --port 3000
```

O Lunr gera o índice no build. Use a prévia de produção para testar a busca. O `baseUrl` padrão corresponde ao caminho do repositório. Para uma prévia sob outro caminho, forneça o mesmo `DOCUSAURUS_BASE_URL` em todos os comandos Docusaurus da sessão.

## Documentação

- [Visão geral da ADR-004](docs/adr-004/index.md)
- [V1 · Fundação e padronização](docs/adr-004/v1-fundacao-e-padronizacao/index.md)
- [V2 · Governança e validação contínua](docs/adr-004/v2-governanca-e-validacao-continua/index.md)
- [V3 · Expansão e adoção](docs/adr-004/v3-expansao-e-adocao/index.md)
- [Bottlerocket Watcher](docs/adr-004/bottlerocket-watcher/index.md)
- [Piloto ECS e runbook](docs/adr-004/piloto-ecs/index.md)

O framework e o consumidor podem ser consultados separadamente. [Framework central](https://github.com/TomasAlric/containers-terraform-certification) · [Laboratório ECS](https://github.com/TomasAlric/containers-modules-ecs-lab).

O exemplo do Watcher tem valores fictícios. O piloto ECS distingue evidência sintética de validação de um cluster vazio. Consulte as revisões e evidências vinculadas a cada resultado.

## Revisão da migração

[Inventário, auditoria e resultados da validação](MIGRACAO.md).
