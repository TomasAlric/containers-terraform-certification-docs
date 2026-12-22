import React, {useState} from 'react';
import styles from './release.module.css';

// Exemplos didáticos fixos. Não consultam commits nem calculam a versão do repositório.
const patch = {tipo: 'PATCH', versao: 'v7.0.1'};
const minor = {tipo: 'MINOR', versao: 'v7.1.0'};
const major = {tipo: 'MAJOR', versao: 'v8.0.0'};
const impactos = [major, minor, patch];
const exemplos = [
  {id: 'A', commit: 'fix: preservar tags', efeito: 'Corrige a perda das tags do consumidor.', impacto: patch},
  {id: 'B', commit: 'feat: adicionar fargate_weight', efeito: 'O peso é opcional e mantém o padrão 1.', impacto: minor},
  {id: 'C', commit: 'fix: respeitar retenção de logs', efeito: 'Volta a aplicar o prazo configurado.', impacto: patch},
  {id: 'D', commit: 'feat!: remover cluster_arn', efeito: 'Quem usa a saída precisa adaptar o código.', impacto: major},
];

function proposta(mudancas) {
  return impactos.find(impacto => mudancas.some(item => item.impacto === impacto));
}

export default function SemVerDemo() {
  const [ids, selecionar] = useState(exemplos.map(item => item.id));
  const selecionados = exemplos.filter(item => ids.includes(item.id));
  const resultado = proposta(selecionados);

  function alternar(id) {
    selecionar(atuais => atuais.includes(id)
      ? atuais.filter(item => item !== id)
      : [...atuais, id]);
  }

  return (
    <fieldset className={styles.demo}>
      <legend>Simulação local · estável v7.0.0</legend>
      {exemplos.map(({id, commit, efeito, impacto}, i) => {
        const ativo = ids.includes(id);
        const acumulado = exemplos.slice(0, i + 1).filter(item => ids.includes(item.id));
        return (
          <label key={id} className={styles.option}>
            <input type="checkbox" checked={ativo} onChange={() => alternar(id)} />
            <span className={styles.commit}><b>{id}</b> {commit}</span>
            <span className={styles.effect}>{efeito}</span>
            <span className={styles.single}>Individual · {impacto.tipo} {impacto.versao}</span>
            <span className={styles.bump}>
              {ativo ? <>
                <span className={styles.a11y}>Proposta acumulada </span>
                <span>{acumulado.map(item => item.id).join(' + ')}</span>
                <strong>{proposta(acumulado).versao}</strong>
              </> : 'Fora da main'}
            </span>
          </label>
        );
      })}
      <div className={styles.result} role="status" aria-atomic="true">
        <span>{resultado ? 'Release PR · ' + selecionados.map(item => item.id).join(' + ') : 'Sem mudanças integradas'}</span>
        <strong>{resultado ? resultado.tipo + ' · ' + resultado.versao : 'Sem proposta'}</strong>
      </div>
    </fieldset>
  );
}
