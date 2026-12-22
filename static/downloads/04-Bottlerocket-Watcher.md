# Bottlerocket Watcher — Homologação de AMIs

**Exemplo sintético para revisão.** O Watcher seleciona imagens de máquina (AMIs) Bottlerocket. Os módulos EKS e ECS executam os cenários e encerram seus ambientes. A validação de um cluster ECS vazio no laboratório não comprova o funcionamento de uma AMI em nós EC2.

## Quando testar?

Consulte as [releases do Bottlerocket](https://github.com/bottlerocket-os/bottlerocket/releases). Ignore rascunhos e pré-releases. Confirme também a AMI no AWS Systems Manager Parameter Store para a versão, a variante, a arquitetura e a região escolhidas.

| Release estável | AMI disponível | Decisão |
|---|---|---|
| Sim | Sim | Verificar compatibilidade e pendências. |
| Sim | Não | Aguardar a AMI. |
| Não | Sim | Aguardar a release estável. |
| Não | Não | Encerrar sem iniciar uma campanha. |

Uma consulta que falhou é inconclusiva. Verifique cada região separadamente. Selecione a última estável pendente ou uma janela delimitada, como as três estáveis mais recentes. Remova combinações já certificadas e fixe a seleção antes dos testes.

## Como avaliar a campanha?

O exemplo usa duas plataformas e duas regiões. Cada plataforma precisa passar na primeira região para avançar à segunda. A aprovação exige quatro recibos válidos da mesma campanha.

```mermaid
flowchart TD
    A["Release estável E AMI disponível"] --> B["Selecionar pendências e fixar matriz"]
    B --> C["EKS · us-east-1"]
    B --> D["ECS · us-east-1"]
    C -->|Aprovada| E["EKS · eu-west-1"]
    D -->|Aprovada| F["ECS · eu-west-1"]
    C -->|Falha| G["Bloquear atualização"]
    D -->|Falha| G
    E --> H{"Quatro recibos válidos?"}
    F --> H
    H -->|Não| G
    H -->|Sim| I["Propor atualização do inventário"]
    I --> J["Comunicar resultado"]
    G --> J
    I -->|Revisão e integração| K["Confirmar distribuição"]
```

Em cada módulo, verifique os pré-requisitos antes de criar recursos. Use o Terraform Test para contratos e testes de runtime com Pytest para comparar a imagem prevista com a imagem em uso.

- **EKS.** Confira os nós dos Managed Node Groups. No Karpenter, observe a seleção da EC2NodeClass e a instância de um novo NodeClaim.
- **ECS sobre EC2.** Confira o registro das instâncias no cluster e a AMI de cada host.
- **Evidências.** Compare os casos obrigatórios de cada alvo com o JUnit. Relacione versão, revisão, matriz, região e tentativa. Registre a limpeza e confira o inventário final.

## Como a certificação aparece no Teams

O GitHub Actions pode consolidar os testes, a limpeza e o resultado da abertura do PR de imagens, quando aplicável. Uma integração com Power Automate pode enviar um Adaptive Card ao Microsoft Teams.

**Mensagem fictícia.** As quatro execuções regionais cobrem dez alvos em três grupos. Os valores ilustram a estrutura do aviso. Não há links operacionais.

### Containers Products

Continuous Infrastructure Certification

**Bottlerocket 1.2.3**  
Certificação de runtime · Simulação

**Certificação aprovada**

### Cobertura · 10 alvos previstos

| Resultado | Alvos |
|---|---|
| Aprovados | 10 |
| Reprovados | 0 |
| Pendentes | 0 |
| Não executados | 0 |

### Compatibility Matrix

- ECS · EC2 — 6 alvos previstos · 6 aprovados
- EKS · Karpenter — 2 alvos previstos · 2 aprovados
- EKS · Managed Node Group — 2 alvos previstos · 2 aprovados

### Quality Gates

- AMI Availability · Aprovado · Evidência
- Terraform Test · Aprovado · Evidência
- Runtime · Pytest · Aprovado · Evidência
- Identidade da AMI · Aprovado · Evidência

### Execution Details

- Kubernetes · 1.32
- Arquiteturas · arm64, x86_64
- Regiões · us-east-1, eu-west-1
- Ambiente · Laboratório simulado
- Duração · 45 min 00 s

1. Run eks (us-east-1)
2. Run cluster (us-east-1)
3. Run cluster (eu-west-1)
4. Run eks (eu-west-1)

Certificação · [ID da campanha]  
Evento · [ID do evento]

### Infrastructure Cleanup

**DESTROYED · Destruição concluída**

- Destroy · Aprovado · Evidência
- Destroy Retry · Não executado

Containers Products · Automated Certification

Execução · Notas oficiais · PR no repo de imagens

## Como tratar uma falha?

Preserve a falha original. Antes de remover recursos, confirme a propriedade e o estado da tentativa. Em caso de criação parcial, falha de destruição ou inventário inconclusivo, siga o procedimento de recuperação e repita o inventário.

O campo DESTROYED descreve a destruição. Confirme a ausência de resíduos no inventário. A remoção dos recursos não reverte um teste reprovado.

## Quando a imagem chega ao consumidor?

1. **Disponível para testes.** A release estável e a imagem correspondente estão disponíveis.
2. **Certificada.** A campanha passou. Um PR pode propor a atualização do inventário mantendo as versões anteriores.
3. **Distribuída.** Após revisão e integração, confira a versão nos destinos de distribuição, como S3 ou SSM.

A certificação de uma imagem e a publicação do módulo Terraform têm decisões próprias.

**Leitura complementar** · Fundação e padronização · Governança e validação contínua.
