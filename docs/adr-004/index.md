---
title: "ADR-004 — Testes de infraestrutura como código"
sidebar_label: "ADR-004 — Testes de infraestrutura"
sidebar_position: 1
description: "Como escolher testes para uma mudança de módulo Terraform, interpretar o resultado e decidir se uma versão pode ser publicada."
---

# ADR-004 — Testes de infraestrutura como código

import {Card} from '@site/src/components/Card';
import ThemedImage from '@theme/ThemedImage';
import styles from './fluxos.module.css';

<div className={styles.reading}>

O mesmo módulo precisa instalar do zero e continuar funcionando para quem já o usa. A decisão de Containers Products é manter os cenários em `tests/**`, junto do código Terraform, e compartilhar a automação que executa os testes e reúne evidências.

## Por onde começar? {#qual-fluxo-eu-preciso}

<div className={styles.cards} id="evolução-da-estratégia">

<div className="custom-card" data-front="v1">
<Card>
<span className={styles.stage}>V1</span>

[Testar EKS ou ECS](./v1-fundacao-e-padronizacao/index.md)

<span className={styles.hint}>Escolha um teste, interprete o resultado e confira a limpeza.</span>
<div className={styles.cardMeta}>

Guia de execução · [Ver cenários](./v1-fundacao-e-padronizacao/index.md#catálogo-de-testes)

</div>
</Card>
</div>

<div className="custom-card" data-front="v2">
<Card>
<span className={styles.stage}>V2</span>

[Certificar mudanças e releases](./v2-governanca-e-validacao-continua/index.md)

<span className={styles.hint}>Confira o impacto de cada PR e a versão proposta para o conjunto.</span>
<div className={styles.cardMeta}>

Fluxo de referência · [Ver composição](./v2-governanca-e-validacao-continua/index.md#release-please)

</div>
</Card>
</div>

<div className="custom-card" data-front="v3">
<Card>
<span className={styles.stage}>V3</span>

[Adotar o padrão](./v3-expansao-e-adocao/index.md)

<span className={styles.hint}>Conecte um novo módulo à central e defina o que precisa demonstrar.</span>
<div className={styles.cardMeta}>

Adoção gradual · [Ver critérios](./v3-expansao-e-adocao/index.md#guia-de-adocao)

</div>
</Card>
</div>

<div className="custom-card" data-front="ami">
<Card>
<span className={styles.stage}>Bottlerocket</span>

[Homologar AMIs](./bottlerocket-watcher/index.md)

<span className={styles.hint}>Diferencie uma imagem disponível para teste de uma imagem pronta para distribuição.</span>
<div className={styles.cardMeta}>

Exemplo de campanha · [Ver decisão](./bottlerocket-watcher/index.md#decisao-da-imagem)

</div>
</Card>
</div>

</div>

[Resultados do piloto ECS](./piloto-ecs/index.md) · [Recuperar uma execução](./v1-fundacao-e-padronizacao/index.md#recuperacao) · [Conferir um upgrade](./v2-governanca-e-validacao-continua/index.md#certificação-de-upgrade-do-módulo)

## Da mudança à revisão {#decisão}

<div id="fluxo-disponível-sob-demanda">

Comece pelo [nível de teste](./v1-fundacao-e-padronizacao/index.md#niveis-de-teste) que responde à dúvida do PR. Se precisar observar um recurso real, selecione um [cenário sob demanda](./v1-fundacao-e-padronizacao/index.md#workflow-dispatch) antes da revisão.

</div>

```mermaid
flowchart TD
    A["Alterar módulo e testes"] --> B(["Executar contratos locais"])
    B -->|Falha| A
    B -->|Passou| C{"Precisa de ambiente real?"}
    C -->|Sim| D(["Testar e limpar"])
    D --> E["Conferir resultado e inventário"]
    E -->|Pendência| F["Corrigir ou recuperar"]
    E -->|Concluído| G["Abrir o Feature PR"]
    C -->|Não| G
    G --> H["Revisar a mudança"]
```

<small className={styles.caption}>Retângulos indicam ações da equipe, caixas arredondadas mostram automações e o losango marca a decisão sobre o ambiente.</small>

<div id="jornada-alvo">

O [Feature PR](./v2-governanca-e-validacao-continua/index.md#status-checks-e-codeowners) permite avaliar uma mudança isolada. O [Release PR](./v2-governanca-e-validacao-continua/index.md#release-please) reúne o que entrou na versão. A combinação exige sua própria avaliação antes da publicação.

</div>

### Tecnologias no fluxo {#tecnologias-no-fluxo}

<ul className={styles.tools}>
  <li><img alt="" src={require('./assets/ghactions-logo.png').default} />GitHub Actions</li>
  <li><a href="https://www.hashicorp.com/"><ThemedImage alt="" sources={{light: require('./assets/terraform-light.png').default, dark: require('./assets/terraform-dark.png').default}} />Terraform</a></li>
  <li><img alt="" src={require('./assets/amazon-eks.png').default} />Amazon EKS</li>
  <li><img alt="" src={require('./assets/amazon-ecs.png').default} />Amazon ECS</li>
  <li><img alt="" src={require('./assets/aws-codebuild.png').default} />AWS CodeBuild</li>
  <li><img alt="" src={require('./assets/bottlerocket.png').default} />Bottlerocket</li>
</ul>

No piloto ECS, o GitHub Actions coordenou as verificações do Terraform. EKS e Bottlerocket ilustram outros cenários. Para testes que exigem acesso à rede do cluster, uma opção de executor é o AWS CodeBuild.

<small className={styles.caption}>Terraform e seu logotipo são marcas da HashiCorp.</small>

## Sobre a decisão {#sobre-a-decisão}

<details id="contexto">
<summary>Por que testar no próprio módulo?</summary>

<span id="objetivo">Um exemplo versionado descreve como o consumidor chama o módulo. O teste registra o resultado que deve permanecer válido na próxima revisão.</span>

Quem mantém o módulo escolhe os casos, as entradas, os recursos críticos e as condições de limpeza. A central fornece uma interface comum de execução e confere se cada resultado corresponde à revisão e à tentativa em análise. Os mantenedores decidem o que integrar e publicar.

</details>

<details id="jornada-anterior-à-automação">
<summary>Onde a repetição manual pode introduzir erros?</summary>

Ao montar um consumidor à mão, é fácil alterar a origem do módulo e, ao mesmo tempo, mudar uma entrada. Se o plano mudar, fica difícil separar os dois efeitos.

```mermaid
flowchart TD
    S2A["Preparar o consumidor"] --> S2B["Registrar entradas e versões"]
    S2B --> S2C["Trocar a referência do módulo"]
    S2C --> S2D{"Outras entradas mudaram?"}
    S2D -->|Sim| S2E["Avaliar a migração separadamente"]
    S2D -->|Não| S2F["Comparar os planos"]
```

Reutilizar o mesmo exemplo reduz a ambiguidade. Quando o contrato muda, mantenha também o caso de migração e documente o ajuste exigido do consumidor.

</details>

<details id="entrega-de-valor">
<summary>Até onde vão as evidências públicas?</summary>

A central exercitou o fluxo com recursos sintéticos. O [piloto ECS](./piloto-ecs/index.md) avaliou a instalação e o upgrade de um cluster vazio. As [evidências da V1](./v1-fundacao-e-padronizacao/index.md#resultados-e-valor-entregue) delimitam o alcance desses resultados. Disponibilidade de aplicações, custo e tempo de revisão exigem medições próprias.

</details>

<details id="consequências-e-limites">
<summary>Quais decisões continuam com a equipe?</summary>

A equipe define a matriz aplicável, o orçamento do ambiente, a política de impacto e a recuperação após uma falha. Um caso com infraestrutura real requer isolamento e conferência do inventário. Um teste de continuidade requer uma carga observável durante a transição.

</details>

<details id="referências">
<summary>Referências de implementação</summary>

- [Central de certificação](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/README.md) · responsabilidades e limites de confiança.
- [Contratos do módulo ECS](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/tests/cluster.tftest.hcl) · exemplos com providers simulados.
- [Guia de adoção](./v3-expansao-e-adocao/index.md#guia-de-adocao) · critérios de entrada e de recuperação.

</details>

</div>
