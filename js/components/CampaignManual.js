import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import React from 'react';
// js/components/CampaignManual.js
import { AudioManager } from '../AudioManager.js';

const { useState, useEffect } = React;

// Conteúdo Base Oficial D&D 5e (Adaptado em Português)
const DEFAULT_MANUAL_SECTIONS = [
  {
    id: 'fundamentos',
    title: '🎲 Fundamentos & Atributos',
    category: 'regras',
    icon: '🎲',
    content: `### Como Jogar
Toda ação arriscada no RPG é resolvida com o teste de um d20:
**Resultado = 1d20 + Modificador de Atributo + Bônus de Proficiência (se aplicável)**

* **CD (Classe de Dificuldade):** O mestre define a dificuldade:
  - Fácil: CD 10
  - Médio: CD 15
  - Difícil: CD 20
  - Muito Difícil: CD 25
  - Quase Impossível: CD 30

### Os Seis Atributos
* **FOR (Força):** Poder físico, atletismo, capacidade de carga e dano corpo a corpo.
* **DES (Destreza):** Agilidade, reflexos, iniciativa, furtividade e ataques à distância.
* **CON (Constituição):** Vigor, vitalidade, pontos de vida e resistência a venenos.
* **INT (Inteligência):** Memória, raciocínio lógico, arcanismo, história e investigação.
* **SAB (Sabedoria):** Percepção ambiental, intuição, sobrevivência e força de vontade.
* **CAR (Carisma):** Magnetismo pessoal, persuasão, intimidação, engano e liderança.

### Vantagem e Desvantagem
* **Vantagem:** Role 2d20 e use o **maior** resultado.
* **Desvantagem:** Role 2d20 e use o **menor** resultado.`,
  },
  {
    id: 'racas',
    title: '🧝 Raças do Multiverso',
    category: 'personagens',
    icon: '🧝',
    content: `### Raças Básicas e Características
* **Humano:** Versáteis e ambiciosos. Ganham +1 em todos os atributos (ou +1 em dois atributos, uma perícia e um talento extra na regra variante).
* **Elfo:** Graça sobrenatural, vivem mais de 700 anos. Visão no Escuro (18m), Transe (meditam 4h em vez de dormir), Ancestral Feérico (vantagem contra ser encantado, imune a sono mágico).
  - *Alto Elfo:* +1 INT, um truque de mago.
  - *Elfo da Floresta:* +1 SAB, deslocamento 10,5m, camuflagem na natureza.
  - *Drow:* +1 CAR, Visão no Escuro Superior (36m), Sensibilidade à Luz Solar, Magia Drow.
* **Anão:** Resistentes como a pedra. Visão no Escuro (18m), Resiliência Anã (vantagem contra veneno e resistência a dano de veneno), Proficiência com Ferramentas.
  - *Anão da Colina:* +1 SAB, +1 PV por nível extra.
  - *Anão da Montanha:* +2 FOR, proficiência em armaduras leves e médias.
* **Halfling:** Pequenos, ágeis e corajosos. Sortudo (se tirar 1 natural no d20, pode rerrolar), Bravura (vantagem contra medo), Agilidade Halfling (move através de criaturas maiores).
  - *Pés Leves:* +1 CAR, furtividade natural atrás de criaturas maiores.
  - *Robusto:* +1 CON, resistência a venenos.
* **Draconato:** Sangue de dragão antigo. +2 FOR, +1 CAR. Escolha um ancestral dracônico (Fogo, Gelo, Relâmpago, Ácido ou Veneno). Possui Arma de Sopro devastadora e Resistência ao dano correspondente.
* **Gnomo:** Curiosos e inventivos. +2 INT. Esperteza Gnômica (vantagem em testes de resistência de INT, SAB e CAR contra magias), Visão no Escuro (18m).
* **Meio-Elfo:** O melhor de dois mundos. +2 CAR e +1 em outros dois atributos à escolha. Ancestral Feérico e proficiência em 2 perícias livres.
* **Meio-Orc:** Força bruta e tenacidade. +2 FOR, +1 CON. Visão no Escuro, Ameaçador (Intimidação), Resiliência Implacável (ao cair a 0 PV, fica com 1 PV uma vez por descanso longo), Ataques Selvagens (dado de dano crítico adicional).
* **Tiefling:** Marcados pelo sangue infernal. +2 CAR, +1 INT. Visão no Escuro, Resistência a Fogo, Legado Infernal (Truque Taumaturgia, e conforme sobe de nível: Repreensão Infernal e Escuridão).`,
  },
  {
    id: 'classes',
    title: '⚔️ Classes de Personagem',
    category: 'personagens',
    icon: '⚔️',
    content: `### As Doze Classes Heroicas
* **Bárbaro (d12 PV):** Guerreiro primal alimentado pela cólera. Fúria (bônus de dano e resistência a dano físico), Defesa sem Armadura (10 + DES + CON), Ataque Imprudente.
* **Bardo (d8 PV):** Artista da magia e mestre do improviso. Inspiração de Bardo (concede dados de bônus aos aliados), Conjurador de Carisma, Canção de Descanso.
* **Clérigo (d8 PV):** Campeão dos deuses. Canalizar Divindade, Magias Divinas preparadas com Sabedoria, Domínios (Vida, Tempestade, Guerra, Luz, etc.).
* **Druida (d8 PV):** Guardião do equilíbrio natural. Magia da Natureza, Forma Selvagem (transforma-se em bestas e animais para combate ou exploração).
* **Guerreiro (d10 PV):** Especialista tático em armas e combate. Retomar o Fôlego (cura instantânea com 1d10+nível), Surto de Ação (ação extra no turno), Estilos de Luta, Críticos aprimorados.
* **Ladino (d8 PV):** Furtivo, letal e engenhoso. Ataque Furtivo (dano adicional devastador ao atacar com vantagem ou aliado adjacente), Ação Astuta (Correr, Desengajar ou Esconder como Ação Bônus).
* **Mago (d6 PV):** Estudioso da teia arcana. Grimório pessoal, maior variedade de magias, Recuperação Arcana em descanso curto, Escolas Arcanas.
* **Monge (d8 PV):** Mestre das artes marciais e canalizador de Ki. Golpes Desarmados, Defesa sem Armadura (10 + DES + SAB), Rajada de Golpes, Passo do Vento.
* **Paladino (d10 PV):** Guerreiro sagrado juramentado. Sentido Divino, Cura pelas Mãos, Destruição Divina (Smite: consome espaços de magia para adicionar dano radiante massivo), Auras de Proteção.
* **Patrulheiro (d10 PV):** Rastreador e caçador implacável das fronteiras selvagens. Inimigo Favorito, Explorador Natural, ataques múltiplos e magias de caça.
* **Feiticeiro (d6 PV):** Magia viva correndo nas veias. Pontos de Feitiçaria, Metamagia (acelera, prolonga ou duplica magias), Linhagens (Dracônica, Magia Selvagem).
* **Bruxo (d8 PV):** Pactuante com entidades cósmicas ou abissais. Espaços de magia limitados mas que sempre conjuram no nível máximo e voltam em descanso curto, Rajada Mística (Eldritch Blast), Invocações Místicas.`,
  },
  {
    id: 'combate',
    title: '🛡️ Regras de Combate & Ações',
    category: 'regras',
    icon: '🛡️',
    content: `### A Estrutura do Turno de Combate
Em cada rodada de combate (que dura cerca de 6 segundos no mundo do jogo), você pode realizar:
1. **Seu Deslocamento:** Pode andar até seu limite e dividir o movimento antes e depois de ações.
2. **Uma Ação Principal:**
   - **Atacar:** Ataque corpo a corpo ou à distância.
   - **Conjurar Magia:** Se o tempo de conjuração for 1 ação.
   - **Disparada (Dash):** Dobra seu deslocamento na rodada.
   - **Desengajar (Disengage):** Seu movimento não provoca ataques de oportunidade pelo restante do turno.
   - **Esquivar (Dodge):** Ataques contra você têm desvantagem e seus testes de DES têm vantagem.
   - **Ajudar (Help):** Concede vantagem a um aliado em um teste ou ataque.
   - **Esconder-se (Hide):** Teste de Furtividade contra a Percepção Passiva dos inimigos.
   - **Preparar (Ready):** Prepara uma reação engatilhada por um evento ("Se o orc passar pela porta, eu atiro").
   - **Usar Objeto:** Beber uma poção, puxar uma alavanca ou interagir com um mecanismo complexo.
3. **Uma Ação Bônus (se possuir uma habilidade que a use):** Ex: Ação Astuta do ladino, magias rápidas como *Palavra Curativa*, ataque com segunda arma leve.
4. **Uma Reação por rodada:** Acionada fora do seu turno. Ex: Ataque de Oportunidade (quando um inimigo sai do seu alcance sem desengajar) ou magia *Escudo Arcano*.

### Cobertura
* **Meia Cobertura (+2 na CA e testes de DES):** Ex: Atrás de um muro baixo ou criatura.
* **Três Quartos de Cobertura (+5 na CA e testes de DES):** Ex: Grade de ferro, fresta de flecha.
* **Cobertura Total:** Não pode ser alvo direto de ataques ou magias que exijam linha de visão.

### Morte & Descanso
* **0 Pontos de Vida:** O personagem cai inconsciente e começa a fazer Testes contra a Morte no início de seus turnos:
  - Role 1d20: 10 ou mais = Sucesso; 9 ou menos = Falha.
  - 3 Sucessos = Estabilizado (continua inconsciente com 0 PV).
  - 3 Falhas = MORTE do personagem.
  - 1 Natural = Conta como 2 falhas!
  - 20 Natural = O herói desperta imediatamente com 1 PV!
* **Dano Excessivo:** Se o dano que te levar a 0 PV exceder seu PV Máximo, é Morte Instantânea.
* **Descanso Curto (1 hora):** Permite gastar Dados de Vida (rolar DV + CON) para recuperar PV.
* **Descanso Longo (8 horas):** Recupera todos os PVs perdidos e metade do total de Dados de Vida.`,
  },
  {
    id: 'condicoes',
    title: '🧪 Condições & Efeitos de Estado',
    category: 'regras',
    icon: '🧪',
    content: `### Glossário de Condições
* **Amedrontado (Frightened):** Desvantagem em testes de habilidade e jogadas de ataque enquanto a fonte do medo estiver em linha de visão. Não pode se aproximar voluntariamente da fonte.
* **Agarrado (Grappled):** Deslocamento reduzido a 0.
* **Atordoado (Stunned):** Incapacitado, não pode se mover, fala com dificuldade. Falha automaticamente em testes de FOR e DES. Ataques contra têm vantagem.
* **Caído (Prone):** Apenas rasteja (metade do deslocamento). Ataques corpo a corpo contra ele têm vantagem; ataques à distância têm desvantagem.
* **Cego (Blinded):** Falha automática em testes que exigem visão. Ataques contra têm vantagem; seus ataques têm desvantagem.
* **Encantado (Charmed):** Não pode atacar quem o encantou. O encantador tem vantagem em testes sociais com o alvo.
* **Envenenado (Poisoned):** Desvantagem em jogadas de ataque e testes de habilidade.
* **Impedido (Restrained):** Deslocamento 0. Ataques contra têm vantagem, seus ataques têm desvantagem. Desvantagem em testes de resistência de DES.
* **Incapacitado (Incapacitated):** Não pode realizar nenhuma ação nem reação.
* **Inconsciente (Unconscious):** Incapacitado, cai no chão, solta o que estiver segurando. Falha automática em FOR e DES. Ataques contra têm vantagem e qualquer ataque a menos de 1,5m que acerte é CRÍTICO automático!
* **Invisível (Invisible):** Impossível de ser visto sem magia. Ataques contra têm desvantagem; seus ataques têm vantagem.
* **Paralisado (Paralyzed):** Incapacitado e não pode se mover nem falar. Falha em FOR e DES. Ataques corpo a corpo a menos de 1,5m são críticos automáticos.
* **Petrificado (Petrified):** Transformado em pedra. Peso multiplicado por 10. Imune a veneno e doenças.`,
  },
  {
    id: 'magia',
    title: '⚡ Magia, Rituais & Conjuração',
    category: 'magia',
    icon: '⚡',
    content: `### Regras de Magia Arcana e Divina
* **Espaços de Magia (Spell Slots):** Funcionam como a munição mágica do conjurador. Para lançar uma magia de 1º círculo ou superior, consome-se um espaço daquele círculo ou maior.
* **Truques (Cantrips):** Magias de nível 0 que podem ser lançadas infinitas vezes sem gastar espaços de magia.
* **Componentes:**
  - **V (Verbal):** Entoar palavras místicas em voz clara (não funciona sob efeito de *Silêncio* ou amordaçado).
  - **S (Somático):** Gestos precisos com pelo menos uma das mãos livres.
  - **M (Material):** Ingredientes físicos ou Foco de Conjuração (Varinha, Cetro, Símbolo Sagrado). Se não tiver custo em moedas especificado, o foco substitui os materiais.
* **Concentração:** Algumas magias poderosas exigem concentração para manter seus efeitos ativos.
  - Você só pode concentrar em UMA magia por vez.
  - Ao sofrer dano enquanto concentrado, faça um teste de resistência de CON (CD 10 ou metade do dano sofrido, o que for maior). Se falhar, a magia se desfaz.
* **Rituais:** Algumas magias com a tag [Ritual] podem ser lançadas sem gastar espaço de magia adicionando 10 minutos ao tempo de conjuração normal.`,
  },
  {
    id: 'homebrew',
    title: '📜 Regras Específicas Desta Campanha',
    category: 'campanha',
    icon: '📜',
    content: `### Regras da Mesa do Mestre
Esta seção contém as diretrizes personalizadas pelo Mestre desta campanha específica.

* **Poções de Cura:** Beber uma poção de cura usando sua **Ação Bônus** permite rolar os dados normalmente. Beber usando sua **Ação Completa** garante a cura MÁXIMA sem precisar rolar dados!
* **Morte Heróica:** Quando um jogador aceitar o Barganha com a Entidade no leito de morte, seus ataques seguintes ganham vantagem crítica temporária.
* **Alquimia e Criação:** Ingredientes colhidos no mapa ou no inventário podem ser fundidos no caldeirão de alquimia na barra rápida.
* **Descanso Seguro:** Descansos longos só concedem seus benefícios completos quando realizados em áreas seguras (acampamentos protegidos, estalagens ou fortalezas).`,
  },
];

