// @ts-check
const {themes: prismThemes} = require('prism-react-renderer');

const repository = 'https://github.com/TomasAlric/containers-terraform-certification-docs';
const central = 'https://github.com/TomasAlric/containers-terraform-certification';
const lab = 'https://github.com/TomasAlric/containers-modules-ecs-lab';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Containers Terraform Certification',
  tagline: 'Infrastructure Testing, Validation and Release Certification',
  url: 'https://tomasalric.github.io',
  baseUrl: process.env.DOCUSAURUS_BASE_URL || '/containers-terraform-certification-docs/',
  trailingSlash: true,
  organizationName: 'TomasAlric',
  projectName: 'containers-terraform-certification-docs',
  favicon: 'img/mark.svg',
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onBrokenMarkdownLinks: 'throw',
  i18n: {defaultLocale: 'pt-BR', locales: ['pt-BR']},
  markdown: {mermaid: true},
  themes: ['@docusaurus/theme-mermaid'],
  plugins: [
    ['docusaurus-lunr-search', {languages: ['pt'], maxHits: 7}],
  ],
  presets: [
    ['classic', {
      docs: {sidebarPath: require.resolve('./sidebars.js')},
      blog: false,
      theme: {customCss: require.resolve('./src/css/custom.css')},
    }],
  ],
  themeConfig: {
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'Containers Terraform Certification',
      logo: {src: 'img/mark.svg', alt: 'Página inicial'},
      items: [
        {type: 'docSidebar', sidebarId: 'adr', label: 'ADR-004', position: 'left'},
        {to: '/docs/adr-004/piloto-ecs', label: 'Piloto ECS', position: 'left'},
        {type: 'search', position: 'right'},
      ],
    },
    footer: {
      links: [{
        title: 'Documentação',
        items: [
          {label: 'Visão geral da ADR-004', to: '/docs/adr-004'},
          {label: 'Bottlerocket Watcher', to: '/docs/adr-004/bottlerocket-watcher'},
        ],
      }, {
        title: 'Repositórios',
        items: [
          {label: 'Portal da ADR-004', href: repository},
          {label: 'Framework central', href: central},
          {label: 'Laboratório ECS', href: lab},
        ],
      }],
    },
    prism: {theme: prismThemes.github, darkTheme: prismThemes.dracula},
    mermaid: {theme: {light: 'neutral', dark: 'dark'}},
  },
};

module.exports = config;
