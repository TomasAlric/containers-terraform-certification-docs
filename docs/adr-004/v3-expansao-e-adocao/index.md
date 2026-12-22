---
title: "V3 — Expansão e adoção do padrão"
description: "Conecte os testes de outro módulo à central, selecione um consumidor e verifique as condições de adoção e recuperação."
sidebar_label: "V3 — Expansão e adoção"
sidebar_position: 3
---

# V3 — Expansão e adoção do padrão

import styles from '../fluxos.module.css';

<div className={styles.reading}>

Comece com um consumidor que a equipe conhece. Escolha uma mudança pequena e um resultado observável. Antes de ampliar a matriz, demonstre que o módulo consegue instalar, atualizar e encerrar o cenário e que uma falha aparece na revisão correta.

## O que reutilizar {#fundação-compartilhada}

<div className={styles.compare}>
<div>

**Central de certificação**

Fornece a interface de execução, identifica a candidata, confere as evidências da tentativa e consolida a decisão técnica. Uma revisão fixa permite comparar a execução antes e depois de atualizar a central.

</div>
<div>

**Módulo consumidor**

Mantém o código, os testes em `tests/**`, os exemplos de uso e o executor do produto. Define quais operações são aceitáveis, quais identidades precisam sobreviver e como recuperar o ambiente.

</div>
</div>

```mermaid
flowchart TD
    A["Revisão fixa da central"] --> B(["Preparar pedido de teste"])
    B --> C["Adaptador do módulo"]
    D["Cenários do produto"] --> C
    C --> E(["Executar a matriz selecionada"])
    E --> F(["Reunir resultados e limpeza"])
    F --> G{"Evidência válida e completa?"}
    G -->|Sim| H["Revisar o impacto"]
    G -->|Não| I["Bloquear e diagnosticar"]
```

<details>
<summary>Exemplo de adaptação de um componente em cluster</summary>

Imagine um módulo que instala um complemento de DNS em um cluster existente. O produto fornece um consumidor com a configuração anterior, uma consulta de referência e um cenário com opção inválida. No upgrade, a equipe mede a resolução de nomes e identifica qual componente foi atualizado.

A limpeza remove apenas os objetos temporários pertencentes ao teste. O cluster compartilhado continua disponível. Se a titularidade de um objeto for ambígua, o executor interrompe a remoção e informa o motivo.

</details>

## Escopo por produto {#escopo-por-produto}

| Produto | Pergunta inicial | Evidência que falta para ampliar o escopo |
|---|---|---|
| [ECS do piloto](../piloto-ecs/index.md) | A instalação e o upgrade preservam a estratégia esperada em um cluster vazio? | Agendamento de tarefas, recuperação e continuidade com carga. |
| EKS | Um nó do perfil escolhido fica pronto com a configuração solicitada? | Instalação e upgrade no ambiente autorizado, testes dos componentes e do comportamento dos pods. |
| Outro módulo | Qual entrada do consumidor pode mudar sem interromper o uso atual? | Um cenário específico com asserções, resultado negativo e prova de recuperação. |

A aprovação de uma combinação vale para o recorte testado. Ao incluir outra plataforma ou modalidade, [selecione novos casos](../v1-fundacao-e-padronizacao/index.md#catálogo-de-testes) com base nos riscos do consumidor.

## Guia de adoção {#guia-de-adocao}

<span id="critérios-de-aderência">Use os itens abaixo para revisar o primeiro cenário. A equipe do módulo e os mantenedores da central devem conseguir explicar a origem de cada resultado.</span>

- [ ] **Identificar a base.** Registre a versão publicada, o commit, o consumidor, os providers, o lockfile e as versões da CLI em uso. Preserve a compatibilidade declarada.
- [ ] **Conferir a instalação.** Revise o [guia da central](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/docs/adoption/install.md). Examine os arquivos exportados em uma pasta separada, confira o diff e fixe o SHA da revisão aprovada.
- [ ] **Conectar os contratos.** Inclua o comportamento padrão, a opção nova, um valor inválido e uma regressão. Em uma cópia limpa, confira as dependências e o inventário de casos JUnit.
- [ ] **Ligar o executor existente.** No [adaptador do módulo](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/docs/adoption/module-integration.md), relacione o pedido, o cenário e o relatório da tentativa. Confirme as permissões do executor, a separação dos ambientes e a recuperação do state.
- [ ] **Exercitar as duas jornadas.** Verifique [Greenfield e Brownfield](../v2-governanca-e-validacao-continua/index.md#certificação-de-upgrade-do-módulo). Registre impacto, identidades, idempotência, runtime aplicável e inventário final.
- [ ] **Demonstrar as recusas.** Comece em modo informativo. Verifique o que acontece se faltar um resultado, a composição mudar ou a limpeza falhar. Confirme que a equipe consegue [recuperar o ambiente](../v1-fundacao-e-padronizacao/index.md#recuperacao).
- [ ] **Revisar a proposta de release.** Confira o [Release PR acumulado](../v2-governanca-e-validacao-continua/index.md#release-please), o vínculo da evidência com a candidata e as aprovações necessárias antes de habilitar publicação.

## Fechamento da V3 {#fechamento-da-v3}

A equipe pode ampliar o piloto quando conseguir repetir o cenário em um ambiente limpo, explicar as alterações do plano, recusar evidência obsoleta e recuperar uma falha. Registre as modalidades ainda sem cobertura e quem decide sua inclusão.

<details>
<summary>Como medir o esforço e reverter uma integração</summary>

Compare o mesmo cenário antes e depois. Registre arquivos adaptados, configurações manuais, intervenções de recuperação, tempo até o primeiro diagnóstico e duração dos jobs. Separe o custo inicial da instalação do esforço por mudança.

Atualize a referência da central em um PR técnico. Se a integração regredir, restaure a revisão e o adaptador anteriores pelo processo de revisão do módulo. Preserve as proteções, as evidências, o histórico de versões e o state de qualquer recuperação em andamento. Revalide o cenário antes de promover o novo fluxo.

</details>

[Visão geral](../index.md) · [Execução na V1](../v1-fundacao-e-padronizacao/index.md) · [Certificação na V2](../v2-governanca-e-validacao-continua/index.md) · [Piloto ECS](../piloto-ecs/index.md)

</div>
