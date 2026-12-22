---
title: Piloto ECS e runbook de certificação
sidebar_label: Piloto ECS
sidebar_position: 5
---

# Piloto ECS e runbook de certificação

O laboratório é um consumidor da central. Use-o para estudar o vínculo entre contrato, revisão candidata e release. Para registrar um resultado, indique o ambiente, a revisão e os cenários efetivamente executados.

| Ambiente | Evidência disponível | Limite |
|---|---|---|
| Central de referência | Instalação e upgrade com state local, seleção Git imutável, teste de integridade e gate de certificação. A suíte moderna usa Terraform 1.17.3, mocks e valida JUnit. | Evidência sintética. |
| Laboratório ECS | Contratos sem credenciais AWS, instalação e upgrade de cluster ECS vazio, aplicação do plano analisado e limpeza. Release v1.1.0 publicada após certificação acumulada e publicação supervisionada. | Cluster vazio. Execução de tarefas, serviços e continuidade de workloads exigem outra matriz. |
| Watcher neste portal | Exemplo visual da homologação de AMIs, com alvo, gate, evidência, resultado regional e limpeza. | A prévia usa dados ilustrativos. |
| Piloto organizacional | Adoção proposta com módulo, identidade, infraestrutura efêmera e políticas do ambiente autorizado. | Estado de implantação da Fase 4B indisponível nas referências autorizadas. |

Referências a revisões e registros públicos. [Central em a52ced2](https://github.com/TomasAlric/containers-terraform-certification/tree/a52ced224fd958eb352626ed42af4313c945d36e) · [Validação hospedada da central](https://github.com/TomasAlric/containers-terraform-certification/actions/runs/50145852214) · [Ciclo registrado no ECS Lab](https://github.com/TomasAlric/containers-modules-ecs-lab/actions/runs/50108069082) · [Release v1.1.0](https://github.com/TomasAlric/containers-modules-ecs-lab/releases/tag/v1.1.0).

## Prepare a instalação

1. Leia a política e a matriz do módulo. Identifique a estável, a revisão candidata, a suíte, os adaptadores, os casos obrigatórios e o procedimento de recuperação.
2. Fixe a revisão central por SHA. Gere o export em uma pasta nova com `python3 kit/export.py module --preview --output ./module-export`. Revise o conteúdo e preencha a identidade e as versões dos callers.
3. Confira os inputs, os locks de dependências e os cenários necessários. Mantenha o perfil legado quando a origem parametrizada do módulo exigir uma versão incompatível com os consumidores.
4. Qualifique o preview e a identificação da candidata em um PR de teste. A interpretação da evidência e as regras de integração precisam ser revisadas antes de vincular o resultado a um gate obrigatório.

A central documenta o conteúdo dos exports e o bootstrap dos workflows. [Instalação](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/docs/adoption/install.md) · [Integração de um módulo](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/docs/adoption/module-integration.md).

## Rode os contratos e confira o JUnit

Na raiz do clone do laboratório, use Git, Python 3 e Terraform 1.17.3 no `PATH`.

```bash
bash scripts/contracts.sh
```

A suíte instala dependências públicas fixadas e usa mocks de AWS e Time. Confira nomes, contagens, falhas e casos obrigatórios ignorados. Na pista de compatibilidade, registre se a revisão passou em `init` e `validate` ou se a matriz completa também foi executada.

Para a suíte moderna da central, use Terraform 1.17.3 e um diretório vazio de saída. [Contratos sem AWS e opções de mirror](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/validation/modern/README.md).

```bash
validation/modern/run.sh ./junit-local
```

## Certifique e encerre

| Etapa | Evidência de aceite |
|---|---|
| Greenfield | A candidata exata instala em uma raiz limpa e passa nos contratos da matriz. |
| Brownfield | O consumidor anterior atualiza desde a versão estável usando o mesmo state. Compare lineage e recursos críticos, analise o plano salvo e aplique apenas esse binário se a política admitir a mudança. |
| Convergência | Depois da aplicação, o plano esperado converge. Alteração exclusiva de output aparece separada de operações sobre recursos. |
| Limpeza | Registre o destroy e o inventário final da tentativa. Investigue resíduos, state inconclusivo ou falhas de remoção antes de aprovar. |
| Release | Confira a candidata, o gate, a decisão humana e a árvore integrada. Revalide tag, release e manifesto depois de publicar. |

Leitura complementar sobre os procedimentos. [Certificação do ECS Lab](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/docs/certificacao-ecs.md) · [Release supervisionada](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/docs/release-supervisionada.md).

## Se a tentativa falhar

1. Preserve o erro original. Identifique a candidata, o run e a tentativa. Se a base ou árvore mudar, recertifique a nova revisão.
2. Confirme se a tentativa anterior terminou e se o ambiente, o inventário e o state pertencem a ela. Em caso de divergência, interrompa a execução e investigue.
3. No ambiente autorizado, siga o procedimento de recuperação do módulo. Verifique a limpeza separadamente, mesmo com testes reprovados.
4. Em publicação parcial, confira a tag, o commit, a árvore e a release existentes antes de retomar o passo faltante. Preserve tags já publicadas.

[Recuperação no laboratório](https://github.com/TomasAlric/containers-modules-ecs-lab/blob/9f024b7814d5b82eb5397267daab148d058ec5fc/docs/recuperacao.md) · [Transição de publicação na central](https://github.com/TomasAlric/containers-terraform-certification/blob/a52ced224fd958eb352626ed42af4313c945d36e/docs/adoption/publication-transition.md).
