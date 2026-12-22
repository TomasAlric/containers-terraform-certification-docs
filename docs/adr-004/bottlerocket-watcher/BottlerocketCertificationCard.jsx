import React from 'react';
import styles from './watcher.module.css';
import logo from '../assets/bottlerocket.png';

// Dados fictícios, sem consulta a sistemas ou envio de mensagens.
const coverage = [
  ['Aprovados', 10],
  ['Reprovados', 0],
  ['Pendentes', 0],
  ['Não executados', 0],
];

const groups = [
  ['ECS · EC2', 6, 6],
  ['EKS · Karpenter', 2, 2],
  ['EKS · Managed Node Group', 2, 2],
];

const gates = ['AMI Availability', 'Terraform Test', 'Runtime · Pytest', 'Identidade da AMI'];

function ApprovedRow({name}) {
  return (
    <div>
      <dt>{name}</dt>
      <dd><span className={styles.passed}>Aprovado</span> · Evidência</dd>
    </div>
  );
}

export default function BottlerocketCertificationCard() {
  return (
    <figure className={styles.card} aria-label="Exemplo fictício de certificação no Microsoft Teams">
      <figcaption>
        <strong>Containers Products</strong>
        <span lang="en">Continuous Infrastructure Certification</span>
      </figcaption>
      <div className={styles.product}>
        <img src={logo} width="64" height="64" alt="" />
        <div>
          <strong>Bottlerocket 1.2.3</strong>
          Certificação de runtime · Simulação
        </div>
      </div>
      <strong className={styles.verdict}>
        <span aria-hidden="true">✓</span> Certificação aprovada
      </strong>

      <section>
        <h3>Cobertura · 10 alvos previstos</h3>
        <dl className={styles.coverage}>
          {coverage.map(([label, count]) => (
            <div key={label}><dt>{label}</dt><dd>{count}</dd></div>
          ))}
        </dl>
      </section>

      <section>
        <h3 lang="en">Compatibility Matrix</h3>
        <dl className={styles.groups}>
          {groups.map(([name, planned, approved]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{planned} alvos previstos · {approved} aprovados</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h3 lang="en">Quality Gates</h3>
        <dl className={styles.rows}>
          {gates.map(name => <ApprovedRow key={name} name={name} />)}
        </dl>
      </section>

      <section>
        <h3 lang="en">Execution Details</h3>
        <dl className={styles.rows}>
          <div><dt>Kubernetes</dt><dd>1.32</dd></div>
          <div><dt>Arquiteturas</dt><dd>arm64, x86_64</dd></div>
          <div><dt>Regiões</dt><dd>us-east-1, eu-west-1</dd></div>
          <div><dt>Ambiente</dt><dd>Laboratório simulado</dd></div>
          <div><dt>Duração</dt><dd>45 min 00 s</dd></div>
        </dl>
        <ul className={styles.runs} aria-label="Execuções regionais">
          <li>Run eks (us-east-1)</li>
          <li>Run cluster (us-east-1)</li>
          <li>Run cluster (eu-west-1)</li>
          <li>Run eks (eu-west-1)</li>
        </ul>
        <div className={styles.ids}>
          <span>Certificação · [ID da campanha]</span>
          <span>Evento · [ID do evento]</span>
        </div>
      </section>

      <section>
        <h3 lang="en">Infrastructure Cleanup</h3>
        <strong className={styles.verdict}>
          <span aria-hidden="true">✓</span> DESTROYED · Destruição concluída
        </strong>
        <dl className={styles.rows}>
          <ApprovedRow name="Destroy" />
          <div><dt>Destroy Retry</dt><dd>Não executado</dd></div>
        </dl>
      </section>

      <footer>
        <span lang="en">Containers Products · Automated Certification</span>
        <ul className={styles.actions} aria-label="Exemplos de ações sem links">
          <li>Execução</li>
          <li>Notas oficiais</li>
          <li>PR no repo de imagens</li>
        </ul>
      </footer>
    </figure>
  );
}
