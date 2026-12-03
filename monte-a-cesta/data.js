(function (root) {
  const objects = {
    arroz: 'Arroz', feijao: 'Feijão', macarrao: 'Macarrão', oleo: 'Óleo', leite: 'Leite',
    caderno: 'Caderno', lapis: 'Lápis', borracha: 'Borracha', 'lapis-cor': 'Lápis de cor', livro: 'Livro infantil',
    sabonete: 'Sabonete', shampoo: 'Shampoo', 'creme-dental': 'Creme dental', escova: 'Escova de dentes', toalha: 'Toalha',
    'quebra-cabeca': 'Quebra-cabeça', bola: 'Bola', tabuleiro: 'Jogo de tabuleiro', blocos: 'Blocos de montar', educativo: 'Brinquedo educativo'
  };
  const phases = [
    { id:'alimentacao', name:'Alimentação', title:'Cesta da Alimentação', guide:'Nina', portrait:'nina', color:'#396751',
      correct:['arroz','feijao','macarrao','oleo','leite'], distractors:['caderno','bola','sabonete','lapis-cor','quebra-cabeca'],
      intro:'Vamos começar pela alimentação! Precisamos reunir alguns alimentos que podem ajudar na rotina das crianças. Mas atenção: existem objetos misturados que não pertencem a esta cesta. Você consegue encontrar os cinco itens corretos?',
      short:'Vamos encontrar cinco alimentos para a nossa cesta?',
      success:'Nossa cesta da alimentação está completa! Uma alimentação adequada é importante para o crescimento e o desenvolvimento das crianças.',
      error:'Ops! Esse objeto não pertence à cesta da alimentação. Observe os itens e tente outra opção!'
    },
    { id:'educacao', name:'Educação', title:'Cesta da Educação', guide:'Theo', portrait:'theo', color:'#554498',
      correct:['caderno','lapis','borracha','lapis-cor','livro'], distractors:['arroz','shampoo','bola','feijao','sabonete'],
      intro:'Agora chegou a hora de ajudar nos estudos! Materiais escolares podem apoiar as atividades e as descobertas das crianças. Será que você consegue encontrar os cinco objetos certos?',
      short:'Que materiais ajudam a estudar e descobrir coisas novas?',
      success:'Nossa cesta da educação está completa! Os materiais podem apoiar atividades de escrita, leitura, desenho e aprendizagem.',
      error:'Esse item combina com outra cesta! Procure os materiais que podem ser usados nas atividades educativas.'
    },
    { id:'cuidado', name:'Cuidado', title:'Cesta do Cuidado', guide:'Tia Sol', portrait:'sol', color:'#b52d72',
      correct:['sabonete','shampoo','creme-dental','escova','toalha'], distractors:['caderno','macarrao','bola','lapis','livro'],
      intro:'Além de aprender e brincar, as crianças também precisam de cuidados diários. Vamos reunir produtos de higiene que podem fazer parte dessa rotina?',
      short:'Cuidar também é um gesto de carinho. Vamos separar os itens de higiene?',
      success:'A cesta do cuidado está pronta! Os itens de higiene podem contribuir para a rotina de cuidado e bem-estar.',
      error:'Esse objeto não é um produto de higiene. Vamos observar melhor e escolher outro item!'
    },
    { id:'diversao', name:'Diversão', title:'Cesta da Diversão', guide:'Theo', portrait:'theo', color:'#996011',
      correct:['quebra-cabeca','bola','tabuleiro','blocos','educativo'], distractors:['arroz','sabonete','shampoo','feijao','creme-dental'],
      intro:'Chegamos à última missão! Brincar também faz parte do desenvolvimento infantil. Vamos encontrar brinquedos e materiais que podem proporcionar momentos de diversão e aprendizagem?',
      short:'Última missão: o que podemos usar para brincar e aprender?',
      success:'Conseguimos! A cesta da diversão está completa. Brincadeiras e atividades recreativas podem estimular a criatividade, a convivência e a aprendizagem.',
      error:'Esse item pertence a outra categoria. Procure um brinquedo ou material para brincar e aprender!'
    }
  ];
  const data={objects,phases};
  if(typeof module!=='undefined' && module.exports) module.exports=data;
  else root.GAME_DATA=data;
})(typeof window!=='undefined'?window:globalThis);
