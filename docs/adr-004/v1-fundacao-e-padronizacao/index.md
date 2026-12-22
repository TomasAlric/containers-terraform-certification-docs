---
title: "V1 — Fundação e padronização"
description: "Escolha os testes de um módulo Terraform, examine as evidências e trate falhas ou sobras do ambiente temporário."
sidebar_label: "V1 — Fundação e padronização"
sidebar_position: 1
---

# V1 — Fundação e padronização

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import styles from '../fluxos.module.css';

<div className={styles.reading}>

Comece pela pergunta que precisa responder. Para saber se uma configuração é aceita, um teste local pode bastar. Para saber se uma tarefa inicia, é preciso observá-la em execução.

[Escolher um teste](#niveis-de-teste) · [Catálogo EKS e ECS](#catálogo-de-testes) · [Recuperar o ambiente](#recuperacao)

## 1. Prepare a mudança {#jornada-do-desenvolvedor}

Versione os casos em `tests/**` no módulo. Para uma funcionalidade, cubra a configuração anterior, uma nova opção e um valor inválido. Para um defeito, registre primeiro a falha e repita o mesmo caso com a correção. Consulte as [jornadas BUILD e RUN](../v2-governanca-e-validacao-continua/index.md#status-checks-e-codeowners) para preparar a revisão.

### O que cada teste comprova {#niveis-de-teste}

| Pergunta | Teste | Evidência procurada |
|---|---|---|
| A configuração é válida? | Estático | Formatação, tipos e referências aceitos pela CLI. |
| A regra de entrada funciona? | Unidade com mocks | Valor padrão observado e rejeição pela validação esperada. |
| Os componentes cooperam? | Integração sintética | O consumidor lê a saída e a automação detecta um relatório incompleto. |
| O recurso ficou como solicitado? | Contrato real | Atributos e identidade conferidos na API. |
| O serviço funciona? | Runtime | Uma requisição, tarefa ou operação de leitura e escrita tem o efeito esperado. |
| O consumidor consegue atualizar? | Upgrade | Impacto do plano, identidades antes e depois e novo plano sem alterações. |

<details id="antes-de-criar-um-ambiente">
<summary>Terraform Test, testes negativos e integração sintética</summary>

Um teste com `mock_provider` substitui as operações do provider por respostas controladas. Confira também os providers auxiliares e as configurações com alias. No caso negativo, use `expect_failures` para apontar a validação que precisa rejeitar a entrada. Uma falha de autenticação não demonstra rejeição pela regra de negócio.

Para avaliar a integração sem criar um cluster, conecte um consumidor de teste a um módulo sintético com `terraform_data`. Verifique a origem instalada, as saídas e a leitura do relatório. Esse cenário pode exercitar um ciclo real da CLI com state local, mas continua sem observar uma API de nuvem.

</details>

<details id="com-infraestrutura-real">
<summary>Quando testar o contrato, o runtime e a continuidade</summary>

- **Contrato real.** Compare a configuração enviada com o que o serviço devolveu. Uma estratégia de capacidade configurada ainda precisa ser exercitada por uma tarefa.
- **Runtime.** Em testes como código (TaaC), use por exemplo Pytest para iniciar uma carga de teste aprovada, verificar a resposta e registrar o resultado em JUnit. Limite a espera e capture o diagnóstico se a carga não ficar pronta.
- **Continuidade.** Faça requisições antes, durante e depois da troca. Defina previamente os limites de erro e latência. Um recurso com a mesma identidade pode ter sofrido uma interrupção.
- **Regressão.** Preserve a combinação que revelou a falha. Se o teste depender de uma condição rara, registre como saber se ela ocorreu. Sem essa confirmação, o resultado pode ser inconclusivo.

</details>

<details id="exemplo-transversal--estratégia-spot-de-um-asg">
<summary>Exemplo de escolha dos testes para uma mudança Spot no ASG</summary>

Para uma mudança na proporção de capacidade Spot de um Auto Scaling Group (ASG), valide os limites de entrada, confira a configuração no plano e identifique os tipos de instância efetivamente usados. Se a pergunta for sobre recuperação, reserve um ensaio específico com interrupção autorizada e uma carga observável. Esse exemplo amplia o escopo do piloto com cluster vazio.

</details>

## 2. Execute sob demanda {#workflow-dispatch}

No [módulo ECS de referência](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/scripts/contracts.sh), use Git, Python 3 e Terraform 1.17.3 na raiz de um clone revisado, sem credenciais de nuvem.

```bash
bash scripts/contracts.sh
```

O script verifica a formatação, executa testes do executor e do módulo e valida os relatórios JUnit. O primeiro `init` pode baixar dependências públicas. O uso de `-backend=false` por si só não impede chamadas do provider.

:::note[Compatibilidade da CLI]
A validação com Terraform 1.6.6 no wrapper ECS cobriu `init` e `validate`. A suíte moderna com mocks e JUnit usa Terraform 1.17.3. Registre os dois resultados separadamente.
:::

<details id="como-escolher-a-matriz">
<summary>Como escolher a matriz de EKS ou ECS</summary>

Escolha uma combinação de versão, modalidade de capacidade e configuração do consumidor que reproduza a mudança. Acrescente as variações que exercitam outro caminho do módulo. Por exemplo, uma regra para instâncias EC2 pede alvos EC2. Um teste exclusivo em Fargate deixa essa regra sem cobertura.

Se a pergunta for sobre a imagem de inicialização, use o exemplo do [Bottlerocket Watcher](../bottlerocket-watcher/index.md). Para comparar versões do código, escolha [instalação limpa ou upgrade](../v2-governanca-e-validacao-continua/index.md#certificação-de-upgrade-do-módulo).

</details>

<details id="ciclo-de-execução">
<summary>Do preflight ao fim da execução</summary>

No fluxo sob demanda do módulo, confira a revisão autorizada, a disponibilidade dos pré-requisitos, o escopo do ambiente e o responsável pela recuperação. Isole cada tentativa e impeça gravações concorrentes no mesmo state. No upgrade, mantenha o state da instalação estável até concluir a comparação.

```mermaid
flowchart TD
    A{"Escopo e estado confirmados?"}
    A -->|Não| B["Investigar antes de criar"]
    A -->|Sim| C(["Gerar e analisar plano"])
    C -->|Reprovado| D["Preservar diagnóstico"]
    C -->|Aprovado| E(["Aplicar plano salvo"])
    E -->|Falha parcial| F(["Limpar e inventariar"])
    E -->|Sucesso| G(["Validar contratos e runtime"])
    G -->|Sucesso ou falha| F
    F --> H{"Há resíduos ou dúvidas?"}
    H -->|Sim| I["Recuperar a tentativa"]
    H -->|Não| J["Registrar o encerramento"]
```

Se o cenário terminar na análise do plano, registre as verificações que ainda exigem execução. Em um upgrade com a base já criada, a reprovação do plano da candidata também exige [encerrar a base de teste](#recuperacao).

</details>

## 3. Confira os resultados {#logs-e-resultados}

Cruze os cenários solicitados com o JUnit da revisão e da tentativa atuais. Cada caso obrigatório precisa aparecer uma vez com o resultado esperado. Confira à parte se todos os recursos temporários foram removidos.

<details>
<summary>Como interpretar falhas, casos pulados e resultados inconclusivos</summary>

| Resultado | Próximo passo |
|---|---|
| Falha da asserção | Compare esperado e observado e execute novamente após a correção. |
| Erro de preparação | Resolva a dependência que impediu o teste. A hipótese segue em aberto. |
| Ausente, duplicado ou pulado | Confira a coleta do JUnit e a seleção dos casos. Bloqueie a aprovação se o caso era obrigatório. |
| Inconclusivo | Identifique o que impediu a medição. Um nó substituído antes de um teste de reinicialização é um exemplo. |
| Inaplicável | Explique a exclusão pelo contrato da modalidade escolhida. |

</details>

### Catálogo de testes {#catálogo-de-testes}

**Exemplos para projetar uma suíte.** As abas apresentam perguntas de teste por produto. Consulte o [piloto ECS](../piloto-ecs/index.md) para identificar o que foi executado de fato. Os ensaios com falhas induzidas exigem autorização e isolamento próprios.

<Tabs>
<TabItem value="eks" label="EKS">

Escolha entre nós gerenciados, capacidade provisionada pelo Karpenter e outros perfis conforme a hipótese.

<details>
<summary>Consultar os 17 grupos EKS</summary>

| Componente | O que observar | Cenário |
|---|---|---|
| Cluster | A API responde e os nós esperados ficam prontos. | Instalação |
| Complementos | DNS resolve nomes de serviços após uma troca de versão. | Upgrade |
| Imagem do nó | A imagem e a arquitetura efetivas correspondem à seleção. | Nós EC2 |
| Limites de recursos | O contêiner enxerga a cota de CPU e memória solicitada. | Carga limitada |
| Volume de bloco | Um pod recriado relê o conteúdo gravado em um volume. | EBS |
| Sistema de arquivos compartilhado | Dois pods acessam o mesmo arquivo com as permissões esperadas. | EFS |
| Endereçamento | Um novo pod recebe um endereço da faixa permitida. | Rede do pod |
| Política de rede | A conexão permitida funciona e a proibida falha pelo motivo esperado. | Isolamento |
| Seleção de capacidade | O nó criado satisfaz os requisitos do pod e do NodePool. | Karpenter |
| Elasticidade | A demanda cria capacidade e a remoção da carga libera o excedente. | Escala |
| Interrupção Spot | A carga volta a responder em capacidade substituta. | Ensaio autorizado |
| Permissões | A identidade de teste executa apenas as operações previstas. | Acesso |
| Confiança em certificados | O cliente aceita o certificado válido e rejeita uma cadeia inválida. | TLS |
| Serviço de referência | O endereço do serviço responde com o conteúdo da versão esperada. | HTTP |
| Aplicação | Uma transação de teste termina e pode ser consultada. | Integração |
| Reinicialização | O nó retorna à condição de pronto ou é substituído conforme o contrato. | Recuperação |
| Drenagem | A remoção planejada de um nó respeita os limites de indisponibilidade. | Manutenção |

</details>

</TabItem>
<TabItem value="ecs" label="ECS">

Diferencie as propriedades do cluster, a capacidade oferecida e o comportamento das tarefas em execução.

<details>
<summary>Consultar os 16 grupos ECS</summary>

| Componente | O que observar | Cenário |
|---|---|---|
| Capacidade | Os provedores associados e a estratégia padrão correspondem às entradas. | Cluster |
| Diagnóstico | Os recursos de observabilidade solicitados ficaram configurados. | Contrato |
| Imagem da instância | A AMI em uso corresponde à referência selecionada. | EC2 |
| Registro | O agente registra a instância com os atributos esperados. | EC2 |
| Volume | A tarefa grava e relê dados conforme o contrato de persistência. | Armazenamento |
| Tarefa de referência | A imagem inicia e responde à verificação de saúde. | Aplicação |
| Limite de memória | A tarefa informa a causa esperada ao exceder um limite controlado. | Ensaio autorizado |
| Metadados | A configuração de IMDSv2 é aplicada às instâncias previstas. | EC2 |
| Fargate | A tarefa é agendada com a capacidade solicitada e conclui o trabalho. | Execução |
| Escala gerenciada | Uma demanda pendente gera capacidade compatível. | ASG |
| Capacidade gerenciada | A tarefa recebe uma instância compatível com suas restrições. | Managed Instances |
| Logs | Um marcador emitido pela tarefa aparece no destino de teste. | Telemetria |
| Conectividade | O serviço responde somente pelas portas permitidas. | Rede |
| Agendas | A capacidade planejada muda na janela de teste correta. | ASG |
| Drenagem | O serviço recompõe as tarefas após retirar uma instância. | Manutenção |
| Inventário | Após a limpeza, não restam recursos da tentativa e os externos continuam intactos. | Encerramento |

</details>

</TabItem>
</Tabs>

## 4. Encerre ou recupere a execução {#recuperacao}

Identifique qual tentativa criou o ambiente. Confira a origem do state, os recursos sob gestão e o inventário da plataforma. Se houver dúvida de propriedade ou outra operação em andamento, interrompa a remoção e acione o responsável.

```mermaid
flowchart TD
    S2A{"A tentativa controla os recursos?"}
    S2A -->|Incerto| S2B["Investigar sem remover"]
    S2A -->|Sim| S2C{"Retenção autorizada?"}
    S2C -->|Sim| S2D["Registrar prazo e responsável"]
    S2D -->|Fim do prazo| S2A
    S2C -->|Não| S2E(["Executar limpeza"])
    S2E --> S2F{"State e inventário conferem?"}
    S2F -->|Sim, sem resíduos| S2G["Registrar limpeza concluída"]
    S2F -->|Falha ou dúvida| S2H["Recuperar e conferir novamente"]
    S2H --> S2A
```

<details>
<summary>Caminhos de retenção, destroy e recuperação</summary>

1. Preserve o erro, a revisão, a tentativa e os dados necessários à recuperação no ambiente autorizado.
2. Depois de uma interrupção, confirme se o processo anterior ainda escreve no state. Reconcilie o inventário com o que foi criado, inclusive em um apply parcial.
3. Use o procedimento de recuperação do módulo. Remova somente recursos sob responsabilidade da tentativa e confira o resultado do `destroy`.
4. Registre separadamente teste, limpeza e eventual intervenção. Um ambiente retido continua pendente. Uma recuperação bem-sucedida preserva o registro da falha inicial.

</details>

## Operação {#operação}

<details>
<summary>Acesso e proteção das evidências</summary>

Separe o contexto de contratos sem credenciais do executor autorizado para infraestrutura. Antes de aplicar um plano, confirme o conteúdo revisado e as permissões disponíveis. Mantenha state, planos binários e diagnósticos sensíveis no ambiente autorizado. Compartilhe somente o resumo necessário à revisão.

</details>

<details id="resultados-e-valor-entregue">
<summary>O que já foi demonstrado?</summary>

- [Suíte da central](https://github.com/TomasAlric/containers-terraform-certification/actions/runs/50145852214) · instalação, upgrade e verificação de evidências com recursos sintéticos.
- [Contratos do wrapper ECS](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/tests/cluster.tftest.hcl) · configuração padrão, ativação opcional de Spot, nome inválido e leitura simulada.
- [Ciclo com as tags do piloto ECS](https://github.com/TomasAlric/containers-modules-ecs-lab/actions/runs/50108069082) · infraestrutura de um cluster vazio. A execução de tarefas e a continuidade de aplicações precisam de testes próprios.

</details>

<details id="fechamento-da-v1">
<summary>Como concluir a revisão da V1?</summary>

Confira se a matriz corresponde ao consumidor avaliado, se cada caso obrigatório tem evidência válida e se o estado final foi comprovado. Registre a cobertura que falta e a recuperação disponível para o cenário antes de ampliá-lo.

</details>

[Visão geral](../index.md) · [Certificação na V2](../v2-governanca-e-validacao-continua/index.md) · [Adoção na V3](../v3-expansao-e-adocao/index.md) · [Bottlerocket](../bottlerocket-watcher/index.md)

</div>
