/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
module.exports = {
  adr: [{
    type: 'category',
    label: 'ADR-004 · Testes e certificação',
    link: {type: 'doc', id: 'adr-004/index'},
    collapsed: false,
    items: [
      'adr-004/v1-fundacao-e-padronizacao/index',
      'adr-004/v2-governanca-e-validacao-continua/index',
      'adr-004/v3-expansao-e-adocao/index',
      'adr-004/bottlerocket-watcher/index',
      'adr-004/piloto-ecs/index',
    ],
  }],
};
