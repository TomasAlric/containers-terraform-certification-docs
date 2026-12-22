---
title: "V2 — Governança, inteligência e validação contínua"
type: docs
description: "Como revisar uma mudança Terraform, testar instalação e upgrade e conferir a versão acumulada antes de publicar."
sidebar_label: "V2 — Governança e validação contínua"
sidebar_position: 2
---

# V2 — Governança, inteligência e validação contínua

import styles from '../fluxos.module.css';
import SemVerDemo from './SemVerDemo';
import release from './release.module.css';

<div className={styles.reading}>

**Parcialmente implementada.** O **Feature PR** responde se uma mudança é compatível com o consumidor testado. O **Release PR** mostra o que será publicado. Uma correção pode passar sozinha e falhar junto de outra mudança. Por isso, a versão precisa de uma prova própria.

[Instalar do zero](#greenfield) · [Testar upgrade](#brownfield) · [Revisar a release](#release-please) · [Consultar o piloto ECS](../piloto-ecs/index.md)

## Feature PR · o que revisar {#status-checks-e-codeowners}

<div className={styles.compare}>
<div id="feature-pr-hoje--revisão-da-mudança">

**No laboratório ECS**

O PR recebe contratos sem acesso à conta de teste, análise da mudança e previsão de versão. A certificação com infraestrutura exige autorização para a revisão exata. O responsável decide quais mudanças integrar.

</div>
<div id="feature-pr-alvo--integração-planejada">

**Ao adotar em outro módulo**

O módulo mantém os cenários em `tests/**`. A automação compartilhada executa a matriz escolhida. Comece com um resultado informativo (*shadow*). Para torná-lo obrigatório, primeiro prove a cobertura dos gatilhos e obtenha autorização.

</div>
</div>

Inclua no PR o comportamento anterior, o efeito esperado e os casos que ainda precisam de teste.

- **BUILD · melhoria.** Ao expor o peso de Fargate, preserve o padrão `1` para quem omite o parâmetro. Confira o valor `2` no recurso e teste a rejeição de `0`. Veja a [mudança de exemplo](https://github.com/TomasAlric/containers-modules-ecs-lab/pull/8).
- **RUN · correção.** Reproduza a falha com um teste, corrija o código e repita o mesmo caso. A [correção de tags](https://github.com/TomasAlric/containers-modules-ecs-lab/pull/7) rejeita chaves vazias e preserva o comportamento de chaves com espaços. Guarde o teste junto da correção.

<details>
<summary>Como saber se o resultado vale para este PR?</summary>

Compare a revisão, a base e a tentativa com a execução apontada pelo comentário. Identifique os checks exigidos e sua origem nas [regras do repositório](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks). Um comentário bem-sucedido não concede permissão para integrar código.

Um teste obrigatório ausente ou pulado, cancelamento, falha ou limpeza inconclusiva impede a aprovação da candidata. Uma dispensa de cenário precisa estar prevista na política. Uma execução exploratória ajuda a investigar o impacto e só serve à certificação se atender aos mesmos critérios de identidade e cobertura.

</details>

## Certificação do módulo {#certificação-de-upgrade-do-módulo}

O executor usa uma **Release Candidate (RC)** identificada pelo commit e pela árvore Git. Confira o conteúdo instalado antes de interpretar o resultado. A instalação limpa e o upgrade usam ambientes independentes.

### Greenfield · instalação limpa {#greenfield}

Comece sem recursos remanescentes. Instale a candidata, confira os valores padrão e as saídas e execute os testes previstos. Faça um novo plano para confirmar a idempotência.

```mermaid
flowchart TD
    A(["Instalar a candidata"]) -->|Sucesso| B(["Validar contratos e replanejar"])
    A -->|Falha parcial| C(["Limpar e inventariar"])
    B -->|Sucesso ou falha| C
    C --> D{"Inventário limpo?"}
    D -->|Sim| E(["Registrar o resultado original"])
    D -->|Não ou incerto| F["Recuperar a tentativa"]
    F --> C
```

### Brownfield · upgrade no mesmo state {#brownfield}

Instale a versão estável usada pelo consumidor e valide a situação inicial. Troque apenas a referência do módulo. Se houver mudança obrigatória de entradas, avalie a migração em um cenário separado.

```mermaid
flowchart TD
    S2A(["Validar a estável"]) -->|Sucesso| S2B(["Salvar e analisar o plano da RC"])
    S2B --> S2C{"Impacto permitido?"}
    S2C -->|Sim| S2D(["Aplicar o mesmo plano"])
    S2C -->|Sem mudanças| S2E(["Conferir identidades e replanejar"])
    S2D -->|Sucesso| S2E
    S2A -->|Falha| S2F(["Limpar e inventariar"])
    S2B -->|Falha| S2F
    S2C -->|Não ou incerto| S2F
    S2D -->|Falha| S2F
    S2E -->|Sucesso ou falha| S2F
    S2F -->|Resíduo ou dúvida| S2G["Recuperar"]
    S2G --> S2F
    S2F -->|Limpo| S2H(["Registrar o resultado original"])
```

**Como ler o plano.** Separe criação, atualização, substituição e exclusão de recursos das mudanças em saídas. No upgrade ECS de `v1.0.0` para `v1.1.0`, a saída `fargate_weight` passou a informar `1`. O plano registrou a nova saída sem operações nos recursos existentes.

<details>
<summary>Como preservar a comparação e tratar interrupções</summary>

1. Registre a linhagem do state, os endereços e os identificadores críticos da instalação estável. Se ela falhar, investigue a base antes de atribuir a falha à candidata.
2. Mantenha o diretório, o consumidor HCL, as entradas de negócio, o backend, o state, os providers e o lockfile. Inicialize a referência da candidata e confira a origem, o commit e a árvore instalada.
3. Analise o JSON do plano salvo. Se o plano estiver incompleto, uma operação estiver proibida ou um valor desconhecido impedir a decisão, interrompa o upgrade. Quando houver ação, confira o digest e aplique **o mesmo binário aprovado**.
4. Compare os identificadores, a linhagem e o contrato após o upgrade. Um novo plano sem mudanças demonstra convergência. Para afirmar continuidade da aplicação, meça uma carga representativa durante a troca.
5. Em cancelamento ou falha parcial, identifique os recursos da tentativa antes de removê-los. Preserve a falha e confirme a limpeza pelo state e por um inventário independente.

</details>

<details>
<summary>Como selecionar o consumidor e os testes</summary>

Use os testes do contrato anterior na versão estável. Reserve os testes da funcionalidade nova para a candidata e preserve as entradas alheias à mudança. O consumidor pode usar [origem parametrizada](#upgrade-com-a-origem-do-módulo-parametrizada) ou uma origem literal compatível com a ferramenta disponível.

O módulo define quais cenários precisam de infraestrutura, os recursos críticos e os limites de concorrência. Os [workflows reutilizáveis](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows) coordenam a execução e consolidam os resultados.

</details>

:::note[Testes e limpeza têm resultados próprios]
Um teste reprovado continua reprovado após a limpeza. Se houver recursos remanescentes ou incerteza sobre sua propriedade, siga a [recuperação da V1](../v1-fundacao-e-padronizacao/index.md#recuperacao).
:::

## Release Please · da mudança à versão publicada {#release-please}

Abra cada Feature PR para a `main`. O merge atualiza o código dessa branch. Quem consome uma tag permanece na versão escolhida até atualizar a referência. A proposta acumulada reúne os commits relevantes desde a última release aplicável.

<figure className={release.journey}>
<figcaption><strong>Da estável v7.0.0 à próxima release</strong><span>Exemplo de fluxo supervisionado</span></figcaption>
<ol>
<li data-step="dev">
<div className={release.label}>Engenheiro · três <a href="#status-checks-e-codeowners">Feature PRs</a> independentes</div>
<div className={release.branches}>
  <code>A · fix/tags</code>
  <code>B · feature/peso</code>
  <code>C · fix/logs</code>
</div>
<div>Implemente a mudança, ajuste os testes e siga Conventional Commits. O GitHub Actions apresenta os contratos e a previsão individual de cada PR.</div>
</li>
<li data-step="main">
<div className={release.label}>Revisores e mantenedor → <code>main</code></div>
<div>Escolha o que integrar depois da revisão e dos checks. PRs ainda abertos ficam fora da versão acumulada.</div>
</li>
<li data-step="proposal">
<div className={release.label}>Release Please · um Release PR acumulativo</div>
<div className={release.ref}><code>release-please--branches--main</code><span>→ <code>main</code></span></div>
<div>A automação cria ou atualiza a branch da proposta e o mesmo PR. A cada integração relevante, recalcula a versão e atualiza o manifesto e o <code>CHANGELOG.md</code>.</div>
</li>
<li data-step="checks">
<div className={release.label}>GitHub Actions e executor · certificação da composição</div>
<div>A integração fixa o commit e a árvore da RC. O executor testa a combinação prevista na matriz.</div>
<div className={release.checks}>
  <span><a href="#greenfield">Greenfield</a> · instalação limpa</span>
  <span><a href="#brownfield">Brownfield</a> · upgrade desde v7.0.0</span>
</div>
<div className={release.stop}><b>Falha ou evidência ausente</b> → Bloquear e investigar. <b>Composição alterada</b> → <a href="#recertificacao">Certificar a nova RC</a>.</div>
</li>
<li data-step="main">
<div className={release.label}>Responsável pela publicação · decisão humana</div>
<div>Confira o lote e as evidências. Se a decisão for adiar, mantenha a proposta aberta. Com autorização, integre o Release PR na <code>main</code>.</div>
</li>
<li data-step="publish">
<div className={release.label}>Publicador autorizado · tag estável e GitHub Release</div>
<div>No laboratório, o mantenedor inicia a publicação por disparo supervisionado. O publicador confere a autorização e a igualdade das árvores integrada e certificada. Em divergência, interrompe o processo.</div>
</li>
</ol>
</figure>

Continue nas branches `feature/**`, `fix/**` ou equivalentes. Reserve a branch temporária do Release PR para a automação. Ela não funciona como uma `develop` permanente do GitFlow.

### Como os commits mudam a versão? {#simular-semver}

Marque os commits integrados e leia as linhas de cima para baixo. Todas usam `v7.0.0` como referência. Cada linha mostra o efeito individual e o acumulado até aquele ponto.

<SemVerDemo />

### Quando recertificar? {#recertificacao}

<div className={release.recheck} role="group" aria-label="Mudança na composição sem alteração da versão prevista">
  <span><strong>A + B · v7.1.0</strong>RC certificada</span>
  <span>C entra na <code>main</code></span>
  <span><strong>A + B + C · v7.1.0</strong>Nova RC sem evidência válida</span>
</div>

O `fix` C mantém a previsão MINOR porque B já exige esse incremento. A árvore mudou. Certifique a nova RC com a estável `v7.0.0` como origem do upgrade.

<details>
<summary>Quem calcula a versão, certifica e publica?</summary>

O [Release Please](https://github.com/googleapis/release-please) interpreta o histórico e calcula a proposta, o manifesto e as notas. A [Action oficial](https://github.com/googleapis/release-please-action) também permite separar a criação do PR e a publicação.

A [central de referência](https://github.com/TomasAlric/containers-terraform-certification) usa a biblioteca do Release Please. A integração coordena testes e produz três previsões. O publicador valida as evidências e cria os objetos da release após autorização.

- **Individual** · efeito de um PR isolado sobre a estável.
- **Acumulada** · efeito dos commits já integrados à `main`.
- **Combinada** · simulação da `main` com um PR ainda aberto.

</details>

<details>
<summary>Como conferir a branch e as regras de versão do módulo?</summary>

A [configuração do ECS](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/release-please-config.json) usa um pacote `.` do tipo `terraform-module` e tags com `v` sem componente. Para o destino `main`, a [regra de nomes da versão 17.6.0](https://github.com/googleapis/release-please/blob/v17.6.0/src/util/branch-name.ts) resulta em `release-please--branches--main`. Uma configuração com componente pode gerar outro nome.

O manifesto `.release-please-manifest.json` registra a versão do pacote. O exemplo ECS agrupa `fix`, `feat` e `perf` e não configura exclusão por caminho ou versão forçada. A [implementação da central](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/kit/release/engine.cjs) rejeita as opções `release-as` e `separate-pull-requests` no arquivo de configuração.

Revise a mensagem efetiva do squash. Registre incompatibilidades com `!` ou o rodapé `BREAKING CHANGE:`. A simulação usa exemplos fixos e a convenção de versões a partir de `1.0.0`. A proposta efetiva depende do histórico e da configuração do módulo.

[Desenho do Release PR](https://github.com/googleapis/release-please/blob/main/docs/design.md) · [Manifesto](https://github.com/googleapis/release-please/blob/main/docs/manifest-releaser.md) · [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) · [Versionamento semântico](https://semver.org/lang/pt-BR/)

</details>

<details>
<summary>Como conferir a identidade da candidata e as evidências?</summary>

1. Registre base, revisão candidata, árvore Git e estável de origem. Vincule a identificação da proposta (*fingerprint*) à revisão da suíte, à política, à matriz, às dependências e à tentativa.
2. Reavalie a composição se a base avançar ou as entradas mudarem. Uma conclusão atrasada de outra tentativa não vale para a revisão atual. Ao editar título ou descrição, recalcule a previsão e confira novamente a identidade.
3. Verifique os testes obrigatórios, a análise do plano, a preservação dos recursos e a limpeza. Uma estável usada como referência de upgrade não recebe certificação retroativa.
4. Após o squash, compare a árvore integrada à certificada, mesmo se o identificador do commit mudar. Depois da publicação, confira a tag, o commit, a versão do manifesto, o changelog, as notas e o certificado `certification.json` quando previsto pelo contrato.

</details>

<details>
<summary>Como tratar um hotfix ou recuperar uma publicação parcial?</summary>

**Hotfix isolado.** Selecione o lote antes de integrar as mudanças. Se a `main` já contiver funcionalidades pendentes, uma correção nessa branch pode levá-las junto. Para liberar a correção isoladamente, reveja a composição ou use uma linha de manutenção já aprovada, com certificação própria.

**Publicação parcial.** Entre o merge e o disparo supervisionado, o manifesto pode avançar antes da tag. Confira a proposta certificada, a tag, a GitHub Release e o certificado. Se alguma parte existir, valide sua identidade antes de retomar. Preserve as referências e interrompa a recuperação se houver divergência. Veja o [tratamento de estados da publicação](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/kit/release/publication-state.cjs).

</details>

<details>
<summary>O que já foi demonstrado?</summary>

- **Central.** A [suíte de referência](https://github.com/TomasAlric/containers-terraform-certification/actions/runs/50145852214) usa cenários sintéticos para validar o mecanismo compartilhado.
- **Módulo ECS.** No [Release PR do laboratório](https://github.com/TomasAlric/containers-modules-ecs-lab/pull/17), a proposta passou de `v1.0.1` para `v1.1.0`. A [certificação da composição](https://github.com/TomasAlric/containers-modules-ecs-lab/actions/runs/50102481605) antecedeu a publicação supervisionada da [v1.1.0](https://github.com/TomasAlric/containers-modules-ecs-lab/releases/tag/v1.1.0). A proposta intermediária ficou sem publicação.
- **Consumidor.** O [teste pelas tags](https://github.com/TomasAlric/containers-modules-ecs-lab/actions/runs/50108069082) cobriu um cluster ECS vazio. Para concluir sobre o comportamento de um serviço, é preciso testá-lo sob carga. A publicação automática por merge também exige validação própria.

</details>

## Revisão de risco {#revisao-de-risco}

O revisor precisa distinguir uma incompatibilidade confirmada de uma hipótese. Por exemplo, uma nova saída pode exigir gravação do state e manter os recursos intactos. Encontre a mudança no plano e confira o resultado com o consumidor anterior.

<details id="criterios-de-revisao">
<summary>O que pedir quando faltam dados?</summary>

Registre o trecho alterado, o efeito observado, a lacuna e o cenário que pode esclarecê-la. Confira a política do módulo e os responsáveis pela revisão. Uma recomendação consultiva pode indicar testes. Somente a execução produz evidência e somente o responsável autorizado decide a publicação.

</details>

## Terraform Test · prioridades propostas {#evolucao-do-terraform-test}

O laboratório executa os contratos modernos com **Terraform 1.17.3**. A compatibilidade do módulo ECS em **1.6.6** foi verificada por inicialização e validação isoladas. Não extrapole esse resultado para a suíte moderna inteira nem para todos os consumidores.

| Pergunta | Recurso útil |
|---|---|
| O módulo aceita as entradas previstas? | Testes de contrato, mocks e falhas esperadas. |
| O upgrade preserva o consumidor? | Origem parametrizada, plano salvo e comparação do state. |
| A suíte executou os casos certos? | Inventário de casos obrigatórios e JUnit. |
| O serviço continua funcional? | Teste de runtime com carga representativa e observação durante a mudança. |

<details id="cobertura-offline-com-mocks-e-testes-negativos">
<summary>Mocks, entradas inválidas e exemplo HCL</summary>

O [teste do módulo ECS](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/tests/cluster.tftest.hcl) simula os providers AWS e Time. Ele verifica a associação padrão de Fargate, a inclusão opcional de Spot e a rejeição de um nome inválido. O `init` ainda precisa obter os schemas e as dependências.

Este exemplo adicional para o laboratório mostra como exigir a rejeição no ponto correto do contrato. O peso deve ser inteiro entre 1 e 1000.

```hcl
mock_provider "aws" {}
mock_provider "time" {}

variables {
  name = "cp-ecs-lab-example"
}

run "rejeitar_peso_zero" {
  command = plan

  variables {
    fargate_weight = 0
  }

  expect_failures = [var.fargate_weight]
}
```

O `mock_provider` permite simular recursos e fontes de dados. Com `override_module`, o teste cobre o chamador sem executar a implementação do módulo substituído. Use `override_during = plan` quando a asserção precisar de um valor calculado durante o plano.

[Mocks do Terraform Test](https://developer.hashicorp.com/terraform/language/tests/mocking) · [Falhas esperadas](https://developer.hashicorp.com/terraform/language/tests#expecting-failures)

</details>

<details id="upgrade-com-a-origem-do-módulo-parametrizada">
<summary>Origem parametrizada, plano JSON e exemplo HCL</summary>

Desde a versão 1.15, o Terraform aceita valores conhecidos no `init` para a origem do módulo. O trecho ilustra a seleção de revisão do [consumidor ECS](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/examples/consumer/main.tf). A automação deve fornecer a revisão verificada e manter o endereço Git fixo.

```hcl
variable "revision" {
  type  = string
  const = true
}

module "ecs" {
  source = "git::https://github.com/TomasAlric/containers-modules-ecs-lab.git?ref=${var.revision}"
  name   = "cp-ecs-lab-example"
}
```

Execute `terraform init` para cada referência e confirme a revisão instalada. Use `terraform show -json` sobre o plano salvo para avaliar o impacto. Mantenha os planos e o state em local protegido. Para módulos de registry, a seleção de versão usa `version`.

[Origem do módulo](https://developer.hashicorp.com/terraform/language/block/module#source) · [Versão 1.15](https://github.com/hashicorp/terraform/releases/tag/v1.15.0)

</details>

<details id="execução-state-e-compatibilidade">
<summary>Histórico de versões, state e compatibilidade</summary>

- **1.6 e 1.7.** Terraform Test e `expect_failures` precedem os mocks introduzidos na 1.7. Isole a descoberta dos testes modernos ao validar com uma CLI anterior.
- **1.9 e 1.11.** Verifique a compatibilidade antes de adotar validação entre variáveis. JUnit nativo e `override_during = plan` estão disponíveis na suíte moderna.
- **Estado dos testes.** Use `state_key` em cenários auxiliares com sequência explícita. O executor CLI continua responsável por aplicar o plano binário aprovado no upgrade.

Consulte a [matriz pública de recursos e limites](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/docs/terraform-1.17.md) e o [comando terraform test](https://developer.hashicorp.com/terraform/cli/commands/test).

</details>

<details>
<summary>Paralelismo, relatórios e limpeza</summary>

Paralelize apenas os blocos `run` independentes. A opção `-run-parallelism` limita os blocos simultâneos e `-parallelism` limita as operações de cada plano ou aplicação. Evite concorrência no mesmo state. A destruição paralela exige a mesma análise de dependências.

O comando `terraform test -junit-xml=terraform-tests.xml` registra o resultado da suíte. Compare os nomes e a quantidade de casos com o inventário esperado. Acompanhe a limpeza e os testes de runtime separadamente.

[Execução paralela](https://developer.hashicorp.com/terraform/language/tests#parallel-execution) · [Relatórios JUnit](https://developer.hashicorp.com/terraform/cli/commands/test#generating-junit-xml-reports)

</details>

<details id="avaliações-complementares">
<summary>Terraform Policy, grafos e recursos ephemeral</summary>

Um grafo Mermaid ajuda a ler dependências. Para testar recursos `ephemeral`, confirme que o módulo usa esse recurso e que o provider oferece o schema necessário. Na avaliação de Terraform Policy, o laboratório validou regras em separado. Faltou autorização do mecanismo para avaliar o plano. Uma avaliação ausente não pode aprovar a operação.

[Terraform 1.17](https://github.com/hashicorp/terraform/releases/tag/v1.17.0) · [Terraform Policy](https://developer.hashicorp.com/terraform/policy)

</details>

## Bottlerocket Watcher

O [Watcher](../bottlerocket-watcher/index.md) avalia uma imagem para uma combinação de alvos. A [certificação do módulo](#certificação-de-upgrade-do-módulo) avalia a instalação e a atualização do código Terraform. Uma aprovação não substitui a outra.

<details id="fechamento-da-v2">
<summary>Fechamento da V2 · critérios por capacidade</summary>

| Capacidade | Evidência disponível | Próxima verificação |
|---|---|---|
| Contratos de PR | Mocks, negativos e JUnit do ECS | Conferir a matriz de cada módulo e a identidade dos checks. |
| Instalação e upgrade | Cluster ECS vazio | Validar o ambiente alvo e o runtime de uma aplicação representativa. |
| Certificação acumulada | Proposta ECS certificada e publicada sob supervisão | Demonstrar a recertificação e a recuperação no destino. |
| Publicação após merge | Disparo separado no laboratório | Validar o gatilho e o controle de autorização antes de automatizar. |

Consulte o [roteiro do piloto ECS](../piloto-ecs/index.md) para distinguir demonstrações públicas de etapas ainda sem comprovação.

</details>

[Visão geral](../index.md) · [V1](../v1-fundacao-e-padronizacao/index.md) · [V3](../v3-expansao-e-adocao/index.md) · [Adotar o padrão](../v3-expansao-e-adocao/index.md#guia-de-adocao)

</div>
