import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import {Card} from '../components/Card';
import styles from './home.module.css';

const docs = '/docs/adr-004';
const organization = 'https://github.com/TomasAlric';
const repositories = [
  {
    name: 'containers-terraform-certification-docs',
    title: 'Portal da ADR-004',
    description: 'Decisões, estratégia de testes, guias de adoção e runbooks.',
  },
  {
    name: 'containers-terraform-certification',
    title: 'Framework central',
    description: 'Workflows reutilizáveis, kit, políticas, gates e evidências agregadas.',
  },
  {
    name: 'containers-modules-ecs-lab',
    title: 'Laboratório ECS',
    description: 'Módulo consumidor com Terraform Test e cenários de instalação, upgrade e limpeza.',
  },
];

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout title="ADR-004 · Testes e certificação" description={siteConfig.tagline}>
      <main className={styles.main}>
        <header className={styles.hero}>
          <div className={styles.inner}>
            <Link to={docs} className={styles.eyebrow}>ADR-004</Link>
            <h1>{siteConfig.title}</h1>
            <p className={styles.tagline} lang="en">{siteConfig.tagline}</p>
            <p className={styles.lede}>
              Verifique se um módulo Terraform instala, se o consumidor consegue atualizar
              e se a execução encerrou os recursos temporários. Cada módulo mantém os testes.
              A automação compartilhada associa as evidências à revisão avaliada.
            </p>
            <div className={styles.links}>
              <Link className="button button--primary" to={docs}>Ler a ADR-004</Link>
              <Link className="button button--secondary" to={`${docs}/piloto-ecs`}>Ver o piloto ECS</Link>
            </div>
          </div>
        </header>

        <div className={styles.inner}>
          <section className={styles.section} aria-labelledby="jornada">
            <h2 id="jornada">Da mudança à release</h2>
            <ol className={styles.steps}>
              <li><strong>Testar o módulo</strong><span>Valide entradas, contratos e regressões no PR.</span></li>
              <li><strong>Certificar a candidata</strong><span>Teste instalação e upgrade desde a estável. Verifique state e limpeza.</span></li>
              <li><strong>Revisar a composição</strong><span>Confira a prova da árvore acumulada antes de autorizar a release.</span></li>
            </ol>
            <Link to={`${docs}/v2-governanca-e-validacao-continua#release-please`}>Como funciona o Release PR</Link>
          </section>

          <section className={styles.section} aria-labelledby="repositorios">
            <h2 id="repositorios">Onde cada parte vive</h2>
            <div className={styles.grid}>
              {repositories.map(({name, title, description}) => (
                <Card key={name}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <Link href={`${organization}/${name}`}>{name}</Link>
                </Card>
              ))}
            </div>
          </section>

          <section className={styles.section} aria-labelledby="watcher">
            <div className={styles.panel}>
              <h2 id="watcher">Bottlerocket Watcher</h2>
              <p>
                Explore a elegibilidade por combinação, a certificação regional das imagens
                e a prévia de notificação no Teams.
              </p>
              <Link to={`${docs}/bottlerocket-watcher`}>Ver a jornada da AMI e o card</Link>
            </div>
          </section>
        </div>
      </main>
    </Layout>
  );
}
