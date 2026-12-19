'use strict';

// ==========================================
// 1. Dados dos 21 Exercícios (A, B e C)
// ==========================================
var WORKOUTS = {
  A: {
    title: 'A - Costas e Bíceps',
    exercises: [
      {
        id: 'a1',
        num: 1,
        imgFile: 'a-1-pulley-frente.jpeg',
        name: 'Pulley frente',
        description: 'Sente-se na máquina com as coxas firmemente presas sob os apoios. Segure a barra com pegada um pouco mais aberta que a largura dos ombros (palmas para a frente). Estufe o peito e incline o tronco levemente para trás. Puxe a barra em direção à parte superior do peito levando os cotovelos para baixo e para trás, sem dar impulso com o corpo. Volte de forma controlada até estender bem os braços.'
      },
      {
        id: 'a2',
        num: 2,
        imgFile: 'a-2-remada-maquina-fechada.jpeg',
        name: 'Remada máquina fechada',
        description: 'Ajuste o banco e o apoio do peito para segurar os pegadores com a coluna reta e neutra. Com a pegada fechada (palmas voltadas uma para a outra), puxe os pegadores em direção ao abdômen mantendo os cotovelos rentes ao corpo e esmagando as escápulas no final. Retorne devagar sem deixar os pesos baterem e sem curvar a lombar.'
      },
      {
        id: 'a3',
        num: 3,
        imgFile: 'a-3-pull-down-barra-reta.jpeg',
        name: 'Pull down com barra reta',
        description: 'Fique em pé em frente à polia alta com os pés na largura dos ombros e incline o tronco levemente à frente com a coluna reta e abdômen firme. Segure a barra reta com palmas para baixo e braços quase estendidos. Puxe a barra em arco até tocar a parte superior das coxas, focando a força nas dorsais. Suba controladamente até a altura dos ombros.'
      },
      {
        id: 'a4',
        num: 4,
        imgFile: 'a-4-encolhimento.jpeg',
        name: 'Encolhimento',
        description: 'Em pé, segure um par de halteres ao lado do corpo (ou uma barra à frente) com os braços estendidos e coluna ereta. Eleve os ombros o máximo possível em direção às orelhas, contraindo o trapézio no topo por 1 segundo. Desça devagar até alongar bem. Não gire os ombros nem dobre os cotovelos.'
      },
      {
        id: 'a5',
        num: 5,
        imgFile: 'a-5-rosca-direta.jpeg',
        name: 'Rosca direta',
        description: 'Em pé, com os pés afastados na largura dos ombros e abdômen firme, segure a barra com as palmas para cima (pegada supinada). Mantenha os cotovelos fixos e colados ao lado do tronco. Flexione os braços levantando a barra até a altura dos ombros/peito sem balançar o corpo. Desça lentamente até quase estender totalmente os braços.'
      },
      {
        id: 'a6',
        num: 6,
        imgFile: 'a-6-rosca-scott-unilateral.jpeg',
        name: 'Rosca scott unilateral',
        description: 'Sente-se no banco Scott e apoie firmemente a parte de trás do braço (tríceps) e a axila na almofada inclinada. Segure o halter com a palma para cima. Flexione o cotovelo trazendo o halter em direção ao ombro mantendo o braço encostado no apoio. Desça de forma lenta e controlada até quase estender todo o cotovelo.'
      },
      {
        id: 'a7',
        num: 7,
        imgFile: 'a-7-panturrilha-sentado.jpeg',
        name: 'Panturrilha sentado',
        description: 'Sente-se na máquina apoiando apenas a ponta dos pés na plataforma (calcanhares livres). Ajuste as almofadas firmemente sobre as coxas/joelhos. Desça os calcanhares o máximo possível para alongar bem a panturrilha. Em seguida, empurre a carga para cima ficando na ponta dos pés, segure por 1 segundo no topo e desça devagar.'
      }
    ]
  },
  B: {
    title: 'B - Peito e Tríceps',
    exercises: [
      {
        id: 'b1',
        num: 1,
        imgFile: 'b-1-crucifixo-reto-articulado.jpeg',
        name: 'Crucifixo reto articulado',
        description: 'Ajuste o banco para que os pegadores fiquem na altura do meio do peito. Mantenha costas e cabeça apoiadas no encosto, peito estufado e ombros para trás. Segure os pegadores com leve flexão nos cotovelos. Feche os braços em arco à frente do peito contraindo bem o peitoral. Volte devagar até sentir alongar.'
      },
      {
        id: 'b2',
        num: 2,
        imgFile: 'b-2-supino-inclinado-halteres.jpeg',
        name: 'Supino inclinado com halteres',
        description: 'Ajuste o banco entre 30° e 45°. Sente-se com os pés firmes no chão, costas e ombros apoiados e abdômen contraído. Segure os halteres na altura da parte superior do peito com os cotovelos a cerca de 45° em relação ao tronco. Empurre para cima até quase estender os braços (sem bater os halteres) e desça controladamente.'
      },
      {
        id: 'b3',
        num: 3,
        imgFile: 'b-3-supino-reto-maquina.jpeg',
        name: 'Supino reto máquina',
        description: 'Ajuste a altura do banco para que os pegadores fiquem alinhados com o peito. Apoie bem as costas e a cabeça no encosto, pés firmes no chão e escápulas retraídas. Empurre os pegadores para a frente até quase estender os cotovelos (sem travar). Retorne lentamente mantendo a tensão constante.'
      },
      {
        id: 'b4',
        num: 4,
        imgFile: 'b-4-elevacao-lateral-halteres.jpeg',
        name: 'Elevação lateral halteres',
        description: 'Fique em pé com os pés na largura dos ombros, joelhos levemente flexionados e tronco ereto. Segure os halteres ao lado do corpo com leve flexão nos cotovelos. Eleve os braços lateralmente até a altura dos ombros. Segure um instante no topo e desça devagar sem usar impulso do tronco.'
      },
      {
        id: 'b5',
        num: 5,
        imgFile: 'b-5-desenvolvimento-maquina.jpeg',
        name: 'Desenvolvimento máquina',
        description: 'Ajuste o banco para que os pegadores comecem na altura dos ombros ou das orelhas. Mantenha costas totalmente apoiadas, pés firmes no chão e abdômen contraído. Empurre os pegadores para cima em linha reta até quase estender os braços. Desça de forma controlada mantendo os cotovelos alinhados sob os punhos.'
      },
      {
        id: 'b6',
        num: 6,
        imgFile: 'b-6-triceps-pulley-barra-reta.jpeg',
        name: 'Tríceps pulley barra reta',
        description: 'Fique em pé em frente à polia alta com pés na largura dos ombros e incline o tronco levemente à frente. Segure a barra reta com palmas para baixo e fixe os cotovelos colados ao lado do corpo. Empurre a barra para baixo movendo apenas os antebraços até estender totalmente os braços. Retorne devagar até cerca de 90°.'
      },
      {
        id: 'b7',
        num: 7,
        imgFile: 'b-7-triceps-testa-barra-livre.jpeg',
        name: 'Tríceps testa barra livre',
        description: 'Deite-se de costas no banco reto com pés firmes no chão e segure a barra acima do peito/ombros com braços estendidos e mãos na largura dos ombros. Mantendo os cotovelos fixos apontando para o teto, flexione apenas os cotovelos descendo a barra lentamente em direção à testa. Estenda os braços contraindo o tríceps no topo.'
      }
    ]
  },
  C: {
    title: 'C - Inferiores',
    exercises: [
      {
        id: 'c1',
        num: 1,
        imgFile: 'c-1-cadeira-extensora.jpeg',
        name: 'Cadeira extensora',
        description: 'Sente-se com as costas firmemente apoiadas no encosto e segure nos apoios laterais. Posicione o rolo almofadado logo acima dos tornozelos. Estenda as pernas para a frente até alinhá-las horizontalmente, contraindo os quadríceps por 1 segundo. Retorne de forma lenta e controlada até dobrar os joelhos a cerca de 90°.'
      },
      {
        id: 'c2',
        num: 2,
        imgFile: 'c-2-agachamento-smith.jpeg',
        name: 'Agachamento smith',
        description: 'Posicione a barra guiada sobre os trapézios (nunca no pescoço). Mantenha os pés firmes na largura dos ombros, ligeiramente à frente da linha da barra. Destrave a barra e agache empurrando o quadril para trás até as coxas ficarem paralelas ao chão, com joelhos alinhados. Suba empurrando o chão pelos calcanhares.'
      },
      {
        id: 'c3',
        num: 3,
        imgFile: 'c-3-agachamento-hack.jpeg',
        name: 'Agachamento hack',
        description: 'Apoie as costas e os ombros firmemente nas almofadas do carrinho inclinado e coloque os pés na plataforma na largura dos ombros. Solte a trava de segurança e agache de forma controlada até cerca de 90° de flexão dos joelhos. Empurre a plataforma para voltar, evitando travar os joelhos no topo.'
      },
      {
        id: 'c4',
        num: 4,
        imgFile: 'c-4-leg-press-45-graus.jpeg',
        name: 'Leg press 45 graus',
        description: 'Sente-se com costas e lombar totalmente apoiadas no encosto. Coloque os pés na plataforma na largura dos ombros. Destrave o aparelho e flexione os joelhos controladamente até cerca de 90° sem deixar o quadril levantar do banco. Empurre diagonalmente para cima parando antes de travar os joelhos.'
      },
      {
        id: 'c5',
        num: 5,
        imgFile: 'c-5-cadeira-flexora.jpeg',
        name: 'Cadeira flexora',
        description: 'Sente-se bem apoiado, prendendo o ajuste superior firmemente sobre as coxas e posicionando o rolo atrás dos tornozelos/calcanhares. Segure nos apoios laterais e flexione os joelhos puxando os calcanhares para baixo e para trás. Retorne devagar controlando a subida.'
      },
      {
        id: 'c6',
        num: 6,
        imgFile: 'c-6-cadeira-adutora.jpeg',
        name: 'Cadeira adutora',
        description: 'Sente-se com as costas apoiadas no encosto e as pernas abertas, apoiando a parte interna dos joelhos nas almofadas. Segure nos pegadores laterais e faça força fechando as pernas em direção ao centro. Segure a contração por 1 segundo e retorne lentamente sem deixar os pesos baterem.'
      },
      {
        id: 'c7',
        num: 7,
        imgFile: 'c-7-cadeira-abdutora.jpeg',
        name: 'Cadeira abdutora',
        description: 'Sente-se com o quadril bem apoiado no encosto e a parte externa dos joelhos contra as almofadas. Apoie os pés nos suportes e empurre as pernas para fora, afastando-as ao máximo e contraindo os glúteos. Retorne de forma lenta e controlada à posição inicial.'
      }
    ]
  }
};