function CampaignManualBase({ campaignId, isMaster, onBack }) {
  const [sections, setSections] = useState(DEFAULT_MANUAL_SECTIONS);
  const [selectedSectionId, setSelectedSectionId] = useState(
    DEFAULT_MANUAL_SECTIONS[0].id
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Carrega do Firestore da campanha
  useEffect(() => {
    if (!campaignId) return;
    const db = firebase.firestore();
    const unsub = db
      .collection('artifacts')
      .doc(campaignId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('manual')
      .onSnapshot((doc) => {
        if (doc.exists && doc.data()?.sections?.length > 0) {
          setSections(doc.data().sections);
        } else {
          setSections(DEFAULT_MANUAL_SECTIONS);
        }
      });
    return () => unsub();
  }, [campaignId]);

  const activeSection =
    sections.find((s) => s.id === selectedSectionId) || sections[0];

  const filteredSections = sections.filter(
    (s) =>
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartEdit = () => {
    if (!activeSection) return;
    setEditTitle(activeSection.title);
    setEditContent(activeSection.content);
    setEditIcon(activeSection.icon || '📜');
    setIsEditing(true);
  };

  const handleSaveSection = async () => {
    setIsSaving(true);
    try {
      const updated = sections.map((s) =>
        s.id === activeSection.id
          ? {
              ...s,
              title: editTitle.trim() || s.title,
              content: editContent,
              icon: editIcon.trim() || s.icon || '📜',
              isCustom: true,
            }
          : s
      );

      await firebase
        .firestore()
        .collection('artifacts')
        .doc(campaignId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('manual')
        .set({ sections: updated }, { merge: true });

      setSections(updated);
      setIsEditing(false);
      AudioManager.play('sparkle');
      alert('Capítulo do Manual salvo com sucesso nesta campanha!');
    } catch (e) {
      console.error(e);
      alert('Erro ao salvar manual: ' + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddNewSection = async () => {
    const title = prompt(
      'Título da nova seção de regras (ex: Sistema de Fama, Viagens):'
    );
    if (!title) return;
    const newSec = {
      id: 'custom-' + Date.now(),
      title: `📜 ${title}`,
      icon: '📜',
      category: 'campanha',
      content: `### ${title}\nDescreva aqui as regras ou orientações personalizadas para a sua mesa...`,
      isCustom: true,
    };
    const updated = [...sections, newSec];
    try {
      await firebase
        .firestore()
        .collection('artifacts')
        .doc(campaignId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('manual')
        .set({ sections: updated }, { merge: true });
      setSections(updated);
      setSelectedSectionId(newSec.id);
      AudioManager.play('paper');
    } catch (e) {
      alert('Erro ao adicionar seção: ' + e.message);
    }
  };

  const handleDeleteSection = async (secId) => {
    if (
      !confirm('Deseja realmente remover esta seção do manual desta campanha?')
    )
      return;
    const updated = sections.filter((s) => s.id !== secId);
    try {
      await firebase
        .firestore()
        .collection('artifacts')
        .doc(campaignId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('manual')
        .set({ sections: updated });
      setSections(updated);
      if (selectedSectionId === secId && updated.length > 0) {
        setSelectedSectionId(updated[0].id);
      }
      alert('Seção removida!');
    } catch (e) {
      alert('Erro ao remover: ' + e.message);
    }
  };

  const handleRestoreDefaults = async () => {
    if (
      !confirm(
        'Deseja restaurar o manual completo desta campanha para as regras padrão de D&D 5e? Todas as modificações serão substituídas pelas regras oficiais.'
      )
    )
      return;
    try {
      await firebase
        .firestore()
        .collection('artifacts')
        .doc(campaignId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('manual')
        .set({ sections: DEFAULT_MANUAL_SECTIONS });
      setSections(DEFAULT_MANUAL_SECTIONS);
      setSelectedSectionId(DEFAULT_MANUAL_SECTIONS[0].id);
      alert('Manual restaurado com sucesso!');
    } catch (e) {
      alert('Erro ao restaurar: ' + e.message);
    }
  };

  return (
    <div
      className={
        'fixed inset-0 z-[500] bg-slate-950 flex flex-col animate-fade-in text-slate-100 overflow-hidden'
      }
    >
      {[
        <header
          className={
            'px-6 py-4 bg-slate-900/90 border-b border-amber-500/30 backdrop-blur-md flex items-center justify-between shrink-0 shadow-xl'
          }
        >
          {[
            <div className={'flex items-center gap-4'}>
              {[
                <button
                  onClick={onBack}
                  className={
                    'px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all text-xs font-black uppercase flex items-center gap-1.5'
                  }
                >
                  {['←', 'Voltar']}
                </button>,
                <div className={'flex items-center gap-2'}>
                  {[
                    <span className={'text-2xl'}>{'📖'}</span>,
                    <div>
                      {[
                        <h2
                          className={
                            'text-base md:text-lg font-black uppercase tracking-tight text-white leading-tight'
                          }
                        >
                          {'Manual do Jogador & Compêndio'}
                        </h2>,
                        <p
                          className={
                            'text-[9px] text-amber-400 font-bold uppercase tracking-widest'
                          }
                        >
                          {'Regras Oficiais & Diretrizes da Campanha'}
                        </p>,
                      ]}
                    </div>,
                  ]}
                </div>,
              ]}
            </div>,

            <div className={'flex items-center gap-3'}>
              {[
                isMaster && (
                  <button
                    onClick={handleAddNewSection}
                    className={
                      'px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase rounded-xl shadow-md transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95'
                    }
                  >
                    {['+ ', 'Nova Regra / Seção']}
                  </button>
                ),
                isMaster && (
                  <button
                    onClick={handleRestoreDefaults}
                    className={
                      'hidden sm:flex px-3 py-1.5 bg-slate-800 hover:bg-red-950/60 text-slate-400 hover:text-red-300 border border-slate-700 hover:border-red-500/40 font-black text-[10px] uppercase rounded-xl transition-all'
                    }
                  >
                    {'Restaurar Padrões'}
                  </button>
                ),
              ]}
            </div>,
          ]}
        </header>,

        <div className={'flex-grow flex flex-col md:flex-row overflow-hidden'}>
          {[
            <aside
              className={
                'w-full md:w-80 bg-slate-900/60 border-r border-slate-800 flex flex-col shrink-0 overflow-hidden'
              }
            >
              {[
                <div className={'p-4 border-b border-slate-800'}>
                  {[
                    <div className={'relative'}>
                      {[
                        <span
                          className={
                            'absolute left-3 top-2.5 text-xs text-slate-500'
                          }
                        >
                          {'🔍'}
                        </span>,
                        <input
                          type={'text'}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder={'Pesquisar regras, classes, magias...'}
                          className={
                            'w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-500/60 transition-all font-medium'
                          }
                        />,
                      ]}
                    </div>,
                  ]}
                </div>,

                <nav
                  className={
                    'flex-grow overflow-y-auto custom-scrollbar p-3 space-y-1.5'
                  }
                >
                  {filteredSections.map((sec) => {
                    const isSelected = sec.id === activeSection?.id;
                    return (
                      <button
                        key={sec.id}
                        onClick={() => {
                          setSelectedSectionId(sec.id);
                          setIsEditing(false);
                          AudioManager.play('paper');
                        }}
                        className={`w-full text-left px-3.5 py-3 rounded-2xl transition-all flex items-center justify-between group ${
                          isSelected
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-md font-black'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                        }`}
                      >
                        {[
                          <div className={'flex items-center gap-2.5 truncate'}>
                            {[
                              <span className={'text-base'}>
                                {sec.icon || '📜'}
                              </span>,
                              <span className={'text-xs truncate font-bold'}>
                                {sec.title}
                              </span>,
                            ]}
                          </div>,
                          sec.isCustom && (
                            <span
                              className={
                                'text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-500/30'
                              }
                            >
                              {'Custom'}
                            </span>
                          ),
                        ]}
                      </button>
                    );
                  })}
                </nav>,
              ]}
            </aside>,

            <main
              className={
                'flex-grow overflow-y-auto custom-scrollbar bg-slate-950 p-6 md:p-10 flex flex-col'
              }
            >
              {[
                activeSection ? (
                  <div className={'max-w-4xl w-full mx-auto space-y-6'}>
                    {[
                      <div
                        className={
                          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4'
                        }
                      >
                        {[
                          <div>
                            {[
                              <div
                                className={
                                  'inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-black uppercase tracking-widest mb-2'
                                }
                              >
                                {[
                                  <span>{activeSection.icon || '📜'}</span>,
                                  activeSection.category
                                    ? `COMPÊNDIO: ${activeSection.category.toUpperCase()}`
                                    : 'D&D 5ª EDIÇÃO',
                                ]}
                              </div>,
                              <h1
                                className={
                                  'text-2xl md:text-3xl font-black text-white uppercase tracking-tight'
                                }
                              >
                                {activeSection.title}
                              </h1>,
                            ]}
                          </div>,

                          // Controles do Mestre para editar/excluir
                          isMaster && (
                            <div className={'flex items-center gap-2 shrink-0'}>
                              {[
                                !isEditing ? (
                                  <button
                                    onClick={handleStartEdit}
                                    className={
                                      'px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-white rounded-xl text-xs font-black uppercase border border-slate-700 transition-all flex items-center gap-1.5 shadow'
                                    }
                                  >
                                    {['✏️', 'Editar Capítulo']}
                                  </button>
                                ) : (
                                  <button
                                    onClick={handleSaveSection}
                                    disabled={isSaving}
                                    className={
                                      'px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5'
                                    }
                                  >
                                    {[
                                      isSaving
                                        ? 'Salvando...'
                                        : '💾 Salvar Alterações',
                                    ]}
                                  </button>
                                ),
                                isEditing && (
                                  <button
                                    onClick={() => setIsEditing(false)}
                                    className={
                                      'px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-black uppercase'
                                    }
                                  >
                                    {'Cancelar'}
                                  </button>
                                ),
                                isMaster && activeSection.isCustom && (
                                  <button
                                    onClick={() =>
                                      handleDeleteSection(activeSection.id)
                                    }
                                    className={
                                      'p-2 bg-slate-900 hover:bg-red-950/60 text-slate-500 hover:text-red-400 border border-slate-800 rounded-xl transition-all'
                                    }
                                    title={'Excluir esta seção personalizada'}
                                  >
                                    {'🗑️'}
                                  </button>
                                ),
                              ]}
                            </div>
                          ),
                        ]}
                      </div>,

                      // Conteúdo: Modo Edição vs Modo Leitura
                      isEditing ? (
                        <div className={'space-y-4 animate-fade-in'}>
                          {[
                            <div
                              className={
                                'grid grid-cols-1 sm:grid-cols-4 gap-3'
                              }
                            >
                              {[
                                <div className={'sm:col-span-3 space-y-1'}>
                                  {[
                                    <label
                                      className={
                                        'text-[9px] font-black uppercase text-slate-400 tracking-wider'
                                      }
                                    >
                                      {'Título do Capítulo'}
                                    </label>,
                                    <input
                                      type={'text'}
                                      value={editTitle}
                                      onChange={(e) =>
                                        setEditTitle(e.target.value)
                                      }
                                      className={
                                        'w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white font-bold text-sm outline-none focus:border-amber-500'
                                      }
                                    />,
                                  ]}
                                </div>,
                                <div className={'space-y-1'}>
                                  {[
                                    <label
                                      className={
                                        'text-[9px] font-black uppercase text-slate-400 tracking-wider'
                                      }
                                    >
                                      {'Emoji / Ícone'}
                                    </label>,
                                    <input
                                      type={'text'}
                                      value={editIcon}
                                      onChange={(e) =>
                                        setEditIcon(e.target.value)
                                      }
                                      placeholder={'Ex: ⚔️, 🛡️'}
                                      className={
                                        'w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white font-bold text-sm text-center outline-none focus:border-amber-500'
                                      }
                                    />,
                                  ]}
                                </div>,
                              ]}
                            </div>,
                            <div className={'space-y-1'}>
                              {[
                                <label
                                  className={
                                    'text-[9px] font-black uppercase text-slate-400 tracking-wider'
                                  }
                                >
                                  {
                                    'Conteúdo das Regras (Suporta formatação Markdown com #, *, -)'
                                  }
                                </label>,
                                <textarea
                                  value={editContent}
                                  onChange={(e) =>
                                    setEditContent(e.target.value)
                                  }
                                  rows={18}
                                  className={
                                    'w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 text-slate-200 font-mono text-xs leading-relaxed outline-none focus:border-amber-500 custom-scrollbar'
                                  }
                                />,
                              ]}
                            </div>,
                          ]}
                        </div>
                      ) : (
                        <article
                          className={
                            'prose prose-invert max-w-none text-slate-300 leading-relaxed space-y-4 text-sm'
                          }
                        >
                          {
                            // Renderizador simples de parágrafos e títulos markdown
                            activeSection.content
                              .split('\n')
                              .map((line, idx) => {
                                if (line.startsWith('### ')) {
                                  return (
                                    <h3
                                      key={idx}
                                      className={
                                        'text-lg font-black text-amber-400 uppercase tracking-tight mt-6 mb-2 border-b border-slate-800 pb-1'
                                      }
                                    >
                                      {line.replace('### ', '')}
                                    </h3>
                                  );
                                }
                                if (line.startsWith('## ')) {
                                  return (
                                    <h2
                                      key={idx}
                                      className={
                                        'text-xl font-black text-amber-300 uppercase tracking-tight mt-8 mb-3'
                                      }
                                    >
                                      {line.replace('## ', '')}
                                    </h2>
                                  );
                                }
                                if (line.startsWith('* **')) {
                                  const parts = line
                                    .replace('* **', '')
                                    .split(':**');
                                  return (
                                    <div
                                      key={idx}
                                      className={
                                        'flex items-start gap-2 my-1.5 pl-2 border-l-2 border-amber-500/40'
                                      }
                                    >
                                      {[
                                        <span
                                          className={
                                            'font-black text-white shrink-0'
                                          }
                                        >
                                          {parts[0] + ':'}
                                        </span>,
                                        <span className={'text-slate-300'}>
                                          {parts[1] || ''}
                                        </span>,
                                      ]}
                                    </div>
                                  );
                                }
                                if (line.startsWith('* ')) {
                                  return (
                                    <li
                                      key={idx}
                                      className={
                                        'ml-4 list-disc text-slate-300'
                                      }
                                    >
                                      {line.replace('* ', '')}
                                    </li>
                                  );
                                }
                                if (line.startsWith('- ')) {
                                  return (
                                    <li
                                      key={idx}
                                      className={
                                        'ml-6 list-circle text-slate-400 text-xs'
                                      }
                                    >
                                      {line.replace('- ', '')}
                                    </li>
                                  );
                                }
                                if (line.trim() === '') {
                                  return <div key={idx} className={'h-2'} />;
                                }
                                return (
                                  <p
                                    key={idx}
                                    className={
                                      'text-slate-300 text-sm leading-relaxed'
                                    }
                                  >
                                    {line}
                                  </p>
                                );
                              })
                          }
                        </article>
                      ),
                    ]}
                  </div>
                ) : (
                  <div
                    className={
                      'flex items-center justify-center h-full text-slate-500'
                    }
                  >
                    {'Selecione um capítulo no menu lateral'}
                  </div>
                ),
              ]}
            </main>,
          ]}
        </div>,
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const CampaignManual = React.memo(CampaignManualBase);
