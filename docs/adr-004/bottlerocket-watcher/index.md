---
title: "Bottlerocket Watcher — Homologação de AMIs"
description: "Como selecionar uma imagem Bottlerocket, avaliar os alvos de EKS e ECS e separar a certificação da distribuição."
sidebar_label: "Bottlerocket Watcher"
sidebar_position: 4
---

# Bottlerocket Watcher — Homologação de AMIs

import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from '../fluxos.module.css';
import flow from './watcher.module.css';
import BottlerocketCertificationCard from './BottlerocketCertificationCard';
import PowerAutomate from '../assets/power-automate.svg';
import ChatLight from '../assets/teams-chat-Light.svg';
import ChatDark from '../assets/teams-chat-Grey.svg';

<div className={styles.reading}>

**Exemplo de referência.** O Watcher seleciona uma imagem de máquina (AMI) Bottlerocket e coordena os testes nos módulos EKS e ECS. Cada módulo cria e encerra o próprio ambiente usando o [ciclo da V1](../v1-fundacao-e-padronizacao/index.md#ciclo-de-execução).

O laboratório ECS demonstrou a certificação do módulo com um cluster vazio. A campanha de AMIs desta página é **sintética**. Os resultados do laboratório não comprovam o comportamento de nós EC2 nem de cargas de trabalho.

[Elegibilidade](#elegibilidade) · [Testes e recibos](#campanha) · [Teams](#comunicacao) · [Falhas](#falha) · [Distribuição](#decisao-da-imagem)

<figure className={flow.map} aria-label="Exemplo de avaliação de uma AMI em duas regiões">
<div className={flow.schedule}>
  <div><img alt="" src={require('../assets/ghactions-logo.png').default} /><strong>GitHub Actions</strong></div>
  <div><strong>Consulta agendada</strong></div>
  <div>ou disparo manual</div>
</div>
<div className={flow.entry}>O Watcher verifica a disponibilidade para cada alvo.</div>
<div className={flow.sources}>
  <div><img alt="" src={require('../assets/bottlerocket.png').default} /><span><strong>GitHub Releases</strong>Release estável</span></div>
  <b>E</b>
  <div><img alt="" src={require('../assets/aws-systems-manager.png').default} /><span><strong>SSM Parameter Store</strong>AMI disponível</span></div>
</div>
<div className={flow.bridge}><strong>Selecionar as combinações pendentes</strong>Sem pendências, encerrar a consulta sem criar clusters.</div>
<div className={flow.matrix}>
<div className={flow.step}>Módulos · verificar, criar, testar e limpar</div>

```mermaid
---
config:
  flowchart:
    nodeSpacing: 20
    rankSpacing: 24
    padding: 8
---
flowchart TD
    accTitle: Duas trilhas regionais de exemplo
    accDescr: Cada plataforma começa em us-east-1 e avança para eu-west-1 somente quando sua primeira execução passa.
    A(["EKS · us-east-1"]) -->|Se aprovada| B(["EKS · eu-west-1"])
    C(["ECS · us-east-1"]) -->|Se aprovada| D(["ECS · eu-west-1"])
```

</div>
<div className={flow.bridge}><strong>Os quatro recibos da campanha comprovam os testes e a limpeza?</strong></div>
<div className={flow.decisions}>
  <div><strong>Sim · propor atualização</strong>Abrir um PR se o inventário de imagens precisar mudar.</div>
  <div><strong>Não · bloquear atualização</strong>Investigar a falha e manter a imagem anterior.</div>
</div>
<div className={flow.destinations}>
  <div><strong>Comunicar o resultado</strong>Informar os testes, a limpeza e a situação do PR, quando houver.</div>
  <div><strong>Distribuir a imagem</strong>Após a revisão e a integração do PR, confirmar a atualização nos destinos.</div>
</div>
</figure>

## Quando uma AMI pode ser testada? {#elegibilidade}

Consulte as [releases oficiais do Bottlerocket](https://github.com/bottlerocket-os/bottlerocket/releases) e exclua rascunhos e pré-releases. No **AWS Systems Manager Parameter Store**, procure a AMI da mesma versão, variante, arquitetura e região. Encontrar a imagem em uma região não comprova sua disponibilidade na outra.

`eligible = stable_release AND ssm_ami_available`

| Release estável | AMI no SSM | Próximo passo |
|---|---|---|
| Sim | Sim | Conferir compatibilidade e pendências. |
| Sim | Não | Aguardar a imagem da combinação. |
| Não | Sim | Aguardar a release estável. |
| Não | Não | Encerrar a consulta sem candidata. |

Se a consulta falhar, registre o resultado como inconclusivo. Antes de iniciar outra campanha, verifique se a mesma combinação já tem certificação válida.

<details>
<summary>Como escolher e manter a janela de versões</summary>

Uma campanha pode avaliar apenas a estável mais recente ainda pendente. Para estudar uma janela maior, considere, por exemplo, as três estáveis mais recentes e exclua as combinações já certificadas. Fixe a seleção antes dos testes. Reserve novas releases para outra campanha.

Cada módulo confere os pré-requisitos antes de criar recursos. Para EKS, inclua a compatibilidade com a versão de Kubernetes escolhida.

</details>

## O que aprova a campanha? {#campanha}

Neste exemplo, EKS e ECS avançam de forma independente. Se o EKS falhar na primeira região, sua segunda execução fica bloqueada. O resultado do ECS não substitui essa prova.

O **Terraform Test** valida contratos de configuração. Testes de runtime com **Pytest** podem observar os alvos criados e comparar a imagem em uso com a seleção original. Consulte também o [catálogo de testes da V1](../v1-fundacao-e-padronizacao/index.md#catálogo-de-testes).

<div className={styles.compare}>
<div>

<strong><img className={flow.service} alt="" src={require('../assets/amazon-eks.png').default} />Amazon EKS</strong>

Em Managed Node Groups, confira a imagem, a versão do sistema e a saúde dos nós. No Karpenter, compare a seleção da `EC2NodeClass` com a instância criada a partir de um novo `NodeClaim`.

</div>
<div>

<strong><img className={flow.service} alt="" src={require('../assets/amazon-ecs.png').default} />Amazon ECS</strong>

No ECS sobre EC2, confira o registro das instâncias no cluster e a AMI de cada instância. Essa verificação cobre os hosts EC2 selecionados. Fargate exige outro tipo de teste.

</div>
</div>

<details>
<summary>O que conferir nos recibos e no inventário</summary>

- Relacione a versão, a revisão do módulo, a matriz, a região e a tentativa de cada execução à mesma campanha.
- Compare o JUnit com os casos obrigatórios de cada alvo. Investigue resultados ausentes, duplicados, ignorados ou reprovados.
- Confira a destruição pelo estado e pelo inventário independente. Registre separadamente uma eventual recuperação.

</details>

## Como a certificação aparece no Teams {#comunicacao}

Uma integração pode reunir testes e limpeza no GitHub Actions, incluir o resultado da abertura do PR quando aplicável e usar o <PowerAutomate className={flow.service} aria-hidden="true" focusable="false" />Power Automate para enviar um Adaptive Card ao <ChatLight className={flow.service + ' ' + flow.light} aria-hidden="true" focusable="false" /><ChatDark className={flow.service + ' ' + flow.dark} aria-hidden="true" focusable="false" />Microsoft Teams.

**Mensagem fictícia.** Quatro execuções regionais cobrem dez alvos em três grupos. Versões, duração, resultados e regiões ilustram o formato. Os rótulos de evidências e ações são estáticos.

<BottlerocketCertificationCard />

## Como tratar uma falha? {#falha}

Preserve a causa original. Se houver criação parcial, falha no destroy ou inventário inconclusivo, siga a [recuperação da V1](../v1-fundacao-e-padronizacao/index.md#recuperacao). Confirme a propriedade dos recursos antes de removê-los e vincule o resultado à tentativa correspondente.

<details id="dois-resultados-com-limpeza-confirmada">
<summary>Dois exemplos de como interpretar a limpeza</summary>

- **Testes aprovados e destruição concluída.** Confira o inventário antes de encerrar. O campo `DESTROYED` descreve a destruição. O campo `Destroy Retry` indica se houve nova tentativa.
- **Imagem divergente e limpeza concluída.** Mantenha a reprovação do alvo mesmo após remover os recursos. Corrija a causa e obtenha novas evidências para a matriz afetada.

</details>

## Quando o consumidor recebe a imagem? {#decisao-da-imagem}

1. **Disponível para testes.** A release é estável e a AMI está disponível para a combinação escolhida.
2. **Certificada.** Os resultados exigidos passaram. O PR de imagens propõe a atualização do inventário e preserva as versões anteriores.
3. **Distribuída.** Depois da revisão e da integração do PR, confirme a versão efetivamente disponível no canal de distribuição, como <img className={flow.service} alt="" src={require('../assets/amazon-s3.png').default} />Amazon S3 ou SSM.

O aviso ao time e a abertura do PR não comprovam a distribuição. A publicação de uma versão do módulo Terraform segue a [jornada da V2](../v2-governanca-e-validacao-continua/index.md#release-please).

[Visão geral](../index.md) · [Fluxos](../index.md#qual-fluxo-eu-preciso) · [Executar no módulo](../v1-fundacao-e-padronizacao/index.md#workflow-dispatch) · [Relação com a V2](../v2-governanca-e-validacao-continua/index.md#bottlerocket-watcher)

<a href={useBaseUrl('/downloads/04-Bottlerocket-Watcher.md')} download>Baixar exemplo em Markdown</a>

</div>
